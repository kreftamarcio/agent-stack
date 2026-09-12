import { z } from "zod";

export const GitShaSchema = z.string().regex(/^[0-9a-f]{40}$/);
export const ContentHashSchema = z.string().regex(/^[0-9a-f]{64}$/);

export const ItemAquisicaoSchema = z
  .object({
    origem: z.string().url(),
    procedencia: z.string(), // owner/repo@sha:path
    licenca: z
      .object({
        spdx: z.string(),
        veredito: z.enum(["COMPATIVEL", "INCOMPATIVEL", "INDETERMINADO"]),
        atribuicaoExigida: z.boolean(),
        textoConferido: z.string(),
      })
      .strict(),
    hash: ContentHashSchema,
    dedup: z.enum([
      "NOVO",
      "DUPLICATA_EXATA",
      "VARIANTE_SUPERIOR",
      "VARIANTE_INFERIOR",
    ]),
    capacidade: z
      .object({
        aprovada: z.boolean(),
        ganho: z.string(),
      })
      .strict(),
    seguranca: z.enum(["LIMPO", "SUSPEITO", "BLOCK"]),
    achados: z.array(z.string()),
    destino: z.string(),
    status: z.literal("unverified"),
    veredito: z.enum(["APROVADO", "DESCARTADO", "QUARENTENA"]),
    motivo: z.string(),
  })
  .strict();

export const LoteAquisicao = z
  .object({
    geradoEm: z.string().datetime({ offset: true }),
    headSha: GitShaSchema,
    baseline: z
      .object({
        arquivos: z.number().int().nonnegative(),
        capacidades: z.number().int().nonnegative(),
        validadas: z.number().int().nonnegative(),
        criterio: z.string(),
        reproduzido: z.boolean(),
      })
      .strict(),
    meta: z
      .object({
        validadasAlvo: z.number().int().nonnegative(),
        atingido: z.boolean(),
      })
      .strict(),
    varridos: z.number().int().nonnegative(),
    itens: z.array(ItemAquisicaoSchema),
    totais: z
      .object({
        arquivosNovos: z.number().int().nonnegative(),
        capacidadesNovas: z.number().int().nonnegative(),
        promovidasValidated: z.number().int().nonnegative(),
      })
      .strict(),
    lacunas: z.array(z.string()),
    veredito: z.enum(["PASS", "PASS_WITH_GAPS", "BLOCK"]),
  })
  .strict();

export type TLoteAquisicao = z.infer<typeof LoteAquisicao>;
export type TItemAquisicao = z.infer<typeof ItemAquisicaoSchema>;
