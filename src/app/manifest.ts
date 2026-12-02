import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TİD Öğren",
    short_name: "TİD Öğren",
    description: "Türk İşaret Dili'ni kısa derslerle öğren.",
    lang: "tr",
    start_url: "/",
    display: "standalone",
    background_color: "#fff4ef",
    theme_color: "#ff6b4a",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
