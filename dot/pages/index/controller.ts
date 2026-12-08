import type { Dash, PaymentResult } from '@monimesl/dot-runtime';
import { errorMessage, isDashError } from '@monimesl/dot-runtime';

import type { PaymentIds } from './state';
import state from './state';

// Smallest donation, in SLE.
const MIN_AMOUNT = 1;

// The API wraps every answer as { success, data } or { success: false, message }.
interface ApiAnswer<T> {
  success: boolean;
  data?: T;
  message?: string;
}

interface DashDonation {
  reference: string;
  orderName: string;
  currency: 'SLE' | 'USD';
  amountMinor: number;
}

interface Confirmation {
  reference: string;
  status: 'SUCCESSFUL' | 'PENDING' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
}

export default definePage({
  initialState: state,
  configs: { navigationBar: { title: 'Donate' } },
  mutations: {
    setAmount: (_state, event: ValueEvent<number | null>) => ({ amount: event.detail.value }),
    // data-value is the preset in SLE; AmountInput holds cents.
    pickPreset: (_state, event: DataEvent<{ value?: string }>) => ({
      amount: Number(event.data.value ?? 0) * 100,
    }),
    setName: (_state, event: ValueEvent) => ({ name: event.detail.value }),
    setEmail: (_state, event: ValueEvent) => ({ email: event.detail.value.trim() }),
    setMessage: (_state, event: ValueEvent) => ({ message: event.detail.value }),
    setAnonymous: (_state, event: CheckedEvent) => ({ anonymous: event.detail.checked }),
    clearError: () => ({ error: '' }),
    startAgain: () => ({
      step: 'form' as const,
      amount: null,
      message: '',
      reference: '',
      amountText: '',
      ids: null,
      status: '',
    }),
  },
  actions: {
    async donate(current) {
      const amount = (current.amount ?? 0) / 100;
      if (amount < MIN_AMOUNT) {
        this.setState({ error: `Please enter at least SLE ${MIN_AMOUNT}.` });
        return;
      }
      if (current.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email)) {
        this.setState({ error: 'That email address doesn’t look right.' });
        return;
      }
      this.setState({ sending: true, error: '' });

      try {
        // 1. Record a pending donation. The server picks the reference and currency.
        const donation = await api<DashDonation>(this.dash, '/donations/dash', {
          amount,
          donorName: current.name.trim() || null,
          donorEmail: current.email || null,
          isAnonymous: current.anonymous,
          message: current.message.trim() || null,
        });
        const amountText = `${donation.currency} ${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
        this.setState({ reference: donation.reference, amountText });

        // 2. Dash's own payment sheet: linked account, card or mobile money.
        // The reference never pays twice, so a retry can't charge again.
        const result = await this.dash.payments.request({
          order: {
            name: donation.orderName,
            reference: donation.reference,
            description: 'Helping children in Bo District learn, stay safe and grow.',
            lineItems: [
              {
                name: 'Donation',
                unitPrice: { currency: donation.currency, value: donation.amountMinor },
              },
            ],
            metadata: { donationReference: donation.reference },
          },
        });

        // 3. The result is only what to show; the server checks it with Monime.
        const ids = paymentIds(result);
        this.setState({ ids });
        const confirmed = await confirm(this.dash, donation.reference, ids);
        this.setState({ step: 'result', status: confirmed.status, sending: false });
      } catch (error) {
        if (isDashError(error, 'cancelled')) {
          // The person closed the sheet: back to the form, nothing to say.
          this.setState({ sending: false });
          return;
        }
        this.setState({ sending: false, error: messageFor(error) });
      }
    },

    // For a payment still pending, such as mobile money waiting for the code.
    async checkAgain(current) {
      if (!current.reference || !current.ids) return;
      this.setState({ sending: true, error: '' });
      try {
        const confirmed = await confirm(this.dash, current.reference, current.ids);
        this.setState({ step: 'result', status: confirmed.status, sending: false });
      } catch (error) {
        this.setState({ sending: false, error: messageFor(error) });
      }
    },
  },
});

// The server re-reads the payment from Monime and checks it is for this donation.
function confirm(client: Dash, reference: string, ids: PaymentIds): Promise<Confirmation> {
  return api<Confirmation>(client, `/payments/dash/${encodeURIComponent(reference)}/confirm`, ids);
}

function paymentIds(result: PaymentResult): PaymentIds {
  switch (result.method) {
    case 'card':
      return { method: 'card', checkoutSessionId: result.checkoutSessionId };
    case 'momo':
      return { method: 'momo', paymentCodeId: result.paymentCodeId };
    case 'link':
      return { method: 'link', paymentId: result.paymentId };
  }
}

// POST to the Dream Big for Children API and unwrap { success, data }.
async function api<T>(
  client: Dash,
  path: string,
  body: Record<string, unknown> | PaymentIds,
): Promise<T> {
  const response = await client.network.http.request<ApiAnswer<T>>({
    url: `${env.API_URL}${path}`,
    method: 'POST',
    body: body as Record<string, unknown>,
    as: 'json',
  });
  if (!response.ok || !response.body.success || response.body.data === undefined) {
    throw new Error(response.body?.message || `The server answered ${response.status}.`);
  }
  return response.body.data;
}

function messageFor(error: unknown): string {
  if (isDashError(error, 'timeout', 'failed')) {
    return 'We couldn’t reach Dream Big for Children. Check your connection and try again.';
  }
  if (isDashError(error, 'denied')) {
    return 'Dash didn’t allow this request. Please try again.';
  }
  return errorMessage(error);
}
