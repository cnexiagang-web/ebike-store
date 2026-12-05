"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Kunne ikke sende meldingen.");
      }
      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Noe gikk galt. Prøv igjen eller send oss e-post direkte."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-sf-secondary/30 bg-sf-secondary-soft p-6 text-sm text-sf-ink">
        <div className="flex items-center gap-2 font-semibold">
          <CheckCircle2 className="h-5 w-5 text-sf-secondary" />
          Meldingen din er sendt!
        </div>
        <p className="mt-2">
          Takk for henvendelsen. Vi svarer på e-post innen 24 virketimer.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 text-xs font-semibold text-sf-secondary underline"
        >
          Send en ny melding
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-sf-border bg-sf-surface p-6"
    >
      <h2 className="text-lg font-semibold text-sf-ink">
        Send oss en melding
      </h2>

      <div>
        <label
          htmlFor="contact-name"
          className="block text-sm font-medium text-sf-ink"
        >
          Fullt navn *
        </label>
        <input
          id="contact-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-sf-border-input bg-sf-surface px-3.5 py-2.5 text-sm text-sf-ink focus:border-sf-secondary focus:outline-none focus:ring-1 focus:ring-sf-secondary"
        />
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="block text-sm font-medium text-sf-ink"
        >
          Din e-postadresse *
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-sf-border-input bg-sf-surface px-3.5 py-2.5 text-sm text-sf-ink focus:border-sf-secondary focus:outline-none focus:ring-1 focus:ring-sf-secondary"
        />
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="block text-sm font-medium text-sf-ink"
        >
          Emne (f.eks. modellnavn eller ordrenummer) *
        </label>
        <input
          id="contact-subject"
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-sf-border-input bg-sf-surface px-3.5 py-2.5 text-sm text-sf-ink focus:border-sf-secondary focus:outline-none focus:ring-1 focus:ring-sf-secondary"
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-sm font-medium text-sf-ink"
        >
          Melding *
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-sf-border-input bg-sf-surface px-3.5 py-2.5 text-sm text-sf-ink focus:border-sf-secondary focus:outline-none focus:ring-1 focus:ring-sf-secondary"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-sf-sale-text/30 bg-sf-sale-bg p-3 text-sm text-sf-sale-text">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-lg bg-sf-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sf-accent-hover disabled:bg-sf-border disabled:text-sf-muted"
      >
        <Send className="h-4 w-4" />
        {submitting ? "Sender…" : "Send melding"}
      </button>
    </form>
  );
}
