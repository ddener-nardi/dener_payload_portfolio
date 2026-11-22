import type { Metadata } from "next";
import "lenis/dist/lenis.css";
import "./styles.css";
import "./projects.css";
import "./about.css";
import "./closing.css";
export const metadata: Metadata = {
  title: "Dener Nardi — Desenvolvimento web",
  description: "Portfólio de Dener Nardi. Código, forma e intenção.",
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
