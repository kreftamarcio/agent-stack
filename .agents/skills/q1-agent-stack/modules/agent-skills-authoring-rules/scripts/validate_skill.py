#!/usr/bin/env python3
"""Validate a SKILL.md file against the Agent Skills specification.

Checks YAML frontmatter fields (name, description, and optional fields)
for compliance with the SKILL.md specification, plus body length and
path conventions.

Usage:
    python validate_skill.py path/to/SKILL.md
    python validate_skill.py path/to/skill-dir/    # auto-finds SKILL.md

Output: JSON to stdout with validation results.
"""

import json
import os
import re
import sys

# --- Spec constants ---
NAME_MAX_LEN = 64
DESCRIPTION_MAX_LEN = 1024
COMPATIBILITY_MAX_LEN = 500
BODY_MAX_LINES = 500
RESERVED_WORDS = ["anthropic", "claude"]

# --- YAML frontmatter parsing (minimal, no external deps) ---

FRONTMATTER_RE = re.compile(r'^---\s*\n(.*?)\n---\s*\n?(.*)', re.DOTALL)


def parse_frontmatter(text):
    """Parse YAML frontmatter from markdown text. Returns (dict, body_str)."""
    match = FRONTMATTER_RE.match(text)
    if not match:
        return None, text

    yaml_text = match.group(1)
    body = match.group(2)

    # Minimal YAML parser for flat key-value and simple nested maps
    frontmatter = {}
    current_key = None
    current_map = None

    for line in yaml_text.split('\n'):
        stripped = line.strip()
        if not stripped or stripped.startswith('#'):
            continue

        # Check for nested map entry (indented under a key:)
        if current_map is not None and line.startswith('  ') and ':' in stripped:
            k, _, v = stripped.partition(':')
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and v:
                current_map[k] = v
            continue

        # End nested map if line is not indented
        current_map = None
        current_key = None

        if ':' in stripped:
            key, _, value = stripped.partition(':')
            key = key.strip()
            value = value.strip()

            # Check if this starts a nested map (value is empty, expect indented children)
            if not value:
                current_key = key
                current_map = {}
                frontmatter[key] = current_map
            else:
                # Strip quotes from value
                value = value.strip('"').strip("'")
                frontmatter[key] = value

    return frontmatter, body


# --- Validation checks ---

def check_xml_tags(value):
    """Check if value contains XML/HTML tags."""
    return bool(re.search(r'<[a-zA-Z/][^>]*>', value))


def check_reserved_words(value):
    """Check if value contains reserved words."""
    lower = value.lower()
    return [w for w in RESERVED_WORDS if w in lower]


def validate_name(name, parent_dir_name=None):
    """Validate the name field. Returns list of error strings."""
    errors = []

    if name is None:
        errors.append("name field is required but missing")
        return errors

    if not isinstance(name, str):
        errors.append("name field must be a string")
        return errors

    # Length check
    if len(name) < 1:
        errors.append("name must be at least 1 character")
    if len(name) > NAME_MAX_LEN:
        errors.append(f"name exceeds max length of {NAME_MAX_LEN} characters (got {len(name)})")

    # Character check: only lowercase letters, numbers, hyphens
    if not re.match(r'^[a-z0-9-]+$', name):
        bad_chars = set(re.findall(r'[^a-z0-9-]', name))
        errors.append(f"name contains invalid characters: {', '.join(sorted(bad_chars))}. Only lowercase letters, numbers, and hyphens allowed")

    # No leading/trailing hyphen
    if name.startswith('-'):
        errors.append("name must not start with a hyphen")
    if name.endswith('-'):
        errors.append("name must not end with a hyphen")

    # No consecutive hyphens
    if '--' in name:
        errors.append("name must not contain consecutive hyphens")

    # No XML tags
    if check_xml_tags(name):
        errors.append("name must not contain XML tags")

    # No reserved words
    reserved_found = check_reserved_words(name)
    if reserved_found:
        errors.append(f"name must not contain reserved words: {', '.join(reserved_found)}")

    # Must match parent directory
    if parent_dir_name is not None and name != parent_dir_name:
        errors.append(f"name '{name}' does not match parent directory name '{parent_dir_name}'")

    return errors


def validate_description(description):
    """Validate the description field. Returns list of error strings and warnings."""
    errors = []
    warnings = []

    if description is None:
        errors.append("description field is required but missing")
        return errors, warnings

    if not isinstance(description, str):
        errors.append("description field must be a string")
        return errors, warnings

    desc = description.strip()

    # Non-empty
    if len(desc) < 1:
        errors.append("description must be non-empty")
    if len(desc) > DESCRIPTION_MAX_LEN:
        errors.append(f"description exceeds max length of {DESCRIPTION_MAX_LEN} characters (got {len(desc)})")

    # No XML tags
    if check_xml_tags(desc):
        errors.append("description must not contain XML tags")

    # Third person check (heuristic)
    lower = desc.lower()
    first_person_patterns = ["i can", "i will", "i help", "i provide", "i generate", "i create", "my skill", "i handle"]
    second_person_patterns = ["you can", "you will", "you use", "your ", "you need"]
    for pattern in first_person_patterns:
        if pattern in lower:
            warnings.append(f"description may contain first-person language ('{pattern}'). Use third person (e.g., 'Processes...' not 'I can process...')")
            break
    for pattern in second_person_patterns:
        if pattern in lower:
            warnings.append(f"description may contain second-person language ('{pattern}'). Use third person (e.g., 'Processes...' not 'You can use...')")
            break

    # "When to use" heuristic: look for trigger keywords
    trigger_keywords = ["use when", "trigger", "when the user", "when working", "when analyzing", "when creating", "when processing", "use this", "activate"]
    has_trigger = any(kw in lower for kw in trigger_keywords)
    if not has_trigger:
        warnings.append("description may not include 'when to use' guidance. Consider adding 'Use when...' to help with skill discovery")

    return errors, warnings


