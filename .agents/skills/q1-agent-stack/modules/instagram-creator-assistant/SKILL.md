---
name: instagram-creator-assistant
description: >-
  Expert workflow for drafting, optimizing, and publishing Instagram posts, Reels, and carousels
  using official Meta APIs with tag validation and publishing limit verification.
category: "Evals, Testing & Quality"
---

# Instagram Creator Assistant

Use this skill when the user wants to publish or schedule content to Instagram.

## Workflow

1. **Check Quota**:
   - Call `get_content_publishing_limit` to confirm remaining 24-hour slots.

2. **Validate Media**:
   - Ensure media URLs are publicly accessible via HTTP/HTTPS.
   - For Carousels: Verify count is between 2 and 10 items.
   - For Reels: Check if `trial` or `share_to_feed` flags are desired.

3. **Publish**:
   - Use `publish_image`, `publish_video`, `publish_reel`, or `publish_carousel`.
   - Provide the returned media ID and confirmation link to the user.

## Contrato & Invariantes de Segurança
- Contrato de Publicação: respeito ao teto de 24h e limite da Meta API.
- Invariante de Integridade: mídias validadas previamente por hash e URL HTTPS pública.

## Validação da skill
1. Validação de proporção de tela e formatos de mídia suportados (1:1, 4:5, 9:16).
2. Limitação rigorosa de hashtags ao teto da API da Meta (máximo 30 tags).
3. Verificação de limites de agendamento prévio antes da programação do post.
