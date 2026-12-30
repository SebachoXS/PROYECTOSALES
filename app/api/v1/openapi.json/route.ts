import { openApiDocument } from "@/lib/api/openapi";

export const runtime = "nodejs";

export async function GET() {
  return Response.json(openApiDocument);
}
