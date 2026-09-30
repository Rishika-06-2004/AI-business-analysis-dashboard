export const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured");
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
  file_type: "pdf" | "csv" | "xlsx" | "xls";
  status: "uploaded";
  size_bytes: number;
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

export async function uploadChatFile(file: File): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append("file", file);

    return apiFetch<FileUploadResponse>("/files/upload", {
        method: "POST",
        body: formData,
    });
}

export async function askFileQuestion(
    fileId: string,
    question: string
): Promise<ChatResponse> {
    return apiFetch<ChatResponse>("/chat", {
        method: "POST",
        body: JSON.stringify({ file_id: fileId, question }),
    });
}