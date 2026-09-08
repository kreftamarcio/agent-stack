#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
skillscraper — extreme scraper for Agent Skills (SKILL.md, agentskills.io standard)
across the official repositories of the major AI labs + the global skills.sh registry.

Pipeline per repository:
  1. Repo metadata: GitHub REST (stars, forks, pushed_at, license, archived, topics)   [cached 12h]
     -> fallback ungh.cc proxy -> fallback github.com HTML (star count) when rate-limited
  2. Tarball download from codeload.github.com (one request, no API rate limit)         [cached]
  3. Stream the tarball ONCE, find every SKILL.md (case-insensitive), parse YAML frontmatter
  4. Validate against the agentskills.io spec (name/description rules, dir match)
  5. Measure richness (scripts/, references/, assets/, body size, code blocks)
  6. Classify (domain category + AI-engineer relevance) and score 0-100
  7. Join with skills.sh install counts when a registry export is provided

Usage:
  python3 scrape.py --repos repos.json --out out [--registry skills_sh_leaderboard.json]
                    [--workers 6] [--max-mb 250] [--token $GITHUB_TOKEN]

repos.json entry:
  {"company": "Anthropic", "owner": "anthropics", "repo": "skills", "official": true,
   "tier": "official"|"community"|"registry", "branch": "main" (optional),
   "include_prefixes": [".gemini/skills/"] (optional: only SKILL.md under these paths),
   "notes": "..."}

Outputs (in --out):
  skills.json / skills.csv   every SKILL.md found, one row per skill, with validation + score
  repos.json                 per-repo summary (metadata + skill counts + errors)
  summary.json               global stats for the run
  cache/                     metadata JSON + tarballs (re-runs are fast and API-cheap)
