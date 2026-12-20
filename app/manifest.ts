import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "مرسم كُن", short_name: "مرسم كُن", description: "نظام الوكالة واستوديو الإعلان المبني على النتائج",
    start_url: "/#today", display: "standalone", background_color: "#08090a", theme_color: "#08090a", dir: "rtl", lang: "ar",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" }],
  };
}
