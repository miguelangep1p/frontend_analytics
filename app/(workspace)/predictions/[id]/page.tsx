"use client";

import { useParams } from "next/navigation";
import { ErrorState, LoadingState, PageHeader, Panel, StatusBadge, formatDate } from "../../../../components/ui";
import { useApi } from "../../../../hooks/use-api";
import { Prediction } from "../../../../lib/api";

export default function PredictionDetailPage() {
  const { id } = useParams<{ id: string }>(); const prediction = useApi<Prediction>(`/predictions/${id}`);
  if (prediction.loading) return <><PageHeader eyebrow="Resultado" title="Prediccion" /><LoadingState /></>;
  if (prediction.error || !prediction.data) return <><PageHeader eyebrow="Resultado" title="Prediccion" /><ErrorState message={prediction.error ?? "Prediccion no encontrada."} /></>;
  const item = prediction.data;
  return <><PageHeader eyebrow="Resultado predictivo" title={`Cliente ${item.customer?.externalUserId ?? ""}`} />
    <section className="result-band"><div><span>Probabilidad de compra</span><strong>{(Number(item.probability) * 100).toFixed(2)}%</strong><StatusBadge value={item.predictedClass === 1 ? "Probable comprador" : "Baja probabilidad de compra"} /></div><dl><div><dt>Modelo</dt><dd>{item.modelVersion?.modelName}</dd></div><div><dt>Algoritmo</dt><dd>{item.modelVersion?.algorithm}</dd></div><div><dt>Version</dt><dd>{item.modelVersion?.version}</dd></div><div><dt>Threshold</dt><dd>{Number(item.threshold).toFixed(2)}</dd></div><div><dt>Fecha de corte</dt><dd>{formatDate(item.cutoffDate)}</dd></div></dl></section>
    <Panel><div className="panel-header"><div><span className="eyebrow">Trazabilidad</span><h2>Variables utilizadas</h2></div></div><dl className="detail-list">{Object.entries(item.inputFeatures).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}</dl><p className="disclaimer">Este resultado es una estimacion generada por un modelo de Machine Learning y no representa una certeza absoluta.</p></Panel>
  </>;
}
