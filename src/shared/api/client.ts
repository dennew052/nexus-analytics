export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  params?: Record<string, string | number | undefined | null>
  body?: unknown
}

function buildUrl(path: string, params?: Record<string, string | number | undefined | null>): string {
  const basePath =
    path.startsWith('/') &&
    typeof window !== 'undefined' &&
    window.location?.origin &&
    window.location.origin !== 'null'
      ? `${window.location.origin}${path}`
      : path

  if (!params) return basePath
  const search = new URLSearchParams()
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== null && val !== '') {
      search.set(key, String(val))
    }
  }
  const qs = search.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, body, headers, signal, ...rest } = options
  const url = buildUrl(path, params)

  const response = await fetch(url, {
    ...rest,
    ...(import.meta.env.MODE === 'test' ? {} : { signal }),
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`
    try {
      const errData = (await response.json()) as { message?: string }
      if (errData.message) message = errData.message
    } catch {
      // ignore json parse error
    }
    throw new ApiError(message, response.status)
  }

  return (await response.json()) as T
}
