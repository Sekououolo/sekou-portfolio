"use client";

import { useState, type FormEvent } from "react";
import { profile } from "@/data/profile";

// Champs en ligne fine : pas de cadre, pas d'arrondi.
const fieldClass =
  "peer mt-3 w-full border-0 border-b border-line bg-transparent px-0 py-3 text-lg text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus-visible:outline-none";

const labelClass = "t-eyebrow block";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  // Le navigateur ouvre le client mail avec le message pré-rempli. Rien n'est envoyé depuis le site.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const subject = encodeURIComponent(`Message depuis le portfolio de ${name}`);
    const body = encodeURIComponent(
      `${message}\n\n---\nDe : ${name} <${email}>`
    );

    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 md:grid-cols-2">
      <div>
        <label htmlFor="contact-nom" className={labelClass}>
          Nom
        </label>
        <input
          id="contact-nom"
          name="nom"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="contact-email" className={labelClass}>
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="md:col-span-2">
        <label htmlFor="contact-message" className={labelClass}>
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={`${fieldClass} resize-y`}
        />
      </div>

      <div className="md:col-span-2">
        <button
          type="submit"
          className="inline-flex items-center gap-3 border border-accent px-7 py-4 text-sm font-medium uppercase tracking-[0.2em] text-foreground transition-colors hover:bg-accent hover:text-background"
        >
          Préparer mon message
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
