import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nhắc yêu thương ❤️", short_name: "Yêu thương", description: "Những lời nhắc nhỏ, mỗi ngày.",
    start_url: "/", display: "standalone", orientation: "portrait", background_color: "#fffaf5", theme_color: "#fffaf5",
    icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }]
  };
}
