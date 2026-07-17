"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel } from "../../../../components/ui";
import { useApi } from "../../../../hooks/use-api";
import { apiRequest, Customer, Model, Pagination, Prediction } from "../../../../lib/api";
import { validatePredictionForm } from "../../../../lib/validation";

export default function NewPredictionPage() {
  const router = useRouter();
  const customers = useApi<Pagination<Customer>>("/customers?limit=100");
  const activeModel = useApi<Model | null>("/models/active");
  const [customerId, setCustomerId] = useState("");
  const [cutoffDate, setCutoffDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const validation = validatePredictionForm(customerId, cutoffDate);
    if (validation) {
      setError(validation);
      return;
    }
    if (!activeModel.data) {
      setError("No hay modelo activo disponible.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await apiRequest<Prediction>(`/predictions/customer/${customerId}`, {
        method: "POST",
        body: JSON.stringify({ modelKey: activeModel.data.modelKey, cutoffDate: new Date(cutoffDate).toISOString() }),
      });
      router.push(`/predictions/${result.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No fue posible calcular la prediccion.");
    } finally {
      setSubmitting(false);
    }
  };

  return <>
    <PageHeader eyebrow="Nueva inferencia" title="Solicitar prediccion" />
    {customers.loading || activeModel.loading ? <LoadingState /> : customers.error || activeModel.error ? <ErrorState message={customers.error ?? activeModel.error ?? "No fue posible cargar el formulario."} /> : !customers.data?.data.length ? <EmptyState title="No hay clientes" description="Importa eventos validos antes de solicitar una prediccion." /> : !activeModel.data ? <EmptyState title="No hay modelo activo" description="FastAPI debe cargar el artefacto real con metadata valida." /> : <Panel className="form-panel"><form className="prediction-form" onSubmit={submit}><label>Cliente<select onChange={(e) => setCustomerId(e.target.value)} value={customerId}><option value="">Seleccionar cliente</option>{customers.data.data.map((customer) => <option value={customer.externalUserId} key={customer.id}>{customer.externalUserId} · {customer.totalEvents} eventos</option>)}</select></label><label>Modelo activo<input readOnly type="text" value={`${activeModel.data.modelName} · v${activeModel.data.version}`} /></label><label>Fecha de corte<input max={new Date().toISOString().slice(0, 16)} onChange={(e) => setCutoffDate(e.target.value)} type="datetime-local" value={cutoffDate} /></label><div className="form-context"><p>Threshold: {Number(activeModel.data.threshold).toFixed(2)}</p><span>Las variables se calcularan con eventos anteriores o iguales a la fecha seleccionada.</span></div>{error && <p className="form-error">{error}</p>}<button className="primary-button" disabled={submitting} type="submit">{submitting ? "Calculando" : "Confirmar prediccion"}</button></form></Panel>}
  </>;
}
