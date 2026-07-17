import { clearAuthSession, readAuthSession } from "./auth-storage";

const API_URL = (process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3001").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message: string, public readonly status: number, public readonly code: string) {
    super(message);
  }
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const session = readAuthSession();
  const headers = new Headers(init?.headers);
  if (!(init?.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (session?.accessToken && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${session.accessToken}`);
  const response = await fetch(`${API_URL}/api${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
  if (!response.ok) {
    if (response.status === 401) clearAuthSession();
    const payload = await response.json().catch(() => ({})) as { message?: string; code?: string };
    throw new ApiError(payload.message ?? "No fue posible completar la solicitud.", response.status, payload.code ?? `HTTP_${response.status}`);
  }
  return response.json() as Promise<T>;
}

export interface AuthLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  username: string;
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

export interface ActiveModelSummary {
  modelName: string;
  version: string;
  algorithm: string;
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

export interface PredictionFilters {
  customerId: string;
  predictedClass: "" | "0" | "1";
  cutoffFrom: string;
  cutoffTo: string;
}
