import type { Metadata } from "next";
import { homeTitle, homeDescription, siteURL } from "@/lib/seo";
import "lenis/dist/lenis.css";
import "./styles.css";
import "./editorial-hero.css";
import "./projects.css";
import "./about.css";
import "./closing.css";
export const metadata: Metadata = {
  metadataBase: new URL(siteURL),
  title: homeTitle,
  description: homeDescription,
  applicationName: "Dener Nardi",
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" }],
    apple: "/apple-touch-icon.png",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <a href="#main-content" className="skip-link">
          Ir para o conteúdo
        </a>
        {children}
        <noscript>
          <style>{".site-loader{display:none!important}"}</style>
        </noscript>
      </body>
    </html>
  );
}
