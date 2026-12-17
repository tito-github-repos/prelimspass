import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin-pages/", "/student-pages", "/api/"],
      },
    ],
    sitemap: "https://www.prelimspass.com/sitemap.xml",
  };
}