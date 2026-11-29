const CALLBACK_PARAMETERS = [
  "code",
  "state",
  "error",
  "error_description",
] as const;

export async function GET(request: Request): Promise<Response> {
  const callbackUrl = new URL(request.url);
  const destination = new URL("/", callbackUrl);

  for (const parameter of CALLBACK_PARAMETERS) {
    const value = callbackUrl.searchParams.get(parameter);
    if (value) destination.searchParams.set(parameter, value);
  }

  return Response.redirect(destination, 302);
}
