import { Suspense } from "react";
import { LoginForm } from "../../components/login-form";

type LoginPageProps = {
  searchParams?: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolved = searchParams ? await searchParams : undefined;
  const nextPath = resolved?.next?.startsWith("/") ? resolved.next : "/dashboard";

  return <main className="auth-shell">
    <Suspense fallback={<div className="auth-loading-card"><p>Cargando acceso</p><span>Preparando formulario de autenticacion.</span></div>}>
      <LoginForm nextPath={nextPath} />
    </Suspense>
  </main>;
}
