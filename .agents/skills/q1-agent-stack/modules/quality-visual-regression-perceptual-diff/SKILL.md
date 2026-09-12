---
name: quality-visual-regression-perceptual-diff
description: "Comparação perceptual de capturas de tela com cálculo de índice SSIM e tolerância a antialiasing."
domain: quality
status: unverified
source_repo: sheenabrantleybfl8f-png/ski@01bf1d9429af47e19301926412b9672b1ba8a751:.agents/skills/q1-agent-stack/modules/quality-visual-regression-perceptual-diff/SKILL.md
license: MIT
---

# Quality Visual Regression Perceptual Diff

Renderiza páginas e componentes de interface comparando o bitmap resultante com uma imagem de referência canônica, destacando alterações visuais não intencionais em nível de pixel.

## 1. Gatilhos de Ativação & Recusa
- **Quando Usar:** Design systems, componentes visuais complexos, relatórios com gráficos e páginas de checkout.
- **Quando Recusar:** Páginas com conteúdo multimídia dinâmico não determinístico ou anúncios externos incorporados.

## 2. Contrato de Entrada e Saída (TypeScript / Zod)
```typescript
import { z } from "zod";

export const QualityVisualRegressionPerceptualDiffInputSchema = z.object({
  baselineImagePath: z.string(),
  currentScreenshotBuffer: z.string(),
  diffThresholdPercent: z.number().min(0).max(10).default(0.5)
}).strict();

export const QualityVisualRegressionPerceptualDiffOutputSchema = z.object({
  diffDetected: z.boolean(),
  mismatchedPixelsPercent: z.number().min(0).max(100),
  diffImageGenerated: z.boolean(),
  structuralSimilarityIndex: z.number().min(0).max(1)
}).strict();

export type TQualityVisualRegressionPerceptualDiffInput = z.infer<typeof QualityVisualRegressionPerceptualDiffInputSchema>;
export type TQualityVisualRegressionPerceptualDiffOutput = z.infer<typeof QualityVisualRegressionPerceptualDiffOutputSchema>;
```

## 3. Procedimento de Execução & Algoritmo
1. Carrega as imagens de referência e atual garantindo dimensões e proporções idênticas.
2. Aplica algoritmo de comparação perceptual ignorando artefatos normais de antialiasing de fontes.
3. Calcula a porcentagem de pixels divergentes e o índice de similaridade estrutural (SSIM).
4. Se a divergência exceder o teto, gera mapa de calor visual com os pixels alterados em cor destacada.

## 4. Guardrails & Invariantes de Segurança
Padronizar o ambiente de renderização (resolução, DPI, fontes) para evitar falsos positivos de layout.