"""
import argparse
import concurrent.futures
import csv
import datetime as dt
import hashlib
import json
import math
import os
import re
import sys
import tarfile
import time
import urllib.error
import urllib.request

try:
    import yaml  # type: ignore
    HAVE_YAML = True
except Exception:  # pragma: no cover
    HAVE_YAML = False

UA = "skillscraper/1.1 (+https://agentskills.io; research crawler)"
API = "https://api.github.com"
CODELOAD = "https://codeload.github.com/{owner}/{repo}/tar.gz/refs/heads/{branch}"
NOW = dt.datetime.now(dt.timezone.utc)
NAME_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
NOISE_DIRS = re.compile(r"^(tests?|__tests__|fixtures?|testdata|test-data|node_modules|\.git|snapshots?|__snapshots__)$", re.I)

# ----------------------------------------------------------------------------- HTTP

def http_get(url, token=None, timeout=60, retries=3, accept=None, to_path=None, max_bytes=None):
    """GET with retries. Returns (status, headers, bytes|None). If to_path is set, streams to disk."""
    headers = {"User-Agent": UA}
    if accept:
        headers["Accept"] = accept
    if token and "api.github.com" in url:
        headers["Authorization"] = "Bearer " + token
    last_err = None
    for attempt in range(retries):
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                if to_path:
                    tmp = to_path + ".part"
                    total = 0
                    with open(tmp, "wb") as f:
                        while True:
                            chunk = resp.read(1024 * 1024)
                            if not chunk:
                                break
                            f.write(chunk)
                            total += len(chunk)
                            if max_bytes and total > max_bytes:
                                f.close()
                                os.remove(tmp)
                                raise RuntimeError("download exceeds %.0f MB cap" % (max_bytes / 1048576.0))
                    os.replace(tmp, to_path)
                    return resp.status, dict(resp.headers), None
                return resp.status, dict(resp.headers), resp.read()
        except urllib.error.HTTPError as e:
            last_err = e
            hdrs = dict(e.headers or {})
            if e.code in (403, 429) and hdrs.get("X-RateLimit-Remaining") == "0":
                return e.code, hdrs, b""  # rate limited: caller degrades to fallbacks
            if e.code in (500, 502, 503, 504, 429):
                time.sleep(2 * (attempt + 1))
                continue
            return e.code, hdrs, b""
        except RuntimeError:
            raise
        except Exception as e:  # URLError, timeout, ConnectionReset...
            last_err = e
            time.sleep(2 * (attempt + 1))
    raise RuntimeError("GET failed for %s: %s" % (url, last_err))


def cached_json(path):
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return None
    return None


def repo_metadata(owner, repo, cache_dir, token=None, max_age_h=12):
    """Repo metadata with on-disk cache. Sources: api.github.com -> ungh.cc -> github.com HTML."""
    path = os.path.join(cache_dir, "meta_%s__%s.json" % (owner, repo))
    data = cached_json(path)
    if data and data.get("_status") == 200 and data.get("_fetched_at"):
        age = (NOW - dt.datetime.fromisoformat(data["_fetched_at"])).total_seconds() / 3600
        if age < max_age_h:
            return data
    slim = {"_status": None, "_fetched_at": NOW.isoformat(), "_source": None}
    # 1) GitHub REST
    try:
        status, hdrs, body = http_get("%s/repos/%s/%s" % (API, owner, repo), token=token,
                                      accept="application/vnd.github+json", retries=1)
        slim["_rate_remaining"] = hdrs.get("X-RateLimit-Remaining")
        if status == 200 and body:
            d = json.loads(body.decode("utf-8"))
            slim.update({
                "_status": 200, "_source": "api.github.com",
                "full_name": d.get("full_name"), "description": d.get("description"),
                "default_branch": d.get("default_branch"), "stars": d.get("stargazers_count"),
                "forks": d.get("forks_count"), "watchers": d.get("subscribers_count"),
                "open_issues": d.get("open_issues_count"), "pushed_at": d.get("pushed_at"),
                "created_at": d.get("created_at"), "archived": d.get("archived"),
                "license": ((d.get("license") or {}).get("spdx_id")), "topics": d.get("topics") or [],
                "html_url": d.get("html_url"), "homepage": d.get("homepage"), "size_kb": d.get("size"),
            })
        elif status == 404:
            slim["_status"] = 404
            with open(path, "w", encoding="utf-8") as f:
                json.dump(slim, f)
            return slim
    except Exception as e:
        slim["_api_error"] = str(e)
    # 2) ungh.cc proxy (no auth, generous limits)
    if slim["_status"] != 200:
        try:
            status, hdrs, body = http_get("https://ungh.cc/repos/%s/%s" % (owner, repo), retries=2, timeout=30)
            if status == 200 and body:
                r = json.loads(body.decode("utf-8")).get("repo") or {}
                if r:
                    slim.update({
                        "_status": 200, "_source": "ungh.cc", "full_name": r.get("repo"),
                        "description": r.get("description"), "default_branch": r.get("defaultBranch"),
                        "stars": r.get("stars"), "forks": r.get("forks"), "watchers": r.get("watchers"),
                        "pushed_at": r.get("pushedAt"), "created_at": r.get("createdAt"), "archived": None,
                        "license": None, "topics": [], "html_url": "https://github.com/%s/%s" % (owner, repo),
                    })
        except Exception as e:
            slim["_ungh_error"] = str(e)
    # 3) github.com HTML (stars only)
    if slim["_status"] != 200:
        try:
            status, hdrs, body = http_get("https://github.com/%s/%s" % (owner, repo), retries=2, timeout=30)
            if status == 200 and body:
                html = body.decode("utf-8", errors="replace")
                m = re.search(r'"stargazerCount":(\d+)', html)
                slim.update({"_status": 200, "_source": "github.com/html", "stars": int(m.group(1)) if m else None,
                             "default_branch": None, "pushed_at": None, "archived": None, "license": None,
                             "topics": [], "html_url": "https://github.com/%s/%s" % (owner, repo)})
        except Exception as e:
            slim["_html_error"] = str(e)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(slim, f, ensure_ascii=False, indent=1)
    return slim


def fetch_tarball(owner, repo, branch, cache_dir, max_mb):
    """Download (or reuse cached) tarball; returns (path, from_cache)."""
    path = os.path.join(cache_dir, "%s__%s__%s.tar.gz" % (owner, repo, branch.replace("/", "_")))
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return path, True
    url = CODELOAD.format(owner=owner, repo=repo, branch=branch)
    status, hdrs, _ = http_get(url, timeout=600, to_path=path, max_bytes=int(max_mb * 1048576))
    if status != 200:
        if os.path.exists(path):
            os.remove(path)
        raise RuntimeError("codeload status %s for %s" % (status, url))
    return path, False

# ----------------------------------------------------------------------------- Frontmatter

def _fallback_yaml(block):
    """Minimal YAML subset parser (key: value, quoted strings, > / | block scalars, simple lists)."""
    out = {}
    lines = block.splitlines()
    i = 0
    while i < len(lines):
        line = lines[i]
        m = re.match(r"^([A-Za-z0-9_\-]+):\s*(.*)$", line)
        if not m:
            i += 1
            continue
        key, val = m.group(1), m.group(2).strip()
        if val in (">", "|", ">-", "|-", ">+", "|+"):
            buf = []
            i += 1
            while i < len(lines) and (lines[i].startswith(" ") or lines[i].strip() == ""):
                buf.append(lines[i].strip())
                i += 1
            joiner = " " if val.startswith(">") else "\n"
            out[key] = joiner.join([b for b in buf if b]).strip()
            continue
        if val == "":
            sub, lst = {}, []
            i += 1
            while i < len(lines) and (lines[i].startswith(" ") or lines[i].strip() == ""):
                s = lines[i].strip()
                if s.startswith("- "):
                    lst.append(s[2:].strip().strip('"').strip("'"))
                else:
                    mm = re.match(r"^([A-Za-z0-9_\-]+):\s*(.*)$", s)
                    if mm:
                        sub[mm.group(1)] = mm.group(2).strip().strip('"').strip("'")
                i += 1
            out[key] = lst if lst else sub
            continue
        if val.startswith("[") and val.endswith("]"):
            out[key] = [x.strip().strip('"').strip("'") for x in val[1:-1].split(",") if x.strip()]
        else:
            out[key] = val.strip('"').strip("'")
        i += 1
    return out


def parse_frontmatter(text):
    """Return (meta:dict|None, body:str, error:str|None)."""
    t = text.lstrip("﻿")
    if not t.startswith("---"):
        return None, t, "no-frontmatter"
    m = re.match(r"^---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|$)(.*)$", t, re.S)
    if not m:
        return None, t, "unterminated-frontmatter"
    block, body = m.group(1), m.group(2)
    meta, err = None, None
    if HAVE_YAML:
        try:
            meta = yaml.safe_load(block)
            if not isinstance(meta, dict):
                meta, err = None, "frontmatter-not-a-mapping"
        except Exception as e:
            meta, err = _fallback_yaml(block), "yaml-error:%s" % type(e).__name__
    else:
        meta = _fallback_yaml(block)
    return meta, body, err

# ----------------------------------------------------------------------------- Classification

CATEGORIES = [
    ("AI Agents & LLM Engineering", r"\b(agent|agentic|llm|prompt|mcp|model context protocol|claude|gpt|codex|gemini|grok|glm|kimi|qwen|openai|anthropic|tool[- ]use|function[- ]calling|multi-agent|orchestrat|sub-?agent|skill[- ]creator|context engineering|system prompt|agent sdk|adk\b|fine-?tun|inference|embedding|rag\b|retrieval|vector|token)"),
    ("Evals, Testing & Quality", r"\b(eval|evaluation|benchmark|test|testing|qa\b|rubric|regression|playwright|e2e|unit test|coverage|red[- ]team|jailbreak|hallucination)"),
    ("Security & Compliance", r"\b(security|secure|vulnerab|threat model|cve|exploit|pentest|owasp|secret|compliance|privacy|sbom|audit)"),
    ("Data, ML & Research", r"\b(dataset|data pipeline|pandas|sql|analytics|notebook|jupyter|machine learning|deep learning|pytorch|tensorflow|jax|training|research paper|arxiv|statistics|visualization|chart|ocr)"),
    ("Coding, DevOps & Infra", r"\b(code review|refactor|debug|git\b|github|ci/?cd|pipeline|docker|kubernetes|k8s|terraform|deploy|vercel|cloudflare|aws|gcp|azure|typescript|python|rust|golang|java\b|api\b|sdk|cli\b|shell|bash|monorepo|lint|build|changelog|pull request|pr\b)"),
    ("Documents & Office", r"\b(pdf|docx|xlsx|pptx|spreadsheet|excel|word document|powerpoint|slides|presentation|report|memo|markdown|latex|form filling|resume)"),
    ("Design, Frontend & Creative", r"\b(design|ui\b|ux\b|frontend|react|next\.?js|css|tailwind|figma|stitch|brand|theme|canvas|artifact|animation|svg|image|video|audio|music|art\b|creative|remotion|shadcn)"),
    ("Product, Growth & Communication", r"\b(marketing|seo|growth|copywriting|sales|customer|product manag|roadmap|launch|comms|communication|slack|email|newsletter|social media|content strategy|weixin|wechat)"),
    ("Education & Domain", r"\b(teacher|k-?12|student|lesson|curriculum|legal|medical|health|finance|accounting|tax|real estate|stock|hr\b)"),
]

AI_CORE = re.compile(r"\b(agent|agentic|llm|prompt|mcp|model context protocol|claude|gpt|codex|gemini|grok|glm|kimi|qwen|openai|anthropic|tool[- ]use|function[- ]calling|multi-agent|orchestrat|sub-?agent|eval|benchmark|fine-?tun|inference|embedding|rag\b|retrieval|vector|token|guardrail|red[- ]team|jailbreak|hallucination|context window|system prompt|agent sdk|adk\b|structured output|reasoning model|hugging ?face|transformers|pytorch|dataset|training)", re.I)
DEV_CORE = re.compile(r"\b(code review|refactor|debug|test|ci/?cd|deploy|docker|kubernetes|api|sdk|cli|typescript|python|git|security|database|sql|monorepo|playwright|browser automation)", re.I)


def classify(text):
    t = (text or "").lower()
    scores = []
    for label, pattern in CATEGORIES:
        n = len(re.findall(pattern, t, re.I))
        if n:
            scores.append((n, label))
    scores.sort(reverse=True)
    primary = scores[0][1] if scores else "General / Uncategorized"
    ai_hits = len(AI_CORE.findall(t))
    dev_hits = len(DEV_CORE.findall(t))
    if ai_hits >= 4:
        rel = "high"
    elif ai_hits >= 1 or dev_hits >= 3:
        rel = "medium"
    else:
        rel = "low"
    return primary, [s[1] for s in scores[:3]], rel, ai_hits

# ----------------------------------------------------------------------------- Scoring

def days_since(iso):
    if not iso:
        return None
    try:
        d = dt.datetime.fromisoformat(iso.replace("Z", "+00:00"))
        return (NOW - d).days
    except Exception:
        return None


def score_skill(row, installs):
    parts = {}
    tier = row["tier"]
    parts["provenance"] = {"official": 30, "registry": 18, "community": 10, "aggregator": 4}.get(tier, 10)  # 30
    stars = row.get("repo_stars") or 0
    parts["popularity"] = round(25 * min(1.0, math.log10(stars + 1) / 5.25), 2)              # 25
    d = row.get("repo_pushed_days_ago")
    if d is None:
        parts["recency"] = 6   # unknown (metadata fallback) — neutral-low
    elif d <= 30:
        parts["recency"] = 15
    elif d <= 90:
        parts["recency"] = 12
    elif d <= 180:
        parts["recency"] = 8
    elif d <= 365:
        parts["recency"] = 4
    else:
        parts["recency"] = 0                                                                  # 15
    v = row["validation"]
    parts["compliance"] = (2 if v["frontmatter_ok"] else 0) + (3 if v["name_ok"] else 0) + \
                          (2 if v["name_matches_dir"] else 0) + (3 if v["description_ok"] else 0)  # 10
    rich = (3 if row["has_scripts"] else 0) + (3 if row["has_references"] else 0) + (1 if row["has_assets"] else 0)
    rich += min(3, round(3 * min(1.0, (row["body_words"] or 0) / 600.0), 2))
    parts["richness"] = round(rich, 2)                                                        # 10
    parts["adoption"] = round(10 * min(1.0, math.log10((installs or 0) + 1) / 6.0), 2)        # 10
    if row.get("repo_archived"):
        parts["penalty_archived"] = -20
    return round(max(0.0, min(100.0, sum(parts.values()))), 2), parts

# ----------------------------------------------------------------------------- Core extraction

LICENSE_HINTS = [("Apache-2.0", r"apache license"), ("MIT", r"\bmit license\b|permission is hereby granted, free of charge"),
                 ("BSD-3-Clause", r"redistribution and use in source and binary forms"), ("GPL-3.0", r"gnu general public license"),
                 ("MPL-2.0", r"mozilla public license"), ("CC-BY-4.0", r"creative commons attribution"), ("Unlicense", r"unlicense")]


def guess_license(text):
    t = (text or "").lower()[:4000]
    for spdx, pat in LICENSE_HINTS:
        if re.search(pat, t):
            return spdx
    return "OTHER" if t.strip() else None


def norm_desc(x):
    if x is None:
        return ""
    if isinstance(x, (list, dict)):
        return json.dumps(x, ensure_ascii=False)
    return str(x).strip()


def extract_repo(entry, out_dir, cache_dir, token, max_mb, registry_index):
    owner, repo = entry["owner"], entry["repo"]
    company = entry.get("company", owner)
    tier = entry.get("tier") or ("official" if entry.get("official") else "community")
    result = {"company": company, "owner": owner, "repo": repo, "official": bool(entry.get("official")),
              "tier": tier, "notes": entry.get("notes", ""), "skills": [], "errors": [],
              "scraped_at": NOW.isoformat()}
    try:
        meta = repo_metadata(owner, repo, cache_dir, token=token)
    except Exception as e:
        meta = {"_status": "error", "_error": str(e)}
    result["meta"] = meta
    if meta.get("_status") == 404:
        result["errors"].append("repo not found (404)")
        return result
    branch = entry.get("branch") or meta.get("default_branch") or "main"
    tar_path, from_cache = None, False
    for b in [branch] + [x for x in ("main", "master") if x != branch]:
        try:
            tar_path, from_cache = fetch_tarball(owner, repo, b, cache_dir, max_mb)
            branch = b
            break
        except Exception as e:
            result["errors"].append("tarball[%s]: %s" % (b, e))
            if "cap" in str(e):
                break
    if not tar_path:
        return result
    result["errors"] = [e for e in result["errors"] if not e.startswith("tarball[")] if tar_path else result["errors"]
    result["branch"] = branch
    result["tarball_bytes"] = os.path.getsize(tar_path)
    result["tarball_from_cache"] = from_cache

    include = entry.get("include_prefixes") or []
    members, skill_texts, root_license = {}, [], None
    try:
        with tarfile.open(tar_path, mode="r|gz") as tar:   # single sequential pass, low memory
            for m in tar:
                if not m.isfile():
                    continue
                parts = m.name.split("/", 1)
                rel = parts[1] if len(parts) > 1 else parts[0]
                members[rel] = m.size
                base = os.path.basename(rel)
                if base.lower() == "skill.md":
                    if include and not any(rel.startswith(p) for p in include):
                        continue
                    if any(NOISE_DIRS.match(c) for c in rel.split("/")[:-1]):
                        continue
                    f = tar.extractfile(m)
                    skill_texts.append((rel, (f.read() if f else b"").decode("utf-8", errors="replace")))
                elif "/" not in rel and re.match(r"^(LICENSE|LICENCE|COPYING)(\.(md|txt|rst))?$", base, re.I) and root_license is None:
                    f = tar.extractfile(m)
                    root_license = guess_license((f.read(6000) if f else b"").decode("utf-8", errors="replace"))
    except Exception as e:
        result["errors"].append("tar: %s" % e)
    if not meta.get("license") and root_license:
        meta["license"] = root_license
        meta["_license_source"] = "tarball"
    for rel, text in skill_texts:
        result["skills"].append(build_skill_row(entry, result, meta, branch, rel, text, members, registry_index))
    result["skill_count"] = len(result["skills"])
    result["valid_count"] = sum(1 for s in result["skills"] if s["valid"])
    result["files_total"] = len(members)
    return result


def build_skill_row(entry, result, meta, branch, rel, text, members, registry_index):
    owner, repo = entry["owner"], entry["repo"]
    skill_dir = os.path.dirname(rel)
    dir_name = os.path.basename(skill_dir) if skill_dir else repo
    meta_fm, body, fm_err = parse_frontmatter(text)
    meta_fm = meta_fm or {}
    name = norm_desc(meta_fm.get("name"))
    description = norm_desc(meta_fm.get("description"))
    frontmatter_ok = fm_err is None and bool(meta_fm)
    name_ok = bool(name) and len(name) <= 64 and bool(NAME_RE.match(name))
    name_matches_dir = bool(name) and name == dir_name
    description_ok = 0 < len(description) <= 1024
    prefix = skill_dir + "/" if skill_dir else ""
    sib = [p for p in members if p.startswith(prefix)] if prefix else [p for p in members if "/" not in p]
    sib_rel = [p[len(prefix):] for p in sib]
    has_scripts = any(p.startswith("scripts/") for p in sib_rel)
    has_references = any(p.startswith("references/") or p.startswith("reference/") for p in sib_rel)
    has_assets = any(p.startswith("assets/") or p.startswith("templates/") for p in sib_rel)
    n_scripts = sum(1 for p in sib_rel if p.startswith("scripts/"))
    n_refs = sum(1 for p in sib_rel if p.startswith("references/") or p.startswith("reference/"))
    total_bytes = sum(members[p] for p in sib)
    body_words = len(re.findall(r"\w+", body))
    n_headings = len(re.findall(r"^#{1,6}\s", body, re.M))
    n_code_blocks = len(re.findall(r"^```", body, re.M)) // 2
    links = re.findall(r"\]\((https?://[^)\s]+)\)", body)
    cat, cats, rel_level, ai_hits = classify(" ".join([name, description, body[:6000]]))
    pushed_days = days_since(meta.get("pushed_at"))
    key = "%s/%s" % (owner, repo)
    installs = None
    reg = registry_index.get((key.lower(), name.lower())) or registry_index.get((key.lower(), dir_name.lower())) or {}
    if reg:
        installs = reg.get("installs")
    url = "https://github.com/%s/%s/blob/%s/%s" % (owner, repo, branch, rel)
    body_norm = re.sub(r"\s+", " ", body).strip().lower()
    content_sha1 = hashlib.sha1(text.encode("utf-8", errors="replace")).hexdigest()[:16]
    body_sha1 = hashlib.sha1(body_norm.encode("utf-8", errors="replace")).hexdigest()[:16]
    row = {
        "id": hashlib.sha1((key + ":" + rel).encode("utf-8")).hexdigest()[:12],
        "company": result["company"], "tier": result["tier"], "official": result["official"],
        "owner": owner, "repo": repo, "repo_full": key, "branch": branch,
        "skill_path": rel, "skill_dir": skill_dir, "dir_name": dir_name, "url": url,
        "name": name or dir_name, "description": description,
        "license": norm_desc(meta_fm.get("license")) or None,
        "compatibility": norm_desc(meta_fm.get("compatibility")) or None,
        "allowed_tools": meta_fm.get("allowed-tools") or meta_fm.get("allowed_tools"),
        "metadata": meta_fm.get("metadata") if isinstance(meta_fm.get("metadata"), dict) else None,
        "frontmatter_keys": sorted([str(k) for k in meta_fm.keys()]),
        "frontmatter_error": fm_err,
        "has_scripts": has_scripts, "has_references": has_references, "has_assets": has_assets,
        "n_scripts": n_scripts, "n_references": n_refs, "n_files": len(sib), "total_bytes": total_bytes,
        "body_words": body_words, "n_headings": n_headings, "n_code_blocks": n_code_blocks, "n_links": len(links),
        "category": cat, "categories": cats, "ai_engineer_relevance": rel_level, "ai_keyword_hits": ai_hits,
        "repo_stars": meta.get("stars"), "repo_forks": meta.get("forks"), "repo_pushed_at": meta.get("pushed_at"),
        "repo_pushed_days_ago": pushed_days, "repo_license": meta.get("license"), "repo_archived": meta.get("archived"),
        "repo_description": meta.get("description"), "meta_source": meta.get("_source"),
        "registry_installs": installs, "registry_weekly_installs": reg.get("weekly"),
        "registry_installs_24h": reg.get("installs_24h"), "registry_rank": reg.get("rank"),
        "registry_official_badge": reg.get("is_official"),
        "content_sha1": content_sha1, "body_sha1": body_sha1, "body_chars": len(body_norm),
        "validation": {"frontmatter_ok": frontmatter_ok, "name_ok": name_ok, "name_matches_dir": name_matches_dir,
                        "description_ok": description_ok, "repo_active_180d": (pushed_days is not None and pushed_days <= 180),
                        "repo_not_archived": not bool(meta.get("archived"))},
        "scraped_at": NOW.isoformat(),
    }
    row["valid"] = frontmatter_ok and name_ok and description_ok and not bool(meta.get("archived"))
    row["score"], row["score_parts"] = score_skill(row, installs)
    return row

# ----------------------------------------------------------------------------- Registry join

def load_registry(path):
    """skills.sh export: list of {name|skill, repo|source (owner/repo), installs}. Builds (repo, name) index."""
    idx = {}
    if not path or not os.path.exists(path):
        return idx
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception:
        return idx
    items = data if isinstance(data, list) else (data.get("skills") or data.get("items") or data.get("leaderboard") or [])
    trending = [] if isinstance(data, list) else (data.get("trending_24h") or data.get("trending") or [])

    def _key(it):
        name = str(it.get("name") or it.get("skill") or it.get("skillName") or it.get("skill_name") or "").strip().lower()
        repo = str(it.get("repo") or it.get("source") or it.get("repository") or it.get("source_repo") or "").strip().lower()
        repo = re.sub(r"^https?://github\.com/", "", repo).strip("/")
        repo = "/".join(repo.split("/")[:2])
        return repo, name

    def _int(x):
        try:
            return int(str(x).replace(",", "").replace("k", "000").replace("K", "000"))
        except Exception:
            return 0

    for it in items:
        if not isinstance(it, dict):
            continue
        repo, name = _key(it)
        if not (name and repo):
            continue
        weekly = it.get("weeklyInstalls") or []
        idx[(repo, name)] = {"installs": _int(it.get("installs") or it.get("install_count") or it.get("installCount") or 0),
                             "weekly": sum(_int(w) for w in weekly) if isinstance(weekly, list) else None,
                             "rank": it.get("rank"), "is_official": it.get("isOfficial"), "installs_24h": None}
    for it in trending:
        if not isinstance(it, dict):
            continue
        repo, name = _key(it)
        if not (name and repo):
            continue
        rec = idx.setdefault((repo, name), {"installs": None, "weekly": None, "rank": None, "is_official": it.get("isOfficial"), "installs_24h": None})
        rec["installs_24h"] = _int(it.get("installs_24h") or it.get("installs") or 0)
    return idx

# ----------------------------------------------------------------------------- Main

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--repos", required=True)
    ap.add_argument("--out", default="out")
    ap.add_argument("--registry", default=None, help="skills.sh leaderboard JSON export (optional)")
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--max-mb", type=float, default=250.0)
    ap.add_argument("--token", default=os.environ.get("GITHUB_TOKEN"))
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    cache_dir = os.path.join(args.out, "cache")
    os.makedirs(cache_dir, exist_ok=True)
    with open(args.repos, "r", encoding="utf-8") as f:
        repos = json.load(f)
    seen, uniq = set(), []
    for r in repos:
        k = (r["owner"].lower(), r["repo"].lower())
        if k in seen:
            continue
        seen.add(k)
        uniq.append(r)
    registry_index = load_registry(args.registry)
    print("[skillscraper] %s repos, registry entries=%d, yaml=%s, started %s" % (len(uniq), len(registry_index), HAVE_YAML, NOW.isoformat()), flush=True)

    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        futs = {ex.submit(extract_repo, r, args.out, cache_dir, args.token, args.max_mb, registry_index): r for r in uniq}
        for fut in concurrent.futures.as_completed(futs):
            r = futs[fut]
            try:
                res = fut.result()
            except Exception as e:
                res = {"company": r.get("company"), "owner": r["owner"], "repo": r["repo"], "official": bool(r.get("official")),
                       "tier": r.get("tier"), "skills": [], "errors": ["fatal: %s" % e], "meta": {}}
            results.append(res)
            m = res.get("meta") or {}
            print("  - %-45s skills=%-4s valid=%-4s ★%-7s %-8s %.1fMB %s" % (
                r["owner"] + "/" + r["repo"], res.get("skill_count", 0), res.get("valid_count", 0),
                m.get("stars", "?"), (m.get("_source") or "-")[:8], (res.get("tarball_bytes") or 0) / 1048576.0,
                ("ERR: " + "; ".join(res["errors"])) if res.get("errors") else "ok"), flush=True)

    skills = [s for res in results for s in res["skills"]]
    by_name = {}
    for s in skills:
        by_name.setdefault(s["name"].lower(), []).append(s["repo_full"])
    for s in skills:
        s["also_in_repos"] = sorted(set(by_name[s["name"].lower()]) - {s["repo_full"]})
    # 1) intra-repo duplicates: same repo, same name, identical normalized body (e.g. vendored copies / symlinked dirs)
    #    keep the shortest path as canonical; others are flagged and heavily down-ranked.
    for s in skills:
        s["is_intra_repo_duplicate"] = False
    #    Variant copies published per agent directory (.claude/, .cursor/, .grok/, plugin/...) differ only in
    #    internal paths, so the key is (repo, name, normalized description) — not the body hash.
    intra = {}
    for s in skills:
        desc_key = re.sub(r"\s+", " ", (s["description"] or "").strip().lower())[:300]
        intra.setdefault((s["repo_full"], s["name"].lower(), desc_key), []).append(s)

    def _hidden_depth(path):
        return sum(1 for c in path.split("/")[:-1] if c.startswith("."))

    for group in intra.values():
        if len(group) < 2:
            continue
        # canonical = fewest hidden-dir components (.claude/.cursor/...), then shortest path, then alphabetical
        group.sort(key=lambda s: (_hidden_depth(s["skill_path"]), len(s["skill_path"]), s["skill_path"]))
        for s in group[1:]:
            s["is_intra_repo_duplicate"] = True
            s["canonical_path"] = group[0]["skill_path"]
            s["score_parts"]["penalty_intra_duplicate"] = -40
            s["score"] = round(max(0.0, s["score"] - 40), 2)
    # 2) mirror-copy detection across repos: identical normalized body found in a higher-priority source.
    #    canonical = best tier -> most skills.sh installs -> dedicated skills repo (name contains "skill") -> more stars
    TIER_RANK = {"official": 0, "registry": 1, "community": 2, "aggregator": 3}
    by_hash = {}
    for s in skills:
        if s["body_chars"] >= 200 and not s["is_intra_repo_duplicate"]:
            by_hash.setdefault(s["body_sha1"], []).append(s)
    for h, group in by_hash.items():
        if len(group) < 2:
            continue
        group.sort(key=lambda s: (TIER_RANK.get(s["tier"], 9), -(s.get("registry_installs") or 0),
                                  0 if "skill" in s["repo"].lower() else 1, -(s["repo_stars"] or 0)))
        canon = group[0]
        for s in group[1:]:
            if s["repo_full"] != canon["repo_full"]:
                s["is_mirror_copy"] = True
                s["canonical_repo"] = canon["repo_full"]
                s["score_parts"]["penalty_mirror"] = -15
                s["score"] = round(max(0.0, s["score"] - 15), 2)
    # 3) name-level overlap with a higher-tier source (weaker signal: same name, different content)
    best_tier_by_name = {}
    for s in skills:
        t = TIER_RANK.get(s["tier"], 9)
        k = s["name"].lower()
        if k not in best_tier_by_name or t < best_tier_by_name[k]:
            best_tier_by_name[k] = t
    for s in skills:
        s.setdefault("is_mirror_copy", False)
        s.setdefault("canonical_repo", None)
        s["name_exists_in_higher_tier"] = TIER_RANK.get(s["tier"], 9) > best_tier_by_name[s["name"].lower()]
    skills.sort(key=lambda s: (-s["score"], -(s["repo_stars"] or 0), s["name"]))
    for i, s in enumerate(skills, 1):
        s["rank"] = i

    repo_rows = []
    for res in results:
        m = res.get("meta") or {}
        repo_rows.append({
            "company": res.get("company"), "repo_full": "%s/%s" % (res["owner"], res["repo"]), "tier": res.get("tier"),
            "official": res.get("official"), "branch": res.get("branch"), "stars": m.get("stars"), "forks": m.get("forks"),
            "pushed_at": m.get("pushed_at"), "license": m.get("license"), "archived": m.get("archived"),
            "description": m.get("description"), "topics": m.get("topics"), "skill_count": res.get("skill_count", 0),
            "valid_count": res.get("valid_count", 0), "files_total": res.get("files_total"),
            "tarball_bytes": res.get("tarball_bytes"), "meta_source": m.get("_source"), "errors": res.get("errors"),
            "notes": res.get("notes"), "url": m.get("html_url") or "https://github.com/%s/%s" % (res["owner"], res["repo"]),
        })
    repo_rows.sort(key=lambda r: (-(r["stars"] or 0)))

    with open(os.path.join(args.out, "skills.json"), "w", encoding="utf-8") as f:
        json.dump(skills, f, ensure_ascii=False, indent=1)
    with open(os.path.join(args.out, "repos.json"), "w", encoding="utf-8") as f:
        json.dump(repo_rows, f, ensure_ascii=False, indent=1)
    cols = ["rank", "score", "name", "company", "tier", "official", "repo_full", "category", "ai_engineer_relevance",
            "valid", "is_mirror_copy", "canonical_repo", "is_intra_repo_duplicate", "name_exists_in_higher_tier",
            "description", "url", "repo_stars", "repo_pushed_at",
            "registry_installs", "registry_weekly_installs", "registry_installs_24h", "registry_rank", "license", "repo_license",
            "has_scripts", "has_references", "has_assets", "n_files", "body_words", "skill_path", "also_in_repos", "scraped_at"]
    with open(os.path.join(args.out, "skills.csv"), "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
        w.writeheader()
        for s in skills:
            row = dict(s)
            row["also_in_repos"] = ";".join(s["also_in_repos"])
            w.writerow(row)
    summary = {
        "scraped_at": NOW.isoformat(), "repos_total": len(results), "repos_with_errors": sum(1 for r in results if r.get("errors")),
        "skills_total": len(skills), "skills_valid": sum(1 for s in skills if s["valid"]),
        "by_company": {}, "by_tier": {}, "by_category": {}, "by_relevance": {},
    }
    for s in skills:
        for k, v in (("by_company", s["company"]), ("by_tier", s["tier"]), ("by_category", s["category"]), ("by_relevance", s["ai_engineer_relevance"])):
            summary[k][v] = summary[k].get(v, 0) + 1
    with open(os.path.join(args.out, "summary.json"), "w", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=1)
    print("[skillscraper] done: %d skills (%d valid) from %d repos -> %s" % (len(skills), summary["skills_valid"], len(results), args.out), flush=True)


if __name__ == "__main__":
    main()
