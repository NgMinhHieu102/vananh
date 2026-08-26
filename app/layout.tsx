import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";

export const metadata: Metadata = {
  title: { default: "Nhắc yêu thương ❤️", template: "%s · Nhắc yêu thương" },
  description: "Những lời nhắc nhỏ, mỗi ngày.",
  applicationName: "Nhắc yêu thương ❤️",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Love" },
  formatDetection: { telephone: false },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/apple-icon.png" }
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fffaf5" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body><div className="app-shell">{children}</div><BottomNav /></body></html>;
}
