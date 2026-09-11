---
name: instagram-moderation-sentinel
description: >-
  Automated moderation runbook to monitor, filter, and bulk-hide spam, offensive comments,
  or harassment on Instagram posts in real-time.
category: "Documents & Office"
---

# Instagram Moderation Sentinel

Use this skill when the user asks to clean up comments, moderate toxic feedback, or protect an Instagram post.

## Workflow

1. **Identify Target Media**:
   - Call `get_media_posts` or inspect the given `media_id`.

2. **Run Moderation Scan**:
   - Call `bulk_hide_comments` passing the target `media_id` and list of keywords/phrases to filter.

3. **Report Audit**:
   - Provide a clean summary table of scanned comments and hidden items without displaying toxic language verbatim to the user.

## Contrato & Invariantes de Segurança
- Contrato de Moderação: ocultação idempotente sem deleção permanente de evidências.
- Invariante de Segurança: termos tóxicos nunca são expostos em logs limpos ou respostas ao usuário.

## Validação da skill
1. Filtro de toxicidade identifica comentários maliciosos e spam com tolerância zero.
2. Ação de ocultação em lote é idempotente contra chamadas duplicadas da API.
3. Trilha de auditoria imutável registra data, usuário, comentário e motivo da moderação.
