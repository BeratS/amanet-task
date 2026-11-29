import { headers } from "next/headers";

export async function getSiteOrigin() {
  const configuredUrl = process.env.SITE_URL;
  if (configuredUrl) return new URL(configuredUrl).origin;

  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") === "https" ? "https" : "http";
  return new URL(`${protocol}://${host}`).origin;
}
