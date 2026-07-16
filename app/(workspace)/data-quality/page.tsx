"use client";

import { EmptyState, ErrorState, LoadingState, PageHeader, Panel } from "../../../components/ui";
import { useApi } from "../../../hooks/use-api";

interface Quality { imports: string; totalRows: string; validRows: string; invalidRows: string; duplicateRows: string; validityRate: number | null }

export default function DataQualityPage() {
  const quality = useApi<Quality>("/data-quality/summary");
  const conflicts = useApi<Array<{ userSession: string; customerCount: string }>>("/data-quality/session-conflicts");
  return <><PageHeader eyebrow="Gobierno de datos" title="Calidad de datos" />
    {quality.loading ? <LoadingState /> : quality.error || !quality.data ? <ErrorState message={quality.error ?? "Respuesta vacia."} retry={quality.reload} /> : <section className="summary-grid"><article className="metric-card"><p>Importaciones</p><strong>{quality.data.imports}</strong><span>Archivos registrados</span></article><article className="metric-card"><p>Filas validas</p><strong>{quality.data.validRows}</strong><span>{quality.data.validityRate === null ? "Sin datos" : `${(quality.data.validityRate * 100).toFixed(1)}% del total`}</span></article><article className="metric-card"><p>Filas invalidas</p><strong>{quality.data.invalidRows}</strong><span>Con error persistido</span></article><article className="metric-card"><p>Duplicadas</p><strong>{quality.data.duplicateRows}</strong><span>No insertadas</span></article></section>}
    <Panel><div className="panel-header"><div><span className="eyebrow">Consistencia</span><h2>Conflictos de sesion</h2></div></div>{conflicts.loading ? <LoadingState /> : conflicts.error ? <ErrorState message={conflicts.error} /> : !conflicts.data?.length ? <EmptyState title="Sin conflictos" description="No hay sesiones asociadas a multiples clientes." /> : <div className="table-wrap"><table><thead><tr><th>Sesion</th><th>Clientes asociados</th></tr></thead><tbody>{conflicts.data.map((item) => <tr key={item.userSession}><td><code>{item.userSession}</code></td><td>{item.customerCount}</td></tr>)}</tbody></table></div>}</Panel>
  </>;
}
