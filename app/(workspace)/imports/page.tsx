"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import { FileUp } from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, StatusBadge, formatDate } from "../../../components/ui";
import { useApi } from "../../../hooks/use-api";
import { apiRequest, ImportJob, Pagination } from "../../../lib/api";
import { validateCsvFile } from "../../../lib/validation";
import { Button } from "../../../components/ui/button";

export default function ImportsPage() {
  const imports = useApi<Pagination<ImportJob>>("/imports?limit=20");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setMessage(null);
    const validation = validateCsvFile(file);
    if (validation || !file) { setMessage(validation ?? "Selecciona un archivo CSV valido."); return; }
    const body = new FormData(); body.append("file", file); setSubmitting(true);
    try { await apiRequest<ImportJob>("/imports/events", { method: "POST", body }); setFile(null); setMessage("Importacion completada. Se recalcularon las predicciones de los clientes impactados."); await imports.reload(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo importar el archivo."); }
    finally { setSubmitting(false); }
  };
  return <><PageHeader eyebrow="Datos de entrada" title="Importaciones" />
    <Panel><div className="panel-header"><div><span className="eyebrow">Nuevo archivo</span><h2>Importar eventos y recalcular predicciones</h2></div><FileUp className="soft-icon" size={22} /></div>
      <form className="upload-form" onSubmit={submit}><label className="file-control"><input accept=".csv,text/csv" onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null)} type="file" /><span>{file?.name ?? "Seleccionar archivo CSV"}</span></label><Button disabled={submitting} type="submit">{submitting ? "Procesando" : "Importar y recalcular"}</Button></form>{message && <p className={message.startsWith("Importacion completada") ? "form-success" : "form-error"}>{message}</p>}
    </Panel>
    <Panel><div className="panel-header"><div><span className="eyebrow">Historial</span><h2>Archivos procesados</h2></div></div>
      {imports.loading ? <LoadingState /> : imports.error ? <ErrorState message={imports.error} retry={imports.reload} /> : !imports.data?.data.length ? <EmptyState title="Sin importaciones" description="Selecciona un CSV real para comenzar." /> : <div className="table-wrap"><table><thead><tr><th>Archivo</th><th>Estado</th><th>Validas</th><th>Invalidas</th><th>Duplicadas</th><th>Fecha</th></tr></thead><tbody>{imports.data.data.map((job) => <tr key={job.id}><td><Link className="table-link" href={`/imports/${job.id}`}>{job.filename}</Link></td><td><StatusBadge value={job.status} /></td><td>{job.validRows}</td><td>{job.invalidRows}</td><td>{job.duplicateRows}</td><td>{formatDate(job.createdAt)}</td></tr>)}</tbody></table></div>}
    </Panel>
  </>;
}
