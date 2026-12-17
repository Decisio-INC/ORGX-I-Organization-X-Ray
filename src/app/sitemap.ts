import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://orgx.example").replace(/\/$/, "");
  const publicRoutes = [
    "",
    "/product",
    "/radar",
    "/media-intelligence",
    "/ai-readiness",
    "/org-designer",
    "/team-simulator",
    "/roi-calculator",
    "/futures-simulator",
    "/how-it-works",
    "/sample-report",
    "/pricing",
    "/about",
    "/insights",
    "/faq",
    "/privacy",
    "/terms",
  ];

  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" || route === "/insights" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route === "/product" || route === "/sample-report" ? 0.9 : 0.7,
  }));
}
