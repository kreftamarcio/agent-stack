#!/bin/bash
# validate-skills.sh — Validates YAML frontmatter and structure of all SKILL.md files
# Requirements per skill:
#   - YAML frontmatter block (--- ... ---) with non-empty name: and description:
#   - name must equal the containing folder name
#   - file must be >= 20 lines
set -euo pipefail

SKILLS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/skills"

if [ ! -d "$SKILLS_DIR" ]; then
  echo "ERROR: skills directory not found at $SKILLS_DIR" >&2
  exit 1
fi

FAIL=0
PASS=0
TOTAL=0

for skill_dir in "$SKILLS_DIR"/*/; do
  folder_name="$(basename "$skill_dir")"
  skill_file="${skill_dir}SKILL.md"
  TOTAL=$((TOTAL + 1))

  if [ ! -f "$skill_file" ]; then
    echo "FAIL [$folder_name]: SKILL.md not found"
    FAIL=$((FAIL + 1))
    continue
  fi

  # Count lines
  line_count=$(wc -l < "$skill_file")
  if [ "$line_count" -lt 20 ]; then
    echo "FAIL [$folder_name]: file has $line_count lines (minimum 20)"
    FAIL=$((FAIL + 1))
    continue
  fi

  # Check frontmatter block exists: file must start with ---
  first_line=$(head -1 "$skill_file")
  if [ "$first_line" != "---" ]; then
    echo "FAIL [$folder_name]: no YAML frontmatter (file does not start with ---)"
    FAIL=$((FAIL + 1))
    continue
  fi

  # Extract name: value from frontmatter (between first --- and second ---)
  fm_name=$(awk '/^---$/{if(++n==2)exit} n==1 && /^name:/{gsub(/^name:[[:space:]]*/,""); print; exit}' "$skill_file")
  fm_desc=$(awk '/^---$/{if(++n==2)exit} n==1 && /^description:/{gsub(/^description:[[:space:]]*/,""); print; exit}' "$skill_file")

  if [ -z "$fm_name" ]; then
    echo "FAIL [$folder_name]: missing or empty name: in frontmatter"
    FAIL=$((FAIL + 1))
    continue
  fi

  if [ "$fm_name" != "$folder_name" ]; then
    echo "FAIL [$folder_name]: name: '$fm_name' does not match folder name '$folder_name'"
    FAIL=$((FAIL + 1))
    continue
  fi

  if [ -z "$fm_desc" ]; then
    echo "FAIL [$folder_name]: missing or empty description: in frontmatter"
    FAIL=$((FAIL + 1))
    continue
  fi

  echo "PASS [$folder_name]: name='$fm_name', lines=$line_count"
  PASS=$((PASS + 1))
done

echo ""
echo "Results: $PASS/$TOTAL passed, $FAIL failed"
if [ "$FAIL" -gt 0 ]; then
  exit 1
fi
exit 0
