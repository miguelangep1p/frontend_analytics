"use client";

import { Activity, BarChart3, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useApi } from "../../../hooks/use-api";
import { Prediction } from "../../../lib/api";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, formatDate } from "../../../components/ui";

interface Summary { customers: number; events: number; views: number; carts: number; purchases: number; imports: number; predictions: number; models: number }

export default function DashboardPage() {
  const summary = useApi<Summary>("/dashboard/summary");
  const distribution = useApi<Array<{ range: string; count: string }>>("/dashboard/prediction-distribution");
  const recent = useApi<Prediction[]>("/dashboard/recent-predictions");
  if (summary.loading) return <><PageHeader eyebrow="Analitica predictiva" title="Panel de compra futura" /><LoadingState /></>;
  if (summary.error || !summary.data) return <><PageHeader eyebrow="Analitica predictiva" title="Panel de compra futura" /><ErrorState message={summary.error ?? "Respuesta vacia."} retry={summary.reload} /></>;
  const stats = [
    ["Clientes", summary.data.customers, "Perfiles con eventos"], ["Eventos", summary.data.events, `${summary.data.purchases} compras`],
    ["Predicciones", summary.data.predictions, "Resultados almacenados"], ["Modelos", summary.data.models, "Disponibles en FastAPI"],
  ];
  return <>
    <PageHeader eyebrow="Analitica predictiva" title="Panel de compra futura" actions={<Link className="primary-button" href="/predictions/new">Nueva prediccion <ChevronRight size={17} /></Link>} />
    <section className="summary-grid" aria-label="Resumen general">{stats.map(([label, value, hint]) => <article className="metric-card" key={label}><p>{label}</p><strong>{value}</strong><span>{hint}</span></article>)}</section>
    <section className="workspace-grid">
      <Panel><div className="panel-header"><div><span className="eyebrow">Distribucion</span><h2>Probabilidad estimada</h2></div><BarChart3 className="soft-icon" size={22} /></div>
        {distribution.loading ? <LoadingState /> : distribution.error ? <ErrorState message={distribution.error} retry={distribution.reload} /> : !distribution.data?.length ? <EmptyState title="Sin predicciones" description="La distribucion aparecera cuando existan resultados reales." /> : <div className="distribution-list">{distribution.data.map((item) => <div key={item.range}><span>{item.range}</span><strong>{item.count}</strong></div>)}</div>}
      </Panel>
      <Panel><div className="panel-header"><div><span className="eyebrow">Actividad</span><h2>Ultimas predicciones</h2></div><Activity className="soft-icon" size={22} /></div>
        {recent.loading ? <LoadingState /> : recent.error ? <ErrorState message={recent.error} /> : !recent.data?.length ? <EmptyState title="Sin actividad" description="Todavia no se han solicitado predicciones." /> : <div className="compact-list">{recent.data.map((item) => <Link href={`/predictions/${item.id}`} key={item.id}><span>Cliente {item.customer?.externalUserId}</span><strong>{(Number(item.probability) * 100).toFixed(1)}%</strong><small>{formatDate(item.createdAt)}</small></Link>)}</div>}
      </Panel>
    </section>
  </>;
}
