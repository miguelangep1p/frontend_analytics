"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, StatusBadge, formatDate } from "../../../components/ui";
import { useApi } from "../../../hooks/use-api";
import { apiRequest, Model } from "../../../lib/api";
import { Button } from "../../../components/ui/button";

export default function ModelsPage() {
  const model = useApi<Model | null>("/models/active");
  const [reloading, setReloading] = useState(false);

  const reload = async () => {
    setReloading(true);
    try {
      await apiRequest("/models/reload", { method: "POST" });
      await model.reload();
    } finally {
      setReloading(false);
    }
  };

  return <>
    <PageHeader eyebrow="Inferencia" title="Modelo activo" actions={<Button variant="secondary" disabled={reloading} onClick={reload}><RefreshCw size={16} /> Recargar</Button>} />
    <Panel>
      {model.loading ? <LoadingState /> : model.error ? <ErrorState message={model.error} retry={model.reload} /> : !model.data ? <EmptyState title="No hay modelo cargado" description="Coloca un artefacto real y metadata valida en FastAPI/model_artifacts." /> : <article className="model-card"><div><StatusBadge value={model.data.status} /><h2>{model.data.modelName}</h2><code>{model.data.modelKey}</code></div><dl><div><dt>Algoritmo</dt><dd>{model.data.algorithm}</dd></div><div><dt>Version</dt><dd>{model.data.version}</dd></div><div><dt>Threshold</dt><dd>{Number(model.data.threshold).toFixed(2)}</dd></div><div><dt>Actualizado</dt><dd>{formatDate(model.data.updatedAt)}</dd></div></dl><div className="feature-tags">{model.data.featureOrder.map((feature) => <span key={feature}>{feature}</span>)}</div></article>}
    </Panel>
  </>;
}
