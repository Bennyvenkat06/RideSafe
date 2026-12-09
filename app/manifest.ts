import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "RideSafe · Roadside assistance",
    short_name: "RideSafe",
    description: "Academic two-wheeler roadside assistance demo",
    start_url: "/",
    scope: "/",
    display: "standalone",
    theme_color: "#0B1728",
    background_color: "#F5F7FA",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
