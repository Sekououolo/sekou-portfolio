"use client";

import { useState, type FormEvent } from "react";
import { profile } from "@/data/profile";

const fieldClass =
  "mt-2 w-full rounded-lg border border-muted/50 bg-transparent px-4 py-3 text-foreground placeholder:text-foreground/50";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  // Le navigateur ouvre le client mail de la personne, avec le message pré-rempli.
  // Aucun message n'est envoyé depuis le site lui-même.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const subject = encodeURIComponent(`Message depuis le portfolio de ${name}`);
    const body = encodeURIComponent(
      `${message}\n\n---\nDe : ${name} <${email}>`
    );

    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }

  return (
    <form onSubmit={handleSubmit} noValidate={false} className="space-y-6">
      <div>
        <label htmlFor="contact-nom" className="text-sm text-foreground/80">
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
        <label htmlFor="contact-email" className="text-sm text-foreground/80">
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

      <div>
        <label htmlFor="contact-message" className="text-sm text-foreground/80">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={fieldClass}
        />
      </div>

      <button
        type="submit"
        className="rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-85"
      >
        Préparer mon message
      </button>
    </form>
  );
}
