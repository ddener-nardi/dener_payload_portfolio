export async function register() {
  if (
    process.env.NEXT_RUNTIME !== "nodejs" ||
    process.env.PORTFOLIO_DOCKER_RUNTIME !== "1"
  )
    return;
  const { getPayload } = await import("payload");
  const { default: config } = await import("./payload.config");
  // Await initialization so schema migrations finish before the HTTP server
  // is ready. The build stage never sets PORTFOLIO_DOCKER_RUNTIME.
  const payload = await getPayload({ config });
  if (process.env.PORTFOLIO_SEED_ON_START === "1") {
    const existing = await payload.find({
      collection: "pages",
      depth: 0,
      limit: 1,
      draft: true,
      overrideAccess: true,
    });
    if (existing.totalDocs === 0) {
      const { seedPortfolio } = await import("./lib/seed-portfolio");
      await seedPortfolio(payload);
    }
  }
}
