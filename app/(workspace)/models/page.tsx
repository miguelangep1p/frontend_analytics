"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, StatusBadge, formatDate } from "../../../components/ui";
import { useApi } from "../../../hooks/use-api";
import { apiRequest, Model } from "../../../lib/api";
import { Button } from "../../../components/ui/button";

export default function ModelsPage() {
  const models = useApi<Model[]>("/models"); const [reloading, setReloading] = useState(false);
  const reload = async () => { setReloading(true); try { await apiRequest("/models/reload", { method: "POST" }); await models.reload(); } finally { setReloading(false); } };
  return <><PageHeader eyebrow="Inferencia" title="Modelos disponibles" actions={<Button variant="secondary" disabled={reloading} onClick={reload}><RefreshCw size={16} /> Recargar</Button>} />
    <Panel>{models.loading ? <LoadingState /> : models.error ? <ErrorState message={models.error} retry={models.reload} /> : !models.data?.length ? <EmptyState title="No hay modelos cargados" description="Coloca artefactos reales y metadata valida en FastAPI/model_artifacts." /> : <div className="model-grid">{models.data.map((model) => <article className="model-card" key={model.id}><div><StatusBadge value={model.status} /><h2>{model.modelName}</h2><code>{model.modelKey}</code></div><dl><div><dt>Algoritmo</dt><dd>{model.algorithm}</dd></div><div><dt>Version</dt><dd>{model.version}</dd></div><div><dt>Threshold</dt><dd>{Number(model.threshold).toFixed(2)}</dd></div><div><dt>Actualizado</dt><dd>{formatDate(model.updatedAt)}</dd></div></dl><div className="feature-tags">{model.featureOrder.map((feature) => <span key={feature}>{feature}</span>)}</div></article>)}</div>}</Panel>
  </>;
}
