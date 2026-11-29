import { getSiteOrigin } from "@/lib/site-origin";
import { renderLlmsText } from "./llms";

export async function GET() {
  return new Response(renderLlmsText(await getSiteOrigin()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
