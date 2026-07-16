"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../lib/api";

export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(path));
  const load = useCallback(async () => {
    if (!path) return;
    setLoading(true);
    setError(null);
    try { setData(await apiRequest<T>(path)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Error inesperado."); }
    finally { setLoading(false); }
  }, [path]);
  useEffect(() => { void load(); }, [load]);
  return { data, error, loading, reload: load };
}
