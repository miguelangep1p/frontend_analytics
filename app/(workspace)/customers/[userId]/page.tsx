"use client";

import { useParams } from "next/navigation";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, StatusBadge, formatDate } from "../../../../components/ui";
import { useApi } from "../../../../hooks/use-api";
import { Customer, Pagination } from "../../../../lib/api";

interface EventItem { id: string; eventTime: string; eventType: string; productId: string | null; brand: string | null; price: string | null; userSession: string | null }
interface Feature { id: string; cutoffDate: string; daysSinceLastActivity: number; daysSinceLastPurchase: number; neverPurchased: boolean; viewsLast30Days: number; cartsLast30Days: number; previousPurchases: number; sessionsLast30Days: number; daysSinceLastCart: number; historicalConversionRate: string }

export default function CustomerDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const customer = useApi<Customer>(`/customers/${userId}`);
  const events = useApi<Pagination<EventItem>>(`/customers/${userId}/events?limit=50`);
  const features = useApi<Feature[]>(`/customers/${userId}/features`);
  return <><PageHeader eyebrow="Detalle de cliente" title={`Cliente ${userId}`} />
    {customer.loading ? <LoadingState /> : customer.error || !customer.data ? <ErrorState message={customer.error ?? "Cliente no encontrado."} /> : <section className="summary-grid"><article className="metric-card"><p>Eventos</p><strong>{customer.data.totalEvents}</strong><span>Total historico</span></article><article className="metric-card"><p>Primer evento</p><strong className="date-value">{formatDate(customer.data.firstEventAt)}</strong><span>Inicio del historial</span></article><article className="metric-card"><p>Ultimo evento</p><strong className="date-value">{formatDate(customer.data.lastEventAt)}</strong><span>Actividad reciente</span></article><article className="metric-card"><p>Snapshots</p><strong>{features.data?.length ?? 0}</strong><span>Variables persistidas</span></article></section>}
    <section className="workspace-grid"><Panel><div className="panel-header"><div><span className="eyebrow">Historial</span><h2>Eventos recientes</h2></div></div>{events.loading ? <LoadingState /> : events.error ? <ErrorState message={events.error} /> : !events.data?.data.length ? <EmptyState title="Sin eventos" description="No existen eventos para este cliente." /> : <div className="table-wrap"><table><thead><tr><th>Tipo</th><th>Fecha</th><th>Marca</th><th>Precio</th></tr></thead><tbody>{events.data.data.map((item) => <tr key={item.id}><td><StatusBadge value={item.eventType} /></td><td>{formatDate(item.eventTime)}</td><td>{item.brand ?? "-"}</td><td>{item.price ?? "-"}</td></tr>)}</tbody></table></div>}</Panel>
      <Panel><div className="panel-header"><div><span className="eyebrow">Variables</span><h2>Ultimo snapshot</h2></div></div>{features.loading ? <LoadingState /> : features.error ? <ErrorState message={features.error} /> : !features.data?.length ? <EmptyState title="Sin variables" description="Se calculan al solicitar una prediccion." /> : <dl className="detail-list">{Object.entries(features.data[0]).filter(([key]) => !["id", "cutoffDate", "createdAt", "customerId"].includes(key)).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}</dl>}</Panel>
    </section>
  </>;
}
