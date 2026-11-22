"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="error-page">
      <p>Não foi possível carregar o portfólio.</p>
      <button onClick={reset}>Tentar novamente</button>
    </main>
  );
}
