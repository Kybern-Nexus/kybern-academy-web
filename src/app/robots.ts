import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const origin = env.NEXT_PUBLIC_SITE_ORIGIN;
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/academy", "/curriculum", "/about"],
      disallow: ["/learn/", "/admin/", "/apply/application"],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
