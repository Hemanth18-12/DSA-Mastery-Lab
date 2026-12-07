export class APIError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-DSA-Request': '1' },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new APIError(
      0,
      'Could not reach the server. Keep this tab open and retry saving your work.',
    );
  }
  let data: any;
  try {
    data = await response.json();
  } catch {
    throw new APIError(
      response.status,
      'The API is unavailable. Use npm run dev locally, or configure the Vercel API routes.',
    );
  }
  if (!response.ok) {
    if (response.status === 401) window.dispatchEvent(new Event('dsa-session-expired'));
    throw new APIError(response.status, data.error ?? 'The request could not be completed.');
  }
  return data;
}
