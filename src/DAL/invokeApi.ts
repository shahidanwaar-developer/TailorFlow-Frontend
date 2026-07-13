// const apiBaseURL = "http://localhost:8888/";
const apiBaseURL = "https://tailor-backend.netlify.app/";

export interface InvokeApiParams {
  baseURL?: string;
  path?: string;
  method?: string;
  headers?: any;
  postData?: any;
}

export interface ApiErrorResponse {
  status: number;
  message: string;
  [key: string]: any;
}

export async function invokeApi<T = any>({
  baseURL = apiBaseURL,
  path = "",
  method = "GET",
  headers = {},
  postData = {},
}: InvokeApiParams): Promise<T | ApiErrorResponse> {
  const url = baseURL + path;
  const isFormData = postData instanceof FormData;

  const fetchOptions: RequestInit & { headers: Record<string, string> } = {
    method,
    headers: { ...headers },
  };

  if (!isFormData) {
    fetchOptions.headers["Content-Type"] = "application/json";
  }

  // Add body for POST, PUT, DELETE
  if (["POST", "PUT", "DELETE", "PATCH"].includes(method.toUpperCase())) {
    fetchOptions.body = isFormData ? postData : JSON.stringify(postData);
  }
  console.log("<===REQUEST-OBJECT===>", { url, ...fetchOptions });

  try {
    const response = await fetch(url, fetchOptions);

    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.includes("application/json");
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      console.log("<===Api-Error===>", {
        path,
        status: response.status,
        message: data,
      });

      // Handle unauthorized
      if (response.status === 403 || response.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }

      return {
        status: response.status,
        message: (data as any)?.message || "An error occurred",
      };
    }
    console.log("<===Api-Success-Result===>", path, data);
    return data as T;
  } catch (error) {
    console.log("<===Api-Error===>", { path, error });
    return {
      status: 500,
      message: "Network error",
    };
  }
}
