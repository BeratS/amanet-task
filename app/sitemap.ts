import type { MetadataRoute } from "next";
import { getServiceSlugs } from "@/lib/service-markdown";
import { getSiteOrigin } from "@/lib/site-origin";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await getSiteOrigin();
  const paths = ["/", "/help", ...getServiceSlugs().map((slug) => `/services/${slug}`)];

  return paths.map((path) => ({ url: `${origin}${path}` }));
}
