/** The dashboard's line to Laravel. Same origin, so the session cookie travels by itself. */

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** Validation messages by field, such as "title.en". */
    readonly errors: Record<string, string[]> = {},
    readonly body: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

/** Fired after anything is saved, so the publish button knows to look again. */
export const SAVED = "admin:saved";

/** Also has the website replace the copy of the wedding it keeps for guests. */
function saved(path: string) {
  dispatchEvent(new Event(SAVED));
  if (path !== "/login" && path !== "/logout") void fetch("/admin/refresh", { method: "POST", keepalive: true }).catch(() => {});
}

const csrf = (): Record<string, string> => {
  const token = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1];
  return token ? { "X-XSRF-TOKEN": decodeURIComponent(token) } : {};
};

function failure(status: number, body: Record<string, unknown>): ApiError {
  if (status === 401 && location.pathname !== "/admin/login") location.assign("/admin/login");
  const friendly: Record<number, string> = {
    0: "The server could not be reached. Please check your connection.",
    401: "Please sign in again.",
    403: "Your account is not allowed to do this.",
    404: "This no longer exists. It may have been deleted.",
    413: "This file is too large.",
    419: "Your session has expired. Please reload the page.",
    429: "Too many attempts. Please wait a minute and try again.",
  };
  const message = friendly[status] ?? (status >= 500 && status !== 502 ? "Something went wrong on the server. Please try again." : (body.message as string));
  return new ApiError(status, message || "Something went wrong. Please try again.", body.errors as Record<string, string[]>, body);
}

const parse = (text: string): Record<string, unknown> => {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
};

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/admin${path}`, {
      method,
      headers: { Accept: "application/json", ...csrf(), ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw failure(0, {});
  }
  const json = parse(await response.text());
  if (!response.ok) throw failure(response.status, json);
  if (method !== "GET") saved(path);
  return json as T;
}

/** XMLHttpRequest, because fetch cannot report upload progress. */
function upload<T>(path: string, fields: Record<string, string | Blob>, onProgress?: (fraction: number) => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    for (const [name, value] of Object.entries(fields)) form.append(name, value);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/admin${path}`);
    for (const [name, value] of Object.entries({ Accept: "application/json", ...csrf() })) xhr.setRequestHeader(name, value);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
    xhr.onerror = () => reject(failure(0, {}));
    xhr.onload = () => {
      const json = parse(xhr.responseText);
      if (xhr.status >= 400) return reject(failure(xhr.status, json));
      saved(path);
      resolve(json as T);
    };
    xhr.send(form);
  });
}

export const admin = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body: unknown = {}) => request<T>("POST", path, body),
  put: <T>(path: string, body: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body: unknown) => request<T>("PATCH", path, body),
  delete: <T = void>(path: string) => request<T>("DELETE", path),
  upload,
};

export const messageOf = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Please try again.");
