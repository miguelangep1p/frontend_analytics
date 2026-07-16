"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel } from "../../../../components/ui";
import { useApi } from "../../../../hooks/use-api";
import { apiRequest, Customer, Model, Pagination, Prediction } from "../../../../lib/api";
import { validatePredictionForm } from "../../../../lib/validation";

export default function NewPredictionPage() {
  const router = useRouter(); const customers = useApi<Pagination<Customer>>("/customers?limit=100"); const models = useApi<Model[]>("/models");
  const [customerId, setCustomerId] = useState(""); const [modelKey, setModelKey] = useState(""); const [cutoffDate, setCutoffDate] = useState(""); const [error, setError] = useState<string | null>(null); const [submitting, setSubmitting] = useState(false);
  const selectedModel = useMemo(() => models.data?.find((model) => model.modelKey === modelKey), [models.data, modelKey]);
  const submit = async (event: FormEvent) => { event.preventDefault(); setError(null); const validation = validatePredictionForm(customerId, modelKey, cutoffDate); if (validation) { setError(validation); return; } setSubmitting(true); try { const result = await apiRequest<Prediction>(`/predictions/customer/${customerId}`, { method: "POST", body: JSON.stringify({ modelKey, cutoffDate: new Date(cutoffDate).toISOString() }) }); router.push(`/predictions/${result.id}`); } catch (caught) { setError(caught instanceof Error ? caught.message : "No fue posible calcular la prediccion."); } finally { setSubmitting(false); } };
  return <><PageHeader eyebrow="Nueva inferencia" title="Solicitar prediccion" />
    {customers.loading || models.loading ? <LoadingState /> : customers.error || models.error ? <ErrorState message={customers.error ?? models.error ?? "No fue posible cargar el formulario."} /> : !customers.data?.data.length ? <EmptyState title="No hay clientes" description="Importa eventos validos antes de solicitar una prediccion." /> : !models.data?.some((model) => model.status === "AVAILABLE") ? <EmptyState title="No hay modelos disponibles" description="FastAPI debe cargar un artefacto real con metadata valida." /> : <Panel className="form-panel"><form className="prediction-form" onSubmit={submit}><label>Cliente<select onChange={(e) => setCustomerId(e.target.value)} value={customerId}><option value="">Seleccionar cliente</option>{customers.data.data.map((customer) => <option value={customer.externalUserId} key={customer.id}>{customer.externalUserId} · {customer.totalEvents} eventos</option>)}</select></label><label>Modelo<select onChange={(e) => setModelKey(e.target.value)} value={modelKey}><option value="">Seleccionar modelo</option>{models.data.filter((model) => model.status === "AVAILABLE").map((model) => <option value={model.modelKey} key={model.id}>{model.modelName} · v{model.version}</option>)}</select></label><label>Fecha de corte<input max={new Date().toISOString().slice(0, 16)} onChange={(e) => setCutoffDate(e.target.value)} type="datetime-local" value={cutoffDate} /></label>{selectedModel && <div className="form-context"><p>Threshold: {Number(selectedModel.threshold).toFixed(2)}</p><span>Las variables se calcularan con eventos anteriores o iguales a la fecha seleccionada.</span></div>}{error && <p className="form-error">{error}</p>}<button className="primary-button" disabled={submitting} type="submit">{submitting ? "Calculando" : "Confirmar prediccion"}</button></form></Panel>}
  </>;
}
