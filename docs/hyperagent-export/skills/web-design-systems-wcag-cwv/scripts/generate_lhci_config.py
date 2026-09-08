#!/usr/bin/env python3
"""Generate a lighthouserc.js configuration with WCAG-aligned Lighthouse CI assertions
and Core Web Vitals performance budgets. Accepts an optional JSON config file for custom
thresholds; uses defaults aligned with Google's Core Web Vitals thresholds otherwise.
Outputs the lighthouserc.js file content and a summary to stdout as JSON."""
import json
import sys
import os

DEFAULT_THRESHOLDS = {
    "lcp_max_ms": 2500,
    "cls_max": 0.1,
    "tbt_max_ms": 200,
    "fcp_max_ms": 1800,
    "speed_index_max_ms": 3400,
    "performance_min_score": 0.9,
    "accessibility_min_score": 0.95,
    "best_practices_min_score": 0.9,
    "seo_min_score": 0.9,
}

DEFAULT_RESOURCE_BUDGETS = {
    "script_max_bytes": 300000,
    "stylesheet_max_bytes": 50000,
    "image_max_bytes": 500000,
    "font_max_bytes": 100000,
    "total_max_bytes": 1500000,
    "third_party_max_count": 5,
}

DEFAULTS = {**DEFAULT_THRESHOLDS, **DEFAULT_RESOURCE_BUDGETS}


def generate_lighthouserc(config):
    """Generate lighthouserc.js content from a config dict."""
    t = config

    rc_content = f"""module.exports = {{
  ci: {{
    collect: {{
      url: {json.dumps(config.get('urls', ['http://localhost:3000']))},
      numberOfRuns: {config.get('number_of_runs', 3)},
      settings: {{
        preset: {json.dumps(config.get('preset', 'desktop'))},
      }},
    }},
    assert: {{
      preset: 'lighthouse:recommended',
      assertions: {{
        // Core Web Vitals (error = fail CI)
        'largest-contentful-paint': ['error', {{ maxNumericValue: {t['lcp_max_ms']} }}],
        'cumulative-layout-shift': ['error', {{ maxNumericValue: {t['cls_max']} }}],
        'total-blocking-time': ['error', {{ maxNumericValue: {t['tbt_max_ms']} }}],

        // Supporting metrics
        'first-contentful-paint': ['warn', {{ maxNumericValue: {t['fcp_max_ms']} }}],
        'speed-index': ['warn', {{ maxNumericValue: {t['speed_index_max_ms']} }}],

        // Category scores
        'categories:performance': ['error', {{ minScore: {t['performance_min_score']} }}],
        'categories:accessibility': ['error', {{ minScore: {t['accessibility_min_score']} }}],
        'categories:best-practices': ['error', {{ minScore: {t['best_practices_min_score']} }}],
        'categories:seo': ['warn', {{ minScore: {t['seo_min_score']} }}],

        // Resource budgets (bytes)
        'resource-summary:script:size': ['error', {{ maxNumericValue: {t['script_max_bytes']} }}],
        'resource-summary:stylesheet:size': ['error', {{ maxNumericValue: {t['stylesheet_max_bytes']} }}],
        'resource-summary:image:size': ['warn', {{ maxNumericValue: {t['image_max_bytes']} }}],
        'resource-summary:font:size': ['warn', {{ maxNumericValue: {t['font_max_bytes']} }}],
        'resource-summary:total:size': ['error', {{ maxNumericValue: {t['total_max_bytes']} }}],
        'resource-summary:third-party:count': ['warn', {{ maxNumericValue: {t['third_party_max_count']} }}],
      }},
    }},
    upload: {{
      target: 'filesystem',
      outputDir: './lhci-reports',
    }},
  }},
}};"""
    return rc_content


def main():
    config = dict(DEFAULTS)

    # If a config file is provided, merge it
    if len(sys.argv) >= 2:
        filepath = sys.argv[1]
        if os.path.exists(filepath):
            try:
                with open(filepath, 'r') as f:
                    user_config = json.load(f)
                config.update(user_config)
            except json.JSONDecodeError as e:
                print(json.dumps({"error": f"Invalid JSON in config file: {e}"}))
                sys.exit(1)
        else:
            # If file doesn't exist, treat first arg as output path only
            pass

    # Check for output path argument
    output_path = None
    for arg in sys.argv[1:]:
        if arg.endswith('.js') and os.path.isdir(os.path.dirname(os.path.abspath(arg)) if os.path.dirname(arg) else '.'):
            output_path = arg

    rc_content = generate_lighthouserc(config)

    if output_path:
        with open(output_path, 'w') as f:
            f.write(rc_content)

    result = {
        "thresholds": config,
        "output_path": output_path,
        "config_content": rc_content,
        "summary": {
            "cwv_gates": {
                "LCP": f"<= {config['lcp_max_ms']}ms (error)",
                "CLS": f"<= {config['cls_max']} (error)",
                "TBT": f"<= {config['tbt_max_ms']}ms (error, proxy for INP)",
            },
            "category_gates": {
                "performance": f">= {config['performance_min_score']} (error)",
                "accessibility": f">= {config['accessibility_min_score']} (error)",
                "best-practices": f">= {config['best_practices_min_score']} (error)",
                "seo": f">= {config['seo_min_score']} (warn)",
            },
            "resource_budgets": {
                "script": f"<= {config['script_max_bytes']} bytes (error)",
                "stylesheet": f"<= {config['stylesheet_max_bytes']} bytes (error)",
                "image": f"<= {config['image_max_bytes']} bytes (warn)",
                "font": f"<= {config['font_max_bytes']} bytes (warn)",
                "total": f"<= {config['total_max_bytes']} bytes (error)",
            },
        }
    }
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()