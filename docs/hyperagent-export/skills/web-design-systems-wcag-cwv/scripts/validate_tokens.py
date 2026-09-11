#!/usr/bin/env python3
"""Validate a JSON design tokens file against the W3C Design Tokens Format Module.
Checks: required properties ($value/$type), valid token types, valid dimension/font weight
values, reference syntax, and composite token structure (typography).
Outputs JSON with validation results."""
import json
import re
import sys
import os

VALID_TYPES = {
    "color", "dimension", "fontFamily", "fontWeight",
    "duration", "number", "cubicBezier", "strokeStyle",
    "border", "shadow", "gradient", "typography"
}

FONT_WEIGHT_ALIASES = {
    "thin", "hairline", "extra-light", "ultra-light",
    "light", "normal", "regular", "book",
    "medium", "semi-bold", "demi-bold",
    "bold", "extra-bold", "ultra-bold",
    "black", "heavy", "extra-black", "ultra-black",
}

REF_PATTERN = re.compile(r'^#\S+/\$value(/.*)?$')

errors = []
warnings = []
stats = {"total_tokens": 0, "by_type": {}}


def resolve_ref(ref_str, root):
    """Attempt to resolve a $ref string to a value in the root token tree."""
    if not ref_str.startswith('#/'):
        return None
    parts = ref_str.lstrip('#/').split('/')
    current = root
    for part in parts:
        if part == '$value':
            continue
        if isinstance(current, dict) and part in current:
            current = current[part]
        else:
            return None
    if isinstance(current, dict) and '$value' in current:
        return current['$value']
    return current


def validate_dimension_value(value, path):
    if isinstance(value, dict):
        if 'value' not in value or 'unit' not in value:
            errors.append(f"{path}: dimension token missing 'value' or 'unit'")
            return
        if not isinstance(value['value'], (int, float)):
            errors.append(f"{path}: dimension 'value' must be numeric, got {type(value['value']).__name__}")
        if value['unit'] not in ('px', 'rem'):
            warnings.append(f"{path}: dimension unit '{value['unit']}' not 'px' or 'rem'")
    else:
        warnings.append(f"{path}: dimension value should be object with 'value' and 'unit'")


def validate_font_weight(value, path):
    if isinstance(value, (int, float)):
        if not (1 <= value <= 1000):
            errors.append(f"{path}: font weight {value} out of range [1, 1000]")
    elif isinstance(value, str):
        if value.lower() not in FONT_WEIGHT_ALIASES:
            errors.append(f"{path}: unknown font weight alias '{value}'")
    else:
        errors.append(f"{path}: font weight must be number or string, got {type(value).__name__}")


def validate_typography(value, path):
    if not isinstance(value, dict):
        errors.append(f"{path}: typography token value must be an object")
        return
    required = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight']
    for prop in required:
        if prop not in value:
            warnings.append(f"{path}: typography missing recommended property '{prop}'")


def validate_cubic_bezier(value, path):
    if not isinstance(value, list) or len(value) != 4:
        errors.append(f"{path}: cubicBezier must be array of 4 numbers")
        return
    for i, v in enumerate(value):
        if not isinstance(v, (int, float)):
            errors.append(f"{path}: cubicBezier[{i}] must be numeric")
    if all(isinstance(v, (int, float)) for v in value):
        if not (0 <= value[0] <= 1 and 0 <= value[2] <= 1):
            errors.append(f"{path}: cubicBezier x coordinates must be in [0, 1]")


def validate_token(key, token, parent_type, root, path):
    """Validate a single token node."""
    if not isinstance(token, dict):
        return

    if key.startswith('$') and key in ('$description', '$type', '$extends', '$deprecated', '$extensions', '$schema'):
        return

    stats['total_tokens'] += 1
    token_path = f"{path}/{key}"

    # Determine type: explicit, inherited, or unknown
    token_type = token.get('$type', parent_type)

    if '$value' not in token:
        # Could be a group — recurse
        for child_key, child in token.items():
            if not child_key.startswith('$'):
                validate_token(child_key, child, token_type, root, token_path)
        return

    if token_type:
        stats['by_type'][token_type] = stats['by_type'].get(token_type, 0) + 1

        if token_type not in VALID_TYPES:
            errors.append(f"{token_path}: invalid $type '{token_type}'. Valid types: {', '.join(sorted(VALID_TYPES))}")

        value = token['$value']

        # Check if value is a reference
        if isinstance(value, str) and value.startswith('#/'):
            resolved = resolve_ref(value, root)
            if resolved is None:
                warnings.append(f"{token_path}: unresolved reference '{value}'")
            return
        if isinstance(value, dict):
            for k, v in value.items():
                if isinstance(v, dict) and '$ref' in v:
                    resolved = resolve_ref(v['$ref'], root)
                    if resolved is None:
                        warnings.append(f"{token_path}: unresolved reference '{v['$ref']}' in '{k}'")

        # Type-specific validation
        if token_type == "dimension":
            validate_dimension_value(value, token_path)
        elif token_type == "fontWeight":
            validate_font_weight(value, token_path)
        elif token_type == "typography":
            validate_typography(value, token_path)
        elif token_type == "cubicBezier":
            validate_cubic_bezier(value, token_path)
        elif token_type == "duration":
            if isinstance(value, dict):
                if value.get('unit') not in ('ms', 's'):
                    warnings.append(f"{token_path}: duration unit '{value.get('unit')}' not 'ms' or 's'")
            else:
                warnings.append(f"{token_path}: duration value should be object with 'value' and 'unit'")
    else:
        warnings.append(f"{token_path}: no $type found (neither explicit nor inherited)")

    # Recurse into children (composite tokens may have nested tokens)
    for child_key, child in token.items():
        if not child_key.startswith('$') and isinstance(child, dict):
            validate_token(child_key, child, token_type, root, token_path)


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: validate_tokens.py <tokens.json>"}))
        sys.exit(1)

    filepath = sys.argv[1]
    if not os.path.exists(filepath):
        print(json.dumps({"error": f"File not found: {filepath}"}))
        sys.exit(1)

    try:
        with open(filepath, 'r') as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        print(json.dumps({"error": f"Invalid JSON: {e}"}))
        sys.exit(1)

    # Validate root structure
    root_type = data.get('$type')
    for key, value in data.items():
        if not key.startswith('$') and isinstance(value, dict):
            validate_token(key, value, root_type, data, "")

    result = {
        "file": filepath,
        "valid": len(errors) == 0,
        "errors": errors,
        "warnings": warnings,
        "stats": stats,
    }
    print(json.dumps(result, indent=2))
    sys.exit(0 if len(errors) == 0 else 1)


if __name__ == "__main__":
    main()