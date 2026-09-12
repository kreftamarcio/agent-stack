/**
 * 🏢 SKI — ATS World-Class Skill Scraper Runner
 * Executa o scraper ATS enterprise-grade e ingere as skills no registry.
 *
 * Usage: npx tsx scripts/run-ats-scraper.ts
 */

import { ATSWorldClassScraper } from "../src/scraper/ats-world-class-scraper.js";

async function main(): Promise<void> {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🏢 SKI — ATS WORLD-CLASS SKILL SCRAPER");
  console.log("   Enterprise-grade ATS skills from Fortune 500 recruiters");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  const scraper = new ATSWorldClassScraper();

  // Phase 1: Run scraper
  const report = await scraper.run();

  // Phase 2: Ingest into registry
  console.log("📥 Ingerindo skills no registry...\n");

  const { ingestedCount, newRegistrySize } = scraper.ingest(
    report.candidates,
    process.cwd(),
  );

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✅ SCRAPER FINALIZADO COM SUCESSO");
  console.log(`   📊 Skills geradas:   ${report.totalValidCandidates}`);
  console.log(`   📥 Skills ingeridas: ${ingestedCount}`);
  console.log(`   📦 Registry total:   ${newRegistrySize}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  if (report.errors.length > 0) {
    console.log(`⚠️  ${report.errors.length} erro(s) encontrado(s):`);
    report.errors.forEach((e) => console.log(`   - ${e}`));
  }
}

main().catch((err) => {
  console.error("❌ Falha fatal:", err);
  process.exit(1);
});
