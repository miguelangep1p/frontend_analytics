import { AlertCircle, Inbox, LoaderCircle } from "lucide-react";
import { ReactNode } from "react";

export function PageHeader({ eyebrow, title, actions }: { eyebrow: string; title: string; actions?: ReactNode }) {
  return <header className="topbar"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1></div>{actions && <div className="topbar-actions">{actions}</div>}</header>;
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{children}</section>;
}

export function LoadingState() {
  return <div className="empty-state" role="status"><LoaderCircle className="spin" size={28} /><p>Cargando informacion</p></div>;
}

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return <div className="empty-state error-state"><AlertCircle size={28} /><p>No se pudo cargar la informacion</p><span>{message}</span>{retry && <button className="secondary-button" onClick={retry}>Reintentar</button>}</div>;
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="empty-state"><Inbox size={28} /><p>{title}</p><span>{description}</span></div>;
}

export function StatusBadge({ value }: { value: string }) {
  const normalized = value.toLowerCase();
  const tone = normalized.includes("available") || normalized.includes("completed") || normalized === "ok" ? "success" : normalized.includes("failed") || normalized.includes("error") ? "danger" : "warning";
  return <span className={`badge ${tone}`}>{value.replaceAll("_", " ")}</span>;
}

export function formatDate(value?: string | null) {
  return value ? new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "Sin registro";
}
