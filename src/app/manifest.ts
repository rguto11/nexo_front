import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NEXO",
    short_name: "NEXO",
    description: "Converse com os seus dados: análises, gráficos e explicações em português.",
    lang: "pt-BR",
    start_url: "/app",
    display: "standalone",
    background_color: "#f7f9fb",
    theme_color: "#0058be",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
