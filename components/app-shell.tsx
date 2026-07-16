"use client";

import { Database, FileUp, Gauge, LayoutDashboard, Sparkles, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { useApi } from "../hooks/use-api";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Importaciones", href: "/imports", icon: FileUp },
  { label: "Clientes", href: "/customers", icon: UsersRound },
  { label: "Predicciones", href: "/predictions", icon: Sparkles },
  { label: "Modelos", href: "/models", icon: Database },
  { label: "Calidad", href: "/data-quality", icon: Gauge },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const health = useApi<{ status: string; models_loaded: number }>("/health/fastapi");
  const available = !health.error && health.data?.status === "ready";
  return <main className="app-shell">
    <aside className="sidebar" aria-label="Navegacion principal">
      <Link href="/dashboard" className="brand"><div className="brand-mark">P</div><div><p>Predictive</p><span>Purchase ML</span></div></Link>
      <nav className="nav-list">{navigation.map((item) => { const Icon = item.icon; const active = pathname.startsWith(item.href); return <Link aria-current={active ? "page" : undefined} className={`nav-item ${active ? "active" : ""}`} href={item.href} key={item.href}><Icon size={18} strokeWidth={1.9} /><span>{item.label}</span></Link>; })}</nav>
      <div className="sidebar-status"><span className={`status-dot ${available ? "online" : ""}`} /><div><p>FastAPI</p><span>{health.loading ? "Verificando" : available ? `${health.data?.models_loaded ?? 0} modelos` : "No disponible"}</span></div></div>
    </aside>
    <div className="content-area">{children}</div>
  </main>;
}
