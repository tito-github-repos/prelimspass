import type { MetadataRoute } from "next";

const SITE_URL = "https://www.prelimspass.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/pricing",
    "/mentorship",
    "/upsc-insights",
    "/contacts",
    "/privacy-policy",
    "/terms-of-service",
  ];
  return routes.map((route) => ({ url: `${SITE_URL}${route}` }));
}