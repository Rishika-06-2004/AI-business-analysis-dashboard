export const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured");
}

export const MAX_UPLOAD_MB = Number(
  process.env.NEXT_PUBLIC_MAX_UPLOAD_MB ?? "49"
);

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

    let response: Response;
    try {
        response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
        });
    } catch {
        throw new ApiError(
            `Could not reach the API at ${API_URL}. Check that the backend is deployed and allows this site.`,
            0
        );
    }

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

export interface UploadTargetResponse {
    file_id: string;
    filename: string;
    file_type: FileUploadResponse["file_type"];
    upload_url: string;
}

const STORAGE_RETRY_DELAYS_MS = [1500, 4000];
const RETRYABLE_STORAGE_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

const MIME_BY_EXTENSION: Record<string, string> = {
    pdf: "application/pdf",
    csv: "text/csv",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    xls: "application/vnd.ms-excel",
    txt: "text/plain",
    md: "text/markdown",
};

async function putFileToStorage(uploadUrl: string, file: File): Promise<void> {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    const contentType =
        MIME_BY_EXTENSION[extension] || file.type || "application/octet-stream";

    // Some mobile file pickers report an empty or generic MIME type, which
    // Storage rejects. Wrap the file with the type inferred from its name.
    const payload =
        file.type === contentType
            ? file
            : new File([file], file.name, { type: contentType });

    let lastStatus: number | null = null;

    for (let attempt = 0; attempt <= STORAGE_RETRY_DELAYS_MS.length; attempt++) {
        const storageForm = new FormData();
        storageForm.append("cacheControl", "3600");
        storageForm.append("file", payload, file.name);

        try {
            const response = await fetch(uploadUrl, {
                method: "PUT",
                body: storageForm,
            });

            if (response.ok) return;

            lastStatus = response.status;

            // A signed URL only accepts one upload, so a rejected request
            // other than a transient one will not succeed on retry.
            if (!RETRYABLE_STORAGE_STATUSES.has(response.status)) break;
        } catch {
            lastStatus = null;
        }

        const delay = STORAGE_RETRY_DELAYS_MS[attempt];
        if (delay === undefined) break;
        await new Promise((resolve) => setTimeout(resolve, delay));
    }

    throw new ApiError(
        lastStatus
            ? `The file could not be uploaded to storage (HTTP ${lastStatus}).`
            : "The file could not be uploaded to storage. Check your connection and try again.",
        lastStatus ?? 0
    );
}

export async function uploadFileForAnalysis(
    file: File,
    organizationId: string | null
): Promise<FileUploadResponse> {
    // Guard the obvious case before spending time on a large upload.
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
        throw new ApiError(
            `"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(1)} MB. The maximum upload size is ${MAX_UPLOAD_MB} MB.`,
            413
        );
    }

    // 1. Ask the backend for a signed Storage upload URL. The file itself
    // goes straight to Supabase, bypassing serverless body-size limits.
    const target = await apiFetch<UploadTargetResponse>("/files/upload-url", {
        method: "POST",
        body: JSON.stringify({ filename: file.name }),
    });

    // 2. Upload the bytes to Storage, retrying transient failures.
    await putFileToStorage(target.upload_url, file);

    // 3. Let the backend verify the stored object and record its metadata.
    return apiFetch<FileUploadResponse>("/files/upload-complete", {
        method: "POST",
        body: JSON.stringify({
            file_id: target.file_id,
            filename: target.filename,
            ...(organizationId ? { organization_id: organizationId } : {}),
        }),
    });
}

export async function uploadChatFile(
    file: File,
    _userId: string,
    organizationId: string | null
): Promise<FileUploadResponse> {
    return uploadFileForAnalysis(file, organizationId);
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