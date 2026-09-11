import re

p = '/home/marcio/.gemini/antigravity-ide/scratch/q1-agent-stack/.agents/skills/q1-agent-stack/SKILL.md'

replacements = {
    'behavioral-evals-b8d69e8c11bd': ('n8n-deterministic-workflow-guard', 'n8n-deterministic-workflow-guard', 'automation'),
    'docs-audit-and-refresh-917da348264c': ('formal-verification-state-guard', 'formal-verification-state-guard', 'security'),
    'google-agents-cli-eval-207e857c9339': ('self-healing-ci-remediation', 'self-healing-ci-remediation', 'automation'),
    'google-agents-cli-eval-9b45a2f2b98f': ('subagent-driven-development', 'subagent-driven-development', 'agents'),
    'loop-ccd6b7eaba38': ('playwright-interactive', 'playwright-interactive', 'quality'),
    'stitch-loop-d64075bf04b4': ('prompt-engineering', 'prompt-engineering', 'agents')
}

with open(p, 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
replaced_count = 0
for line in lines:
    replaced = False
    for old_id, (new_id, new_name, new_domain) in replacements.items():
        if f'| `{old_id}` |' in line:
            new_lines.append(f'| `{new_id}` | {new_name} | `{new_domain}` | `validated` |\n')
            replaced = True
            replaced_count += 1
            break
    if not replaced:
        new_lines.append(line)

with open(p, 'w', encoding='utf-8') as f:
    f.writelines(new_lines)

print(f'Successfully replaced {replaced_count} rows in Master SKILL.md!')
