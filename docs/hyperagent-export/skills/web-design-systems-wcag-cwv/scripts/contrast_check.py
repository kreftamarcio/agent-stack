#!/usr/bin/env python3
"""Calculate WCAG contrast ratio between two colors and check compliance levels.
Supports hex (#RGB, #RRGGBB) and rgb()/rgba() CSS color formats.
Outputs JSON with ratio and pass/fail status for WCAG 2.2 criteria."""
import json
import re
import sys

def parse_color(color_str):
    """Parse a CSS color string into (r, g, b) tuple with values 0-255."""
    color_str = color_str.strip()

    # Hex format: #RGB or #RRGGBB
    hex_match = re.match(r'^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$', color_str)
    if hex_match:
        hex_val = hex_match.group(1)
        if len(hex_val) == 3:
            hex_val = ''.join(c * 2 for c in hex_val)
        r = int(hex_val[0:2], 16)
        g = int(hex_val[2:4], 16)
        b = int(hex_val[4:6], 16)
        return (r, g, b)

    # rgb() / rgba() format
    rgb_match = re.match(
        r'^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,/\s]+[\d.]+)?\s*\)$',
        color_str
    )
    if rgb_match:
        return (int(rgb_match.group(1)), int(rgb_match.group(2)), int(rgb_match.group(3)))

    raise ValueError(f"Unsupported color format: '{color_str}'. Use #RGB, #RRGGBB, or rgb(r, g, b).")

def relative_luminance(r, g, b):
    """Calculate relative luminance per WCAG 2.x formula."""
    def channel(c):
        cs = c / 255.0
        return cs / 12.92 if cs <= 0.03928 else ((cs + 0.055) / 1.055) ** 2.4
    R, G, B = channel(r), channel(g), channel(b)
    return 0.2126 * R + 0.7152 * G + 0.0722 * B

def contrast_ratio(fg, bg):
    """Calculate contrast ratio between two (r, g, b) tuples. Returns ratio as float."""
    l1 = relative_luminance(*fg)
    l2 = relative_luminance(*bg)
    lighter = max(l1, l2)
    darker = min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)

def check_compliance(ratio):
    """Check ratio against WCAG 2.2 criteria."""
    return {
        "1.4.3_contrast_minimum_aa": {
            "normal_text_4_5_1": ratio >= 4.5,
            "large_text_3_1": ratio >= 3.0,
        },
        "1.4.6_contrast_enhanced_aaa": {
            "normal_text_7_1": ratio >= 7.0,
            "large_text_4_5_1": ratio >= 4.5,
        },
        "1.4.11_non_text_contrast_aa": {
            "ui_components_3_1": ratio >= 3.0,
        },
        "2.4.13_focus_appearance_aaa": {
            "focus_change_3_1": ratio >= 3.0,
        },
    }

def main():
    if len(sys.argv) < 3:
        print(json.dumps({
            "error": "Usage: contrast_check.py <foreground> <background>",
            "example": "contrast_check.py '#1a73e8' '#ffffff'"
        }))
        sys.exit(1)

    fg_str = sys.argv[1]
    bg_str = sys.argv[2]

    try:
        fg = parse_color(fg_str)
        bg = parse_color(bg_str)
    except ValueError as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

    ratio = contrast_ratio(fg, bg)
    compliance = check_compliance(ratio)

    result = {
        "foreground": fg_str,
        "background": bg_str,
        "contrast_ratio": round(ratio, 2),
        "compliance": compliance,
        "summary": {
            "aa_normal_text": ratio >= 4.5,
            "aa_large_text": ratio >= 3.0,
            "aaa_normal_text": ratio >= 7.0,
            "aaa_large_text": ratio >= 4.5,
            "aa_non_text": ratio >= 3.0,
        }
    }
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()