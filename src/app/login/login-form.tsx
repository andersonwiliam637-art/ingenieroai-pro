"use client";

import { useActionState, useState } from "react";
import { requestMagicLink, type LoginState } from "./actions";
import { TurnstileWidget } from "@/lib/turnstile-widget";

const initialState: LoginState = { status: "idle", message: "" };

export default function LoginForm() {
  const [state, action, pending] = useActionState(requestMagicLink, initialState);
  const [token, setToken] = useState("");
  const siteKeyConfigured = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

  return <form action={action} className="login-form">
    <label htmlFor="email">Correo electrónico</label>
    <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="tu@empresa.com" />
    <TurnstileWidget onToken={setToken} />
    <input type="hidden" name="cf-turnstile-response" value={token} />
    {state.message ? <p className={`form-message ${state.status === "error" ? "error" : ""}`} role="status">{state.message}</p> : null}
    <button className="button primary" type="submit" disabled={pending || (siteKeyConfigured && !token)}>{pending ? "Enviando…" : "Enviar enlace de acceso"}</button>
  </form>;
}
