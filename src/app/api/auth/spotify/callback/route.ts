const CALLBACK_PARAMS = ["code", "state", "error", "error_description"] as const;

export function GET(request: Request): Response {
  const incomingUrl = new URL(request.url);
  const searchParams = new URLSearchParams();

  for (const key of CALLBACK_PARAMS) {
    const value = incomingUrl.searchParams.get(key);
    if (value) searchParams.set(key, value);
  }

  const query = searchParams.toString();
  return new Response(null, {
    status: 307,
    headers: { Location: query ? `/?${query}` : "/" },
  });
}
