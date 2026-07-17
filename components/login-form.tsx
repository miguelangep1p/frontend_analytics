"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-provider";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const { authenticated, initializing, login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initializing && authenticated) router.replace(nextPath);
  }, [authenticated, initializing, nextPath, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      router.replace(nextPath);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No fue posible iniciar sesion.");
    } finally {
      setSubmitting(false);
    }
  }

  return <section className="auth-card">
    <div>
      <span className="eyebrow">Acceso</span>
      <h1>Iniciar sesion</h1>
      <p className="auth-copy">El frontend ahora requiere autenticacion antes de ingresar al panel operativo.</p>
    </div>
    <form className="auth-form" onSubmit={submit}>
      <label>Usuario<input autoComplete="username" onChange={(event) => setUsername(event.target.value)} type="text" value={username} /></label>
      <label>Contrasena<input autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} type="password" value={password} /></label>
      {error && <p className="form-error">{error}</p>}
      <button className="primary-button" disabled={submitting || initializing} type="submit">{submitting ? "Validando" : "Entrar"}</button>
    </form>
    <p className="auth-hint">Credenciales JWT configurables en <code>backend_analitycs/.env</code>.</p>
  </section>;
}
