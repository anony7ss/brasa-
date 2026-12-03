"use client";
import { useState } from "react";
import { z } from "zod";
import { brand } from "@/config/brand";
import { ArrowIcon } from "./icons";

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
  const [status, setStatus] = useState("");
  const [sentPreview, setSentPreview] = useState("");

  const change = <K extends keyof ContactValues>(key: K, value: ContactValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setStatus("");
    setSentPreview("");
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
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

    if (brand.whatsapp) {
      window.open(`https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
      setStatus("Mensagem preparada! Conclua o envio no WhatsApp.");
    } else if (brand.email) {
      window.location.href = `mailto:${brand.email}?subject=${encodeURIComponent(`[${result.data.subject}] ${result.data.name}`)}&body=${encodeURIComponent(text)}`;
      setStatus("Mensagem preparada! Conclua o envio no seu aplicativo de e-mail.");
    } else {
      setStatus(`Obrigado, ${result.data.name}! Sua mensagem foi registrada.`);
      setSentPreview(text);
    }
  };

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <h2>Conta pra <em>gente.</em></h2>

      <label className="field">
        Seu nome
        <input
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
        {brand.whatsapp ? "Continuar no WhatsApp" : brand.email ? "Enviar por e-mail" : "Enviar mensagem"} <ArrowIcon />
      </button>

      {status && <p role="status" className="form-status">{status}</p>}
      {sentPreview && (
        <div className="confirmed-summary" style={{ marginTop: 16 }}>
          <pre>{sentPreview}</pre>
        </div>
      )}
    </form>
  );
}
