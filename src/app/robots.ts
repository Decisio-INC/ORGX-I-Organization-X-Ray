import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/product", "/radar", "/media-intelligence", "/ai-readiness", "/org-designer", "/team-simulator", "/roi-calculator", "/futures-simulator", "/how-it-works", "/sample-report", "/pricing", "/about", "/insights", "/faq", "/privacy", "/terms"],
        disallow: ["/api/", "/admin", "/dashboard", "/onboarding", "/assessments/"],
      },
    ],
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL || "https://orgx.example"}/sitemap.xml`,
  };
}
