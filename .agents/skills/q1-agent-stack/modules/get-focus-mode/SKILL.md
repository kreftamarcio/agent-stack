---
name: get-focus-mode
description: Get the current macOS Focus mode
category: "Coding, DevOps & Infra"
---

## Quando Usar (Triggers de Ativação)
Ative esta habilidade quando houver:
- **Necessidade de get the current macos focus mode**
- **Tarefas relacionadas a get focus mode no ecossistema de agentes**
- **Aplicação prática de get focus mode sob arquitetura de ia**

# Get Focus Mode

Returns the name of the currently active macOS Focus mode.

## Usage

```bash
~/clawd/skills/get-focus-mode/get-focus-mode.sh
```

## Output

Prints the Focus mode name to stdout:
- "No Focus" - Focus mode is off
- "Office" - Office focus is active
- "Sleep" - Sleep focus is active  
- "Do Not Disturb" - DND is active

## Requirements

- macOS
- `jq` installed
