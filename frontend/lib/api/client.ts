
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiRequestOptions = RequestInit & {
  token?: string | null;
};

type LaravelApiError = {
  message?: string;
  errors?: Record<string, string[]>;
};

export class ApiRequestError extends Error {
  status: number;
  errors?: Record<string, string[]>;
  data?: unknown;
  
  

    constructor(
    message: string,
    status: number,
    errors?: Record<string, string[]>,
    data?: unknown
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.errors = errors;
    this.data = data;
  }
}

function getErrorMessage(result: unknown, status: number): string {
  const data = result as LaravelApiError | null;

  if (data?.message) {
    if (data.errors) {
      const validationMessages = Object.values(data.errors)
        .flat()
        .filter(Boolean);

      if (validationMessages.length > 0) {
        return `${data.message} ${validationMessages.join(" ")}`;
      }
    }

    return data.message;
  }

  return `API request failed (${status}).`;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error(
      "API URL is not configured. Check your .env.local file."
    );
  }

  const { token, headers, ...requestOptions } = options;

  const baseUrl = API_BASE_URL.replace(/\/+$/, "");
  const cleanEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  const url = `${baseUrl}/api/v1${cleanEndpoint}`;

  const requestHeaders = new Headers(headers);

  requestHeaders.set("Accept", "application/json");

  if (
    requestOptions.body &&
    !(requestOptions.body instanceof FormData) &&
    !requestHeaders.has("Content-Type")
  ) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(url, {
      ...requestOptions,
      headers: requestHeaders,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Unable to connect to the server. Please check your connection or try again later."
    );
  }

  const contentType = response.headers.get("content-type") ?? "";

  let result: unknown = null;

  if (response.status !== 204) {
    const responseText = await response.text();

    if (responseText) {
      if (contentType.includes("application/json")) {
        try {
          result = JSON.parse(responseText);
        } catch {
          throw new Error("The server returned an invalid JSON response.");
        }
      } else {
        result = responseText;
      }
    }
  }

  if (!response.ok) {
    const data = result as LaravelApiError | null;

    throw new ApiRequestError(
      getErrorMessage(result, response.status),
      response.status,
      data?.errors,
      result
    );
  }

  return result as T;
}
