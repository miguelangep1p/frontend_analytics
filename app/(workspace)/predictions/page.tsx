"use client";

import { FormEvent, useState } from "react";
import { Plus } from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, StatusBadge, formatDate } from "../../../components/ui";
import { useApi } from "../../../hooks/use-api";
import { Pagination, Prediction, PredictionFilters } from "../../../lib/api";

const initialFilters: PredictionFilters = {
  customerId: "",
  predictedClass: "",
  cutoffFrom: "",
  cutoffTo: "",
};

export default function PredictionsPage() {
  const [filters, setFilters] = useState<PredictionFilters>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<PredictionFilters>(initialFilters);
  const params = new URLSearchParams({ limit: "50" });
  if (appliedFilters.customerId) params.set("customerId", appliedFilters.customerId);
  if (appliedFilters.predictedClass) params.set("predictedClass", appliedFilters.predictedClass);
  if (appliedFilters.cutoffFrom) params.set("cutoffFrom", new Date(appliedFilters.cutoffFrom).toISOString());
  if (appliedFilters.cutoffTo) params.set("cutoffTo", new Date(appliedFilters.cutoffTo).toISOString());
  const predictions = useApi<Pagination<Prediction>>(`/predictions?${params.toString()}`);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedFilters(filters);
  }

  function clear() {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
  }

  return <><PageHeader eyebrow="Resultados" title="Predicciones" actions={<Link className="primary-button" href="/predictions/new"><Plus size={17} /> Nueva prediccion</Link>} />
    <Panel><form className="filter-form" onSubmit={submit}><div className="filter-grid"><label>Cliente<input onChange={(event) => setFilters((current) => ({ ...current, customerId: event.target.value }))} placeholder="Ej. 2002" type="text" value={filters.customerId} /></label><label>Clase<select onChange={(event) => setFilters((current) => ({ ...current, predictedClass: event.target.value as PredictionFilters["predictedClass"] }))} value={filters.predictedClass}><option value="">Todas</option><option value="1">Probable comprador</option><option value="0">Baja probabilidad</option></select></label><label>Desde<input max={new Date().toISOString().slice(0, 16)} onChange={(event) => setFilters((current) => ({ ...current, cutoffFrom: event.target.value }))} type="datetime-local" value={filters.cutoffFrom} /></label><label>Hasta<input max={new Date().toISOString().slice(0, 16)} onChange={(event) => setFilters((current) => ({ ...current, cutoffTo: event.target.value }))} type="datetime-local" value={filters.cutoffTo} /></label></div><div className="filter-actions"><button className="secondary-button" onClick={clear} type="button">Limpiar</button><button className="primary-button" type="submit">Aplicar filtros</button></div></form>{predictions.loading ? <LoadingState /> : predictions.error ? <ErrorState message={predictions.error} retry={predictions.reload} /> : !predictions.data?.data.length ? <EmptyState title="Sin predicciones" description="No hay resultados para los filtros seleccionados." /> : <div className="table-wrap"><table><thead><tr><th>Cliente</th><th>Modelo</th><th>Probabilidad</th><th>Clase</th><th>Fecha de corte</th></tr></thead><tbody>{predictions.data.data.map((item) => <tr key={item.id}><td><Link className="table-link" href={`/predictions/${item.id}`}>Cliente {item.customer?.externalUserId ?? "-"}</Link></td><td>{item.modelVersion?.modelName ?? "-"}</td><td>{(Number(item.probability) * 100).toFixed(2)}%</td><td><StatusBadge value={item.predictedClass === 1 ? "Probable comprador" : "Baja probabilidad"} /></td><td>{formatDate(item.cutoffDate)}</td></tr>)}</tbody></table></div>}</Panel>
  </>;
}
