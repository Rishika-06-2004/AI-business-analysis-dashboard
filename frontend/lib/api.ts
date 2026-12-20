export const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured");
}

export const ACCESS_TOKEN_KEY = "insightflow_access_token";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) localStorage.setItem(ACCESS_TOKEN_KEY, token);
    else localStorage.removeItem(ACCESS_TOKEN_KEY);
  } catch {
    // Ignore storage errors; the app still works for this session.
  }
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

export interface FileUploadResponse {
  file_id: string;
  filename: string;
  file_type: "pdf" | "csv" | "xlsx" | "xls" | "txt" | "md";
  status: "uploaded";
  size_bytes: number;
  file_token?: string;
}

export interface ChatResponse {
  file_id: string;
  answer: string;
}

export async function apiFetch<T = unknown>(
    endpoint: string,
    options: RequestInit = {}
) : Promise<T> {
    const headers = new Headers(options.headers);
    const isFormData =
      typeof FormData !== "undefined" && options.body instanceof FormData;

    if (!isFormData && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const accessToken = getAccessToken();
    if (accessToken && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        let message = "The request could not be completed.";
        try {
            const body = await response.json();
            if (typeof body.detail === "string") {
                message = body.detail;
            }
        } catch {
            // Keep the friendly fallback for responses without JSON details.
        }
        throw new ApiError(message, response.status);
    }

    return response.json() as Promise<T>;
}

export async function uploadChatFile(
    file: File,
    userId: string,
    organizationId: string | null
): Promise<FileUploadResponse> {
    const formData = new FormData();

    formData.append("file", file);
    formData.append("user_id", userId);

    if (organizationId) {
        formData.append("organization_id", organizationId);
    }

    return apiFetch<FileUploadResponse>("/files/upload", {
        method: "POST",
        body: formData,
    });
}

export async function askFileQuestion(
    fileId: string,
    question: string,
    fileToken?: string | null
): Promise<ChatResponse> {
    return apiFetch<ChatResponse>("/chat", {
        method: "POST",
        headers: fileToken ? { "X-File-Token": fileToken } : undefined,
        body: JSON.stringify({ file_id: fileId, question }),
    });
}

export interface ProfileUpdateResponse {
    message: string;
    user_id: string;
    first_name: string;
    last_name: string;
    gender: string;
    country: string;
    email: string;
}

export async function updateProfile(data: {
    first_name?: string;
    last_name?: string;
    gender?: string;
    country?: string;
}): Promise<ProfileUpdateResponse> {
    return apiFetch<ProfileUpdateResponse>("/auth/profile", {
        method: "PUT",
        body: JSON.stringify(data),
    });
}


export interface DashboardAnalysisChart {
    id: string;
    title: string;
    subtitle?: string;
    type: "bar" | "donut" | "line" | "histogram";
    data: Array<{ label: string; value: number }>;
    value_label?: string;
}

export interface DashboardAnalysis {
    dataset_type: string;
    domain?: string;
    title: string;
    subtitle: string;
    filename?: string;
    kpis: Array<{ label: string; value: string; hint?: string }>;
    charts: DashboardAnalysisChart[];
    table: {
        title: string;
        columns: string[];
        rows: Array<Record<string, unknown>>;
    };
    insights: string[];
}

export interface DashboardApiResponse {
    success: boolean;
    dashboard: {
        file_id: string;
        filename: string;
        summary: {
            total_rows: number;
            total_columns: number;
            total_sheets: number;
        };
        kpis: Record<string, unknown>;
            sales_overview: Array<{
            label: string;
            value: number;
        }>;
        sales_by_region: Array<{
            region: string;
            amount: number;
        }>;
        sales_by_channel?: Array<{
            channel: string;
            amount: number;
            pct: number;
        }>;
        top_products: Array<{
            id: string;
            name: string;
            code: string;
            product_line: string;
            sales: number;
            quantity: number;
        }>;
        all_products: Array<{
            id: string;
            name: string;
            code: string;
            product_line: string;
            sales: number;
            quantity: number;
        }>;
        recent_orders: Array<{
            id: string;
            customer: string;
            date: string;
            amount: number;
            status: string;
        }>;
        all_orders: Array<{
            id: string;
            customer: string;
            date: string;
            amount: number;
            status: string;
        }>;
        columns: Array<Record<string, unknown>>;
        numeric_summaries: Record<string, unknown>;
        categorical_summaries: Record<string, unknown>;
        preview: Array<Record<string, unknown>>;
        insights: string[];
        analysis?: DashboardAnalysis;
    };
}

export async function getDashboardData(
    fileId: string,
    fileToken?: string | null
): Promise<DashboardApiResponse> {
    return apiFetch<DashboardApiResponse>(
        `/dashboard/${encodeURIComponent(fileId)}`,
        {
            headers: fileToken ? { "X-File-Token": fileToken } : undefined,
        }
    );
}