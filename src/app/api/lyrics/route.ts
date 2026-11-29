export function GET() {
  return Response.json(
    { error: "The lyrics service is not configured yet." },
    { status: 501 },
  );
}