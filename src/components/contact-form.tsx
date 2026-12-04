"use client";
import { useState } from "react";
import { z } from "zod";
import { brand } from "@/config/brand";
import { ArrowIcon, FlameIcon } from "./icons";

const schema = z.object({
  name: z.string().trim().min(2, "Como podemos chamar você?").max(80),
  replyTo: z.string().trim().min(4, "Informe um e-mail ou WhatsApp para retorno.").max(120),
  subject: z.enum(["Dúvida sobre pedido", "Ingredientes e alergias", "Sugestão ou elogio", "Outro assunto"]),
  message: z.string().trim().min(10, "Conte um pouco mais, com pelo menos 10 caracteres.").max(1200),
});

type ContactValues = z.infer<typeof schema>;

export function ContactForm() {
  const [values, setValues] = useState<ContactValues>({
    name: "",
    replyTo: "",
    subject: "Dúvida sobre pedido",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<{ name: string; preview: string } | null>(null);

  const change = <K extends keyof ContactValues>(key: K, value: ContactValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const result = schema.safeParse(values);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    const text = [
      `Olá, ${brand.name}!`,
      `Nome: ${result.data.name}`,
      `Contato para retorno: ${result.data.replyTo}`,
      `Assunto: ${result.data.subject}`,
      "",
      result.data.message,
    ].join("\n");

    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSent({ name: result.data.name, preview: text });
    }, 1150);
  };

  if (sending) {
    return (
      <div className="contact-form checkout-sending" role="status" aria-live="polite">
        <div className="sending-flame"><FlameIcon /></div>
        <h2>Enviando <em>mensagem...</em></h2>
        <p>Registrando seu contato com a nossa equipe.</p>
        <div className="sending-bar" aria-hidden="true"><span /></div>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="contact-form" role="status" aria-live="polite">
        <div className="confirmed-badge"><FlameIcon /><span>MENSAGEM ENVIADA</span></div>
        <h2>Valeu, <em>{sent.name}.</em></h2>
        <p style={{ margin: "12px 0 18px", fontSize: 15, opacity: 0.88 }}>
          Recebemos sua mensagem e vamos retornar em breve pelo contato informado.
        </p>
        <div className="confirmed-summary">
          <pre>{sent.preview}</pre>
        </div>
        <button
          type="button"
          className="button button-red"
          onClick={() => {
            setSent(null);
            setValues({ name: "", replyTo: "", subject: "Dúvida sobre pedido", message: "" });
          }}
        >
          Enviar outra mensagem <ArrowIcon />
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <h2>Conta pra <em>gente.</em></h2>

      <label className="field">
        Seu nome
        <input
          id="contact-name"
          name="name"
          autoComplete="given-name"
          maxLength={80}
          placeholder="Como podemos te chamar?"
          value={values.name}
          onChange={(e) => change("name", e.target.value)}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
        />
        {errors.name && <small className="field-error" id="contact-name-error">{errors.name}</small>}
      </label>

      <label className="field">
        E-mail ou WhatsApp para retorno
        <input
          id="contact-reply"
          name="replyTo"
          maxLength={120}
          placeholder="voce@exemplo.com ou (11) 99999-9999"
          value={values.replyTo}
          onChange={(e) => change("replyTo", e.target.value)}
          aria-invalid={!!errors.replyTo}
          aria-describedby={errors.replyTo ? "contact-reply-error" : undefined}
        />
        {errors.replyTo && <small className="field-error" id="contact-reply-error">{errors.replyTo}</small>}
      </label>

      <label className="field">
        Assunto
        <select
          id="contact-subject"
          name="subject"
          value={values.subject}
          onChange={(e) => change("subject", e.target.value as ContactValues["subject"])}
        >
          <option value="Dúvida sobre pedido">Dúvida sobre pedido</option>
          <option value="Ingredientes e alergias">Ingredientes e alergias</option>
          <option value="Sugestão ou elogio">Sugestão ou elogio</option>
          <option value="Outro assunto">Outro assunto</option>
        </select>
      </label>

      <label className="field">
        Sua mensagem
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          maxLength={1200}
          placeholder="Escreva aqui o que você precisa..."
          value={values.message}
          onChange={(e) => change("message", e.target.value)}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
        />
        {errors.message && <small className="field-error" id="contact-message-error">{errors.message}</small>}
      </label>

      <button className="button button-red" type="submit">
        Enviar mensagem <ArrowIcon />
      </button>
    </form>
  );
}
