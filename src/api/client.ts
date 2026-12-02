import type {
  ApiErrorEnvelope,
  ApiSuccessEnvelope,
  AuthTokensPayload,
  ReplyStreamEvent,
} from './types'

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? '/api' : 'http://localhost:3000')
).replace(/\/$/, '')

const ACCESS_TOKEN_KEY = 'trace_access_token'
const REFRESH_TOKEN_KEY = 'trace_refresh_token'

export class TraceApiError extends Error {
  statusCode: number
  constructor(message: string, statusCode = 500) {
    super(message)
    this.name = 'TraceApiError'
    this.statusCode = statusCode
  }
}

export function getStoredTokens(): {
  accessToken: string | null
  refreshToken: string | null
} {
  return {
    accessToken: localStorage.getItem(ACCESS_TOKEN_KEY),
    refreshToken: localStorage.getItem(REFRESH_TOKEN_KEY),
  }
}

export function setStoredTokens(
  accessToken: string | null,
  refreshToken?: string | null
): void {
  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  } else {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
  }

  if (refreshToken !== undefined) {
    if (refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    } else {
      localStorage.removeItem(REFRESH_TOKEN_KEY)
    }
  }
}

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise
  const { refreshToken } = getStoredTokens()
  if (!refreshToken) return null

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })

      if (!res.ok) {
        setStoredTokens(null, null)
        return null
      }

      const json = (await res.json()) as ApiSuccessEnvelope<AuthTokensPayload>
      const nextAccess = json?.data?.accessToken ?? null
      const nextRefresh = json?.data?.refreshToken ?? refreshToken

      if (nextAccess) {
        setStoredTokens(nextAccess, nextRefresh)
      } else {
        setStoredTokens(null, null)
      }
      return nextAccess
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  auth?: boolean
  retryOn401?: boolean
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { auth = true, retryOn401 = true, body, headers, ...rest } = options
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`

  const reqHeaders = new Headers(headers)
  if (body !== undefined && !reqHeaders.has('Content-Type')) {
    reqHeaders.set('Content-Type', 'application/json')
  }

  if (auth) {
    const { accessToken } = getStoredTokens()
    if (accessToken) {
      reqHeaders.set('Authorization', `Bearer ${accessToken}`)
    }
  }

  let response: Response
  try {
    response = await fetch(url, {
      ...rest,
      headers: reqHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new TraceApiError(
      `Cannot connect to Trace API at ${API_BASE_URL}. Make sure the backend server is running.`,
      0
    )
  }

  if (response.status === 401 && auth && retryOn401) {
    const renewed = await refreshAccessToken()
    if (renewed) {
      return apiRequest<T>(path, { ...options, retryOn401: false })
    }
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  let parsed: ApiSuccessEnvelope<T> | ApiErrorEnvelope | undefined
  try {
    parsed = text ? JSON.parse(text) : undefined
  } catch {
    parsed = undefined
  }

  if (!response.ok) {
    const msg =
      parsed && 'message' in parsed && parsed.message
        ? parsed.message
        : `HTTP ${response.status}`
    throw new TraceApiError(msg, response.status)
  }

  if (parsed && 'success' in parsed && parsed.success === true) {
    return parsed.data
  }

  return parsed as unknown as T
}

export async function streamReplySSE(
  path: string,
  payload: { content: string; provider?: string },
  onEvent: (event: ReplyStreamEvent) => void,
  signal?: AbortSignal
): Promise<void> {
  const url = `${API_BASE_URL}${path}`

  const doFetch = async () => {
    const { accessToken } = getStoredTokens()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`
    }

    return fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal,
    })
  }

  let response = await doFetch()
  if (response.status === 401) {
    const renewed = await refreshAccessToken()
    if (renewed) {
      response = await doFetch()
    }
  }

  if (!response.ok) {
    const errText = await response.text()
    let message = `HTTP ${response.status}`
    try {
      const json = JSON.parse(errText) as Partial<ApiErrorEnvelope>
      if (json.message) message = json.message
    } catch {
      // ignore
    }
    throw new TraceApiError(message, response.status)
  }

  if (!response.body) {
    throw new TraceApiError('Empty SSE response stream', 502)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  let eventName = ''
  let dataLines: string[] = []

  const processLine = (line: string) => {
    if (line === '') {
      if (dataLines.length) {
        try {
          const data = JSON.parse(dataLines.join('\n')) as Record<string, unknown>
          const type = typeof data.type === 'string' ? data.type : eventName
          if (type && type !== 'message') {
            onEvent({ ...data, type } as ReplyStreamEvent)
          }
        } catch {
          // Ignore malformed events without discarding the rest of the stream.
        }
      }
      eventName = ''
      dataLines = []
    } else if (line.startsWith('event:')) {
      eventName = line.slice(6).trim()
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).replace(/^ /, ''))
    }
  }

  while (true) {
    const { value, done } = await reader.read()
    buffer += decoder.decode(value, { stream: !done })
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''
    for (const line of lines) processLine(line)
    if (done) {
      if (buffer) processLine(buffer)
      processLine('')
      break
    }
  }
}
