// Suggested amounts in SLE, the same as the website's donate page.
export const PRESETS = [100, 250, 500, 1000];

export interface PaymentIds {
  method: 'card' | 'momo' | 'link';
  checkoutSessionId?: string;
  paymentCodeId?: string;
  paymentId?: string;
}

export default {
  // 'form' → fill in and donate; 'result' → how it ended.
  step: 'form' as 'form' | 'result',

  presets: PRESETS.map((value) => ({ value, label: `SLE ${value.toLocaleString('en-US')}` })),
  // In cents (minor units), as AmountInput sends it. null when empty.
  amount: null as number | null,
  name: '',
  email: '',
  message: '',
  anonymous: false,

  // A request to the API or Dash is running.
  sending: false,
  // Shown as a toast.
  error: '',

  // The donation being paid, so a pending payment can be checked again.
  reference: '',
  amountText: '',
  ids: null as PaymentIds | null,
  // SUCCESSFUL, PENDING, FAILED or CANCELLED, as the API reports it.
  status: '',
};
