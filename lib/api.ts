const API_URL = (process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3001").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message: string, public readonly status: number, public readonly code: string) {
    super(message);
  }
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...init,
    headers: init?.body instanceof FormData ? init.headers : { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({})) as { message?: string; code?: string };
    throw new ApiError(payload.message ?? "No fue posible completar la solicitud.", response.status, payload.code ?? `HTTP_${response.status}`);
  }
  return response.json() as Promise<T>;
}

export interface Pagination<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface Customer {
  id: string;
  externalUserId: string;
  firstEventAt: string | null;
  lastEventAt: string | null;
  totalEvents: string;
}

export interface Model {
  id: string;
  modelKey: string;
  modelName: string;
  algorithm: string;
  version: string;
  threshold: string;
  featureOrder: string[];
  status: "AVAILABLE" | "UNAVAILABLE" | "DISABLED";
  updatedAt: string;
}

export interface ImportJob {
  id: string;
  filename: string;
  status: string;
  totalRows: string;
  validRows: string;
  invalidRows: string;
  duplicateRows: string;
  progressPercentage: string;
  errorMessage: string | null;
  createdAt: string;
}

export interface Prediction {
  id: string;
  cutoffDate: string;
  probability: string;
  predictedClass: number;
  threshold: string;
  inputFeatures: Record<string, number | boolean>;
  createdAt: string;
  customer?: Customer;
  modelVersion?: Model;
  featureSnapshot?: Record<string, unknown>;
}
