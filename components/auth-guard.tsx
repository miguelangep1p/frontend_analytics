"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./auth-provider";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { authenticated, initializing } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!initializing && !authenticated) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [authenticated, initializing, pathname, router]);

  if (initializing || !authenticated) {
    return <div className="auth-loading"><div className="auth-loading-card"><p>Validando sesion</p><span>Esperando credenciales del usuario.</span></div></div>;
  }

  return <>{children}</>;
}
