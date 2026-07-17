"use client";

import { Activity, BarChart3, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useApi } from "../../../hooks/use-api";
import { ActiveModelSummary, Prediction } from "../../../lib/api";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, formatDate } from "../../../components/ui";

interface Summary { customers: number; events: number; views: number; carts: number; purchases: number; imports: number; predictions: number; activeModel: ActiveModelSummary | null }

function DistributionChart({ data }: { data: Array<{ range: string; count: string }> }) {
  const total = data.reduce((sum, item) => sum + Number(item.count), 0);
  const max = Math.max(...data.map((item) => Number(item.count)), 1);
  return <div className="chart-stack">
    <div className="distribution-chart">
      {data.map((item) => {
        const count = Number(item.count);
        const width = `${(count / max) * 100}%`;
        const share = total ? (count / total) * 100 : 0;
        return <div className="distribution-row" key={item.range}>
          <div className="distribution-row-head">
            <span>{item.range}</span>
            <strong>{count}</strong>
          </div>
          <div className="distribution-track">
            <div className="distribution-fill" style={{ width }} />
          </div>
          <small>{share.toFixed(1)}% del total</small>
        </div>;
      })}
    </div>
    <div className="distribution-list compact-metrics">
      {data.map((item) => <div key={`${item.range}-metric`}><span>{item.range}</span><strong>{item.count}</strong></div>)}
    </div>
  </div>;
}

function FunnelChart({ summary }: { summary: Summary }) {
  const steps = [
    { label: "Views", value: summary.views, tone: "var(--accent)" },
    { label: "Carts", value: summary.carts, tone: "#e58b3d" },
    { label: "Purchases", value: summary.purchases, tone: "var(--success)" },
  ];
  const max = Math.max(...steps.map((item) => item.value), 1);
  const viewToCart = summary.views ? (summary.carts / summary.views) * 100 : 0;
  const cartToPurchase = summary.carts ? (summary.purchases / summary.carts) * 100 : 0;

  return <div className="chart-stack">
    <div className="funnel-chart" aria-label="Embudo de eventos">
      {steps.map((step) => <div className="funnel-step" key={step.label}>
        <div className="funnel-label"><span>{step.label}</span><strong>{step.value}</strong></div>
        <div className="funnel-track"><div className="funnel-fill" style={{ width: `${(step.value / max) * 100}%`, background: step.tone }} /></div>
      </div>)}
    </div>
    <div className="detail-list funnel-metrics">
      <div><dt>View to cart</dt><dd>{viewToCart.toFixed(1)}%</dd></div>
      <div><dt>Cart to purchase</dt><dd>{cartToPurchase.toFixed(1)}%</dd></div>
      <div><dt>Compras</dt><dd>{summary.purchases}</dd></div>
      <div><dt>Importaciones</dt><dd>{summary.imports}</dd></div>
    </div>
  </div>;
}

function RecentTrendChart({ predictions }: { predictions: Prediction[] }) {
  const points = [...predictions].reverse().map((item, index, array) => {
    const x = array.length === 1 ? 50 : (index / (array.length - 1)) * 100;
    const y = 100 - Number(item.probability) * 100;
    return `${x},${y}`;
  }).join(" ");
  const lastProbability = predictions.length ? (Number(predictions[0].probability) * 100).toFixed(1) : "0.0";

  return <div className="trend-chart-wrap">
    <div className="trend-chart-meta">
      <span>Ultimo score</span>
      <strong>{lastProbability}%</strong>
    </div>
    <svg className="trend-chart" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Tendencia de probabilidad reciente">
      <line x1="0" y1="80" x2="100" y2="80" className="trend-grid" />
      <line x1="0" y1="50" x2="100" y2="50" className="trend-grid" />
      <line x1="0" y1="20" x2="100" y2="20" className="trend-grid" />
      <polyline fill="none" points={points} className="trend-line" />
      {[...predictions].reverse().map((item, index, array) => {
        const x = array.length === 1 ? 50 : (index / (array.length - 1)) * 100;
        const y = 100 - Number(item.probability) * 100;
        return <circle cx={x} cy={y} key={item.id} r="2.1" className="trend-point" />;
      })}
    </svg>
  </div>;
}

export default function DashboardPage() {
  const summary = useApi<Summary>("/dashboard/summary");
  const distribution = useApi<Array<{ range: string; count: string }>>("/dashboard/prediction-distribution");
  const recent = useApi<Prediction[]>("/dashboard/recent-predictions");
  if (summary.loading) return <><PageHeader eyebrow="Analitica predictiva" title="Panel de compra futura" /><LoadingState /></>;
  if (summary.error || !summary.data) return <><PageHeader eyebrow="Analitica predictiva" title="Panel de compra futura" /><ErrorState message={summary.error ?? "Respuesta vacia."} retry={summary.reload} /></>;
  const stats = [
    ["Clientes", summary.data.customers, "Perfiles con eventos"], ["Eventos", summary.data.events, `${summary.data.purchases} compras`],
    ["Predicciones", summary.data.predictions, "Resultados almacenados"],
    ["Modelo activo", summary.data.activeModel?.version ?? "-", summary.data.activeModel ? summary.data.activeModel.modelName : "Sin modelo cargado"],
  ];
  return <>
    <PageHeader eyebrow="Analitica predictiva" title="Panel de compra futura" actions={<Link className="primary-button" href="/predictions/new">Prediccion manual <ChevronRight size={17} /></Link>} />
    <section className="summary-grid" aria-label="Resumen general">{stats.map(([label, value, hint]) => <article className="metric-card" key={label}><p>{label}</p><strong>{value}</strong><span>{hint}</span></article>)}</section>
    <section className="dashboard-grid">
      <Panel><div className="panel-header"><div><span className="eyebrow">Distribucion</span><h2>Probabilidad estimada</h2></div><BarChart3 className="soft-icon" size={22} /></div>
        {distribution.loading ? <LoadingState /> : distribution.error ? <ErrorState message={distribution.error} retry={distribution.reload} /> : !distribution.data?.length ? <EmptyState title="Sin predicciones" description="La distribucion aparecera cuando existan resultados reales." /> : <DistributionChart data={distribution.data} />}
      </Panel>
      <Panel><div className="panel-header"><div><span className="eyebrow">Embudo</span><h2>Eventos del recorrido</h2></div><BarChart3 className="soft-icon" size={22} /></div><FunnelChart summary={summary.data} /></Panel>
      <Panel><div className="panel-header"><div><span className="eyebrow">Actividad</span><h2>Ultimas predicciones</h2></div><Activity className="soft-icon" size={22} /></div>
        {recent.loading ? <LoadingState /> : recent.error ? <ErrorState message={recent.error} /> : !recent.data?.length ? <EmptyState title="Sin actividad" description="Las predicciones apareceran despues de importar eventos validos." /> : <><RecentTrendChart predictions={recent.data} /><div className="compact-list">{recent.data.map((item) => <Link href={`/predictions/${item.id}`} key={item.id}><span>Cliente {item.customer?.externalUserId}</span><strong>{(Number(item.probability) * 100).toFixed(1)}%</strong><small>{formatDate(item.createdAt)}</small></Link>)}</div></>}
      </Panel>
    </section>
  </>;
}
