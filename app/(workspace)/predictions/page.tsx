"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, StatusBadge, formatDate } from "../../../components/ui";
import { useApi } from "../../../hooks/use-api";
import { Pagination, Prediction } from "../../../lib/api";

export default function PredictionsPage() {
  const predictions = useApi<Pagination<Prediction>>("/predictions?limit=50");
  return <><PageHeader eyebrow="Resultados" title="Predicciones" actions={<Link className="primary-button" href="/predictions/new"><Plus size={17} /> Nueva prediccion</Link>} />
    <Panel>{predictions.loading ? <LoadingState /> : predictions.error ? <ErrorState message={predictions.error} retry={predictions.reload} /> : !predictions.data?.data.length ? <EmptyState title="Sin predicciones" description="Los resultados reales apareceran despues de ejecutar un modelo disponible." /> : <div className="table-wrap"><table><thead><tr><th>Cliente</th><th>Modelo</th><th>Probabilidad</th><th>Clase</th><th>Fecha de corte</th></tr></thead><tbody>{predictions.data.data.map((item) => <tr key={item.id}><td><Link className="table-link" href={`/predictions/${item.id}`}>{item.customer?.externalUserId ?? "-"}</Link></td><td>{item.modelVersion?.modelName ?? "-"}</td><td>{(Number(item.probability) * 100).toFixed(2)}%</td><td><StatusBadge value={item.predictedClass === 1 ? "Probable comprador" : "Baja probabilidad"} /></td><td>{formatDate(item.cutoffDate)}</td></tr>)}</tbody></table></div>}</Panel>
  </>;
}
