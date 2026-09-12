export interface ScoringInput {
  stars: number;
  curationAppearances: number;
  lastCommitAt: string; // ISO datetime
  nowIso?: string;
  hasFrontmatter: boolean;
  descriptionLength: number;
  linesCount: number;
  hasTriggers: boolean;
  hasDoD: boolean;
  hasContractSchema: boolean;
  hasEvalOrTests: boolean;
  brainBlockers: string[];
  isNearDuplicate: boolean;
}

export interface ScoreResult {
  total: number;
  breakdown: {
    adoption: number;
    recency: number;
    structuralQuality: number;
    verifiability: number;
    brainCompatibility: number;
    originality: number;
  };
}

export function computeScore(input: ScoringInput): ScoreResult {
  // 1. Adoção real (25 pts)
  // stars: até 15 pts (1000+ stars = 15 pts, proporcional)
  const starScore = Math.min(15, Math.round((Math.max(0, input.stars) / 1000) * 15));
  // curadorias: presença em >= 2 curadorias = 10 pts; 1 = 5 pts
  const curationScore = input.curationAppearances >= 2 ? 10 : input.curationAppearances === 1 ? 5 : 0;
  const adoption = Math.min(25, starScore + curationScore);

  // 2. Vigência (20 pts)
  // commit <= 180 dias -> 20 pts. Linear até 0 em 540 dias.
  const commitDate = new Date(input.lastCommitAt).getTime();
  const refDate = input.nowIso ? new Date(input.nowIso).getTime() : Date.now();
  const diffDays = Math.max(0, (refDate - commitDate) / (1000 * 60 * 60 * 24));

  let recency = 0;
  if (diffDays <= 180) {
    recency = 20;
  } else if (diffDays >= 540) {
    recency = 0;
  } else {
    const fraction = (diffDays - 180) / (540 - 180);
    recency = Math.round(20 * (1 - fraction));
  }

  // 3. Qualidade estrutural (20 pts)
  let structuralQuality = 0;
  if (input.hasFrontmatter) structuralQuality += 5;
  if (input.descriptionLength > 0 && input.descriptionLength <= 1024) structuralQuality += 5;
  if (input.linesCount > 0 && input.linesCount < 500) structuralQuality += 4;
  if (input.hasTriggers) structuralQuality += 2;
  if (input.hasDoD) structuralQuality += 2;
  if (input.hasContractSchema) structuralQuality += 2;
  structuralQuality = Math.min(20, structuralQuality);

  // 4. Verificabilidade (15 pts)
  const verifiability = input.hasEvalOrTests ? 15 : 0;

  // 5. Compatibilidade Brain (10 pts)
  // Base 10; penalidades se depender de fatores externos
  let brainCompatibility = 10;
  for (const b of input.brainBlockers) {
    const lb = b.toLowerCase();
    if (lb.includes('mcp')) brainCompatibility -= 3;
    else if (lb.includes('cli') || lb.includes('shell')) brainCompatibility -= 3;
    else if (lb.includes('servidor') || lb.includes('server')) brainCompatibility -= 2;
    else if (lb.includes('token') || lb.includes('api_key')) brainCompatibility -= 2;
    else brainCompatibility -= 1;
  }
  brainCompatibility = Math.max(0, Math.min(10, brainCompatibility));

  // 6. Originalidade (10 pts)
  const originality = input.isNearDuplicate ? 0 : 10;

  const total = adoption + recency + structuralQuality + verifiability + brainCompatibility + originality;

  return {
    total: Math.max(0, Math.min(100, total)),
    breakdown: {
      adoption,
      recency,
      structuralQuality,
      verifiability,
      brainCompatibility,
      originality,
    },
  };
}
