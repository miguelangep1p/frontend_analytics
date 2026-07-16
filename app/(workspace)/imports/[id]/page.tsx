"use client";

import { useParams } from "next/navigation";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, StatusBadge, formatDate } from "../../../../components/ui";
import { useApi } from "../../../../hooks/use-api";
import { ImportJob, Pagination } from "../../../../lib/api";

interface ImportError { id: string; rowNumber: string; errorCode: string; errorMessage: string; rawData: Record<string, unknown> }

export default function ImportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const job = useApi<ImportJob>(`/imports/${id}`);
  const errors = useApi<Pagination<ImportError>>(`/imports/${id}/errors?limit=100`);
  return <><PageHeader eyebrow="Detalle de importacion" title={job.data?.filename ?? "Importacion"} />
    {job.loading ? <LoadingState /> : job.error || !job.data ? <ErrorState message={job.error ?? "Importacion no encontrada."} /> : <section className="summary-grid"><article className="metric-card"><p>Estado</p><strong><StatusBadge value={job.data.status} /></strong><span>{formatDate(job.data.createdAt)}</span></article><article className="metric-card"><p>Filas totales</p><strong>{job.data.totalRows}</strong><span>{job.data.progressPercentage}% procesado</span></article><article className="metric-card"><p>Validas</p><strong>{job.data.validRows}</strong><span>Eventos insertados</span></article><article className="metric-card"><p>Incidencias</p><strong>{job.data.invalidRows}</strong><span>{job.data.duplicateRows} duplicadas</span></article></section>}
    <Panel><div className="panel-header"><div><span className="eyebrow">Validacion</span><h2>Errores por fila</h2></div></div>{errors.loading ? <LoadingState /> : errors.error ? <ErrorState message={errors.error} /> : !errors.data?.data.length ? <EmptyState title="Sin filas invalidas" description="No se registraron errores para esta importacion." /> : <div className="table-wrap"><table><thead><tr><th>Fila</th><th>Codigo</th><th>Detalle</th></tr></thead><tbody>{errors.data.data.map((item) => <tr key={item.id}><td>{item.rowNumber}</td><td><code>{item.errorCode}</code></td><td>{item.errorMessage}</td></tr>)}</tbody></table></div>}</Panel>
  </>;
}
