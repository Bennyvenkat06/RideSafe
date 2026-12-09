import type { Metadata, Viewport } from "next";
import { LanguageProvider } from "../components/language";
import { Shell } from "../components/ui";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "RideSafe · Rider desk", template: "%s · RideSafe" },
  description:
    "Academic two-wheeler roadside assistance prototype for KGRCET, Moinabad and Aziz Nagar.",
};
export const viewport: Viewport = { themeColor: "#0B1728" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <Shell>{children}</Shell>
        </LanguageProvider>
      </body>
    </html>
  );
}
