# InstaAntigravity — The World-Class Instagram AI Suite for Google Antigravity

Uma suíte completa, ética e profissional para o **Instagram**, desenvolvida especificamente para o ecossistema **Google Antigravity**.

Construída 100% em conformidade com as diretrizes e termos de serviço da **Meta Graph API**, sem qualquer tipo de web scraping, código clonado ou violação de direitos autorais.

---

## 🌟 O que torna este projeto nativo para o Antigravity?

Diferente de repositórios MCP genéricos que apenas expõem endpoints sem contexto, o **InstaAntigravity** vem empacotado como um **Plugin Nativo do Antigravity** contendo:

1. **MCP Server v2.0 (TypeScript / NodeNext)**: Mais de 20 ferramentas tipadas com validação estrita via Zod.
2. **Telemetria e Rate Limit Ativo (`get_rate_limit_status`)**: Monitora os cabeçalhos de CPU e cota da Meta em tempo real.
3. **Safety Gatekeeper Hook (`hooks.json`)**: Interceptador `PreToolUse` para barrar execuções perigosas quando a cota estiver acima de 80%.
4. **Skills Especializadas (`SKILL.md`) com Formatação XML**:
   - `instagram-creator-assistant`: Roteiros para publicação de Fotos, Vídeos, Reels e Carrosséis.
   - `instagram-moderation-sentinel`: Moderação ativa com filtragem em lote (`bulk_hide_comments`).
   - `instagram-analytics-advisor`: Diagnóstico de métricas, concorrência e hashtags.
   - `instagram-messaging-handler`: Automação de Direct Messages com auditoria da **Janela de 24h** e **Escalonamento Humano**.
5. **Regras de Compliance (`rules/instagram_rules.md`)**: Enforce automático de limites de caracteres, cotas de 24h e diretrizes de privacidade.

---

## 🛠️ Catálogo de Ferramentas (MCP Tools)

| Domínio | Ferramenta | Descrição |
| :--- | :--- | :--- |
| **Auth & Health** | `validate_access_token` | Valida o token e conectividade da conta. |
| | `refresh_access_token` | Estende o token IGAA por mais 60 dias. |
| | `get_rate_limit_status` | Verifica a porcentagem de cota/CPU consumida na Meta. |
| **Perfil** | `get_profile_info` | Retorna bio, seguidores, mídias e foto de perfil. |
| **Mídia** | `get_media_posts` | Paginação de posts recentes da conta. |
| | `get_media_details` | Detalhes profundos de um post ou carrossel. |
| | `get_media_insights` | Métricas individuais (alcance, salvamentos, etc.). |
| | `get_stories` | Lista stories ativos (24 horas). |
| | `get_mentions` | Mídias em que a conta foi marcada ou mencionada. |
| **Publicação** | `publish_image` | Publica foto com suporte a tags de produto e alt-text. |
| | `publish_video` | Publica vídeo no feed com offset de thumbnail. |
| | `publish_reel` | Publica Reels (com Trial Reel, áudio personalizado e feed). |
| | `publish_carousel` | Publica carrossel misto de 2 a 10 fotos/vídeos. |
| | `get_container_status` | Verifica o processamento assíncrono de contêineres de vídeo/Reels. |
| | `get_content_publishing_limit` | Informa a cota restante na janela de 24 horas. |
| **Comentários** | `get_comments` | Lista comentários e respostas aninhadas. |
| | `post_comment` | Comenta no próprio post. |
| | `reply_to_comment` | Responde a um comentário específico. |
| | `delete_comment` | Exclui comentário de forma permanente. |
| | `hide_comment` | Oculta/exibe comentário individual. |
| | `toggle_media_comments` | Liga ou desliga comentários de uma mídia. |
| | `bulk_hide_comments` | **(Exclusivo)** Oculta em lote comentários com palavras ofensivas. |
| **Insights** | `get_account_insights` | Métricas gerais de alcance, público e engajamento. |
| **Descoberta** | `business_discovery` | Audita contas públicas Business/Creator no Instagram. |
| | `search_hashtag` | Busca o ID oficial de uma hashtag. |
| | `get_hashtag_media` | Busca top media ou mídias recentes por hashtag. |
| | `discover_fb_setup` | Descobre o ID do Instagram vinculado à Página do Facebook. |
| **Mensagens (DMs)** | `get_conversations` | Lista conversas abertas na conta. |
| | `get_conversation_messages` | Lê mensagens de um chat específico. |
| | `send_dm` | Envia resposta direta dentro da janela de 24 horas. |

---

## 🚀 Como Integrar no Antigravity

### Opção 1: Como Plugin de Workspace (Recomendado)
Copie a pasta `.agents/` para a raiz de qualquer projeto onde você deseja que o Antigravity utilize as skills e o servidor.

### Opção 2: Como Servidor MCP Global
Adicione ao seu `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "instaantigravity": {
      "command": "node",
      "args": ["C:/Users/Marcio/.gemini/antigravity-ide/scratch/instagram-mcp-pro/build/index.js"],
      "env": {
        "INSTAGRAM_ACCESS_TOKEN": "SEU_TOKEN_IGAA",
        "INSTAGRAM_FB_ACCESS_TOKEN": "SEU_TOKEN_EAA_OPCIONAL",
        "INSTAGRAM_FB_IG_USER_ID": "SEU_IG_USER_ID_OPCIONAL"
      }
    }
  }
}
```

---

## 🔒 Conformidade Legal e Ética
- **Zero Scraping:** Nenhuma chamada não autorizada ou que viole os termos da Meta.
- **Transparência de Código:** Código 100% original, modular e tipado em TypeScript.