def validate_compatibility(value):
    """Validate the optional compatibility field."""
    errors = []
    if value is None:
        return errors
    if not isinstance(value, str):
        errors.append("compatibility field must be a string")
        return errors
    if len(value) > COMPATIBILITY_MAX_LEN:
        errors.append(f"compatibility exceeds max length of {COMPATIBILITY_MAX_LEN} characters (got {len(value)})")
    return errors


def validate_body(body):
    """Validate the markdown body. Returns errors and warnings."""
    errors = []
    warnings = []

    body_stripped = body.strip()
    if len(body_stripped) < 1:
        errors.append("SKILL.md body is empty — must contain instructions")
        return errors, warnings

    # Line count
    line_count = len(body.split('\n'))
    if line_count > BODY_MAX_LINES:
        warnings.append(f"body is {line_count} lines, exceeds recommended max of {BODY_MAX_LINES}. Consider splitting into reference files")

    # Windows-style paths
    win_paths = re.findall(r'[a-zA-Z0-9_-]+\\[a-zA-Z0-9_-]+', body)
    if win_paths:
        warnings.append(f"body may contain Windows-style backslash paths: {win_paths[:3]}. Use forward slashes instead")

    # Deeply nested references (heuristic: file references that are 2+ levels deep)
    # Look for patterns like reference/subdir/file.md
    deep_refs = re.findall(r'\]\(([a-zA-Z0-9_/-]+/[a-zA-Z0-9_/-]+/[a-zA-Z0-9_/-]+\.[a-z]+)\)', body)
    if deep_refs:
        warnings.append(f"body may contain deeply nested file references (>1 level deep): {deep_refs[:3]}. Keep references one level deep from SKILL.md")

    return errors, warnings


def validate_optional_fields(frontmatter):
    """Validate optional frontmatter fields."""
    errors = []
    warnings = []

    # compatibility
    compat = frontmatter.get('compatibility')
    errors.extend(validate_compatibility(compat))

    # metadata must be a dict if present
    metadata = frontmatter.get('metadata')
    if metadata is not None and not isinstance(metadata, dict):
        errors.append("metadata field must be a map of string keys to string values")

    # allowed-tools must be a string if present
    allowed_tools = frontmatter.get('allowed-tools')
    if allowed_tools is not None and not isinstance(allowed_tools, str):
        errors.append("allowed-tools field must be a space-separated string")

    # Warn about unknown fields
    known_fields = {'name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'}
    unknown = set(frontmatter.keys()) - known_fields
    if unknown:
        warnings.append(f"unknown frontmatter fields: {', '.join(sorted(unknown))}")

    return errors, warnings


def validate_skill(skill_path):
    """Main validation function. Returns dict with results."""
    result = {
        "valid": True,
        "errors": [],
        "warnings": [],
        "file": skill_path,
        "checks": {}
    }

    # Resolve path: if directory, look for SKILL.md inside
    parent_dir_name = None
    if os.path.isdir(skill_path):
        parent_dir_name = os.path.basename(os.path.normpath(skill_path))
        skill_path = os.path.join(skill_path, "SKILL.md")
        result["file"] = skill_path

    if not os.path.isfile(skill_path):
        result["errors"].append(f"file not found: {skill_path}")
        result["valid"] = False
        return result

    # If we didn't get parent dir from directory, try from the file's parent
    if parent_dir_name is None:
        parent_dir_name = os.path.basename(os.path.dirname(os.path.abspath(skill_path)))

    with open(skill_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Parse frontmatter
    frontmatter, body = parse_frontmatter(content)

    if frontmatter is None:
        result["errors"].append("no YAML frontmatter found. SKILL.md must start with '---' followed by frontmatter and closing '---'")
        result["valid"] = False
        return result

    # Validate required fields
    name_errors = validate_name(frontmatter.get('name'), parent_dir_name)
    result["checks"]["name"] = {"errors": name_errors}
    result["errors"].extend(name_errors)

    desc_errors, desc_warnings = validate_description(frontmatter.get('description'))
    result["checks"]["description"] = {"errors": desc_errors, "warnings": desc_warnings}
    result["errors"].extend(desc_errors)
    result["warnings"].extend(desc_warnings)

    # Validate optional fields
    opt_errors, opt_warnings = validate_optional_fields(frontmatter)
    result["checks"]["optional_fields"] = {"errors": opt_errors, "warnings": opt_warnings}
    result["errors"].extend(opt_errors)
    result["warnings"].extend(opt_warnings)

    # Validate body
    body_errors, body_warnings = validate_body(body)
    result["checks"]["body"] = {"errors": body_errors, "warnings": body_warnings}
    result["errors"].extend(body_errors)
    result["warnings"].extend(body_warnings)

    # Overall validity
    result["valid"] = len(result["errors"]) == 0

    return result


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: python validate_skill.py path/to/SKILL.md or path/to/skill-dir/"}))
        sys.exit(1)

    skill_path = sys.argv[1]
    result = validate_skill(skill_path)
    print(json.dumps(result, indent=2))

    sys.exit(0 if result["valid"] else 1)


if __name__ == "__main__":
    main()