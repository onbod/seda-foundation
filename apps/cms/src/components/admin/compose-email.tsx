"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { emailApi } from "@/lib/admin-api";
import { Btn, FormField, Modal, errorText, inputClass, useToast } from "@/components/admin/kit";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Splits "a@x.org, b@y.org; c@z.org" into addresses. */
function parseRecipients(raw: string) {
  return raw.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
}

/**
 * Write and send an email from info@sedaafricafoundation.org to anyone.
 * Sent through the organisation's own mailbox (see the API's MailService).
 */
export function ComposeEmail({ open, onClose, to: initialTo = "" }: { open: boolean; onClose: () => void; to?: string }) {
  const toast = useToast();
  const [to, setTo] = useState(initialTo);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);

  function close() {
    if (sending) return;
    setErrors({});
    onClose();
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const recipients = parseRecipients(to);
    const errs: Record<string, string> = {};
    if (recipients.length === 0) errs.to = "Enter at least one email address.";
    else if (recipients.some((r) => !EMAIL.test(r))) errs.to = "Check the email addresses: one of them isn't valid.";
    else if (recipients.length > 20) errs.to = "Send to 20 addresses at most.";
    if (!subject.trim()) errs.subject = "Add a subject.";
    if (!body.trim()) errs.body = "Write a message.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSending(true);
    try {
      const { deliveryStatus } = await emailApi.send({ to: recipients, subject: subject.trim(), body: body.trim() });
      if (deliveryStatus === "SENT") {
        toast("success", `Email sent to ${recipients.join(", ")}.`);
        setTo(""); setSubject(""); setBody(""); setErrors({});
        onClose();
      } else if (deliveryStatus === "NOT_CONFIGURED") {
        setErrors({ form: "Email sending isn't set up yet: the server needs the info@sedaafricafoundation.org mailbox password (SMTP_PASSWORD). Nothing was sent." });
      } else {
        setErrors({ form: "The mail server didn't accept the email. Nothing was sent; please try again." });
      }
    } catch (err) {
      setErrors({ form: errorText(err, "The email couldn't be sent.") });
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Send email"
      size="lg"
      footer={
        <>
          <Btn variant="secondary" type="button" onClick={close} disabled={sending}>Cancel</Btn>
          <Btn type="submit" form="compose-email" icon={Send} loading={sending}>Send email</Btn>
        </>
      }
    >
      <form id="compose-email" onSubmit={send} className="space-y-4" noValidate>
        <p className="rounded-xl bg-seda-off px-3.5 py-2.5 text-sm text-stone-600">
          Sent from <strong className="text-seda-dark">info@sedaafricafoundation.org</strong>. Replies go to that mailbox.
        </p>
        <FormField label="To" required error={errors.to} hint="Separate several addresses with commas.">
          {(id) => <input id={id} type="text" inputMode="email" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} placeholder="name@example.org" autoComplete="off" />}
        </FormField>
        <FormField label="Subject" required error={errors.subject}>
          {(id) => <input id={id} value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={300} className={inputClass} />}
        </FormField>
        <FormField label="Message" required error={errors.body}>
          {(id) => <textarea id={id} value={body} onChange={(e) => setBody(e.target.value)} rows={10} maxLength={20000} className={inputClass} />}
        </FormField>
        {errors.form && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{errors.form}</p>}
      </form>
    </Modal>
  );
}
