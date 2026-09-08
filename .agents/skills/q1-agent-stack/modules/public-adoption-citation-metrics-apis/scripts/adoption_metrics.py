#!/usr/bin/env python3
"""
Unified script for querying public adoption and citation metrics APIs.

Supports: npm downloads, PyPI metadata, pypistats, ecosyste.ms, OpenAlex, arXiv.
No API keys required (OpenAlex api_key optional for higher limits).

Usage:
  python adoption_metrics.py npm <package> [--period last-week|last-month|last-day|last-year|YYYY-MM-DD:YYYY-MM-DD]
  python adoption_metrics.py pypi <package> [--version VERSION]
  python adoption_metrics.py pypistats <package> [--endpoint recent|overall|python_major|python_minor|system]
  python adoption_metrics.py ecosystems <ecosystem> <package>  (ecosystem: npm|pypi|go|docker|nuget|...)
  python adoption_metrics.py openalex --search "QUERY" [--per-page N] [--filter KEY:VAL]
  python adoption_metrics.py openalex --doi "10.xxxx/yyyy"
  python adoption_metrics.py arxiv --search "QUERY" [--max-results N]
  python adoption_metrics.py arxiv --id "2501.12345"

Environment variables:
  OPENALEX_API_KEY  - Optional. Free key from openalex.org/settings/api for higher daily limits.
  ECOSYSTEMS_EMAIL  - Optional. Email for ecosyste.ms polite pool (better rate limits).
"""
import os
import sys
import json
import time
import argparse
import urllib.request
import urllib.parse
import urllib.error
import xml.etree.ElementTree as ET

# ─── Constants ────────────────────────────────────────────────────────────────

NPM_BASE = "https://api.npmjs.org/downloads"
PYPI_BASE = "https://pypi.org/pypi"
PYPISTATS_BASE = "https://pypistats.org/api/packages"
ECOSYSTEMS_BASE = "https://packages.ecosyste.ms/api/v1"
OPENALEX_BASE = "https://api.openalex.org"
ARXIV_BASE = "https://export.arxiv.org/api/query"

# Known blocked/problematic hosts (use alternatives if needed)
BLOCKED_HOSTS = {
    # "packages.ecosyste.ms" has anti-scraping; use API endpoints directly, not web pages
}

# Rate limit guidelines (requests per second, conservative)
RATE_LIMITS = {
    "npm": 10,        # No published limit; be reasonable
    "pypi": 5,        # No published limit; be reasonable
    "pypistats": 1,   # IP-based rate limiting; cache results (data updates daily)
    "ecosystems": 5,  # Polite pool with email; common pool has inconsistent response times
    "openalex": 10,   # $1/day free; 10k list+filter calls, 1k search calls
    "arxiv": 1,       # 3-second rate limit between requests
}

# ─── HTTP helpers ─────────────────────────────────────────────────────────────

def http_get(url, headers=None, timeout=30):
    """Perform an HTTP GET request with error handling."""
    if headers is None:
        headers = {}
    headers.setdefault("User-Agent", "adoption-metrics-script/1.0")
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = resp.read()
            content_type = resp.headers.get("Content-Type", "")
            if "json" in content_type:
                return json.loads(data)
            return data.decode("utf-8")
    except urllib.error.HTTPError as e:
        return {"error": f"HTTP {e.code}: {e.reason}", "url": url}
    except urllib.error.URLError as e:
        return {"error": f"URL error: {e.reason}", "url": url}
    except Exception as e:
        return {"error": str(e), "url": url}


def http_get_with_backoff(url, headers=None, max_retries=3, timeout=30):
    """HTTP GET with exponential backoff on 429/503."""
    if headers is None:
        headers = {}
    headers.setdefault("User-Agent", "adoption-metrics-script/1.0")
    for attempt in range(max_retries):
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                data = resp.read()
                content_type = resp.headers.get("Content-Type", "")
                if "json" in content_type:
                    return json.loads(data)
                return data.decode("utf-8")
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and attempt < max_retries - 1:
                wait = 2 ** (attempt + 1)
                time.sleep(wait)
                continue
            return {"error": f"HTTP {e.code}: {e.reason}", "url": url}
        except urllib.error.URLError as e:
            if attempt < max_retries - 1:
                time.sleep(2 ** attempt)
                continue
            return {"error": f"URL error: {e.reason}", "url": url}
    return {"error": "Max retries exceeded", "url": url}


# ─── npm Downloads API ────────────────────────────────────────────────────────

def npm_downloads(package, period="last-week"):
    """Query npm download counts for a package."""
    # URL-encode scoped packages: @scope/pkg -> @scope%2Fpkg
    encoded = urllib.parse.quote(package, safe="")
    url = f"{NPM_BASE}/point/{period}/{encoded}"
    result = http_get_with_backoff(url)
    if isinstance(result, dict) and "error" in result:
        return result
    return {
        "package": result.get("package", package),
        "downloads": result.get("downloads", 0),
        "start": result.get("start"),
        "end": result.get("end"),
        "period": period,
    }


def npm_downloads_range(package, period="last-week"):
    """Query npm downloads per day for a package."""
    encoded = urllib.parse.quote(package, safe="")
    url = f"{NPM_BASE}/range/{period}/{encoded}"
    result = http_get_with_backoff(url)
    if isinstance(result, dict) and "error" in result:
        return result
    return {
        "package": result.get("package", package),
        "start": result.get("start"),
        "end": result.get("end"),
        "daily_downloads": result.get("downloads", []),
        "total_downloads": sum(d.get("downloads", 0) for d in result.get("downloads", [])),
    }


# ─── PyPI JSON API ────────────────────────────────────────────────────────────

def pypi_metadata(package, version=None):
    """Query PyPI package metadata."""
    if version:
        url = f"{PYPI_BASE}/{package}/{version}/json"
    else:
        url = f"{PYPI_BASE}/{package}/json"
    result = http_get_with_backoff(url)
    if isinstance(result, dict) and "error" in result:
        return result
    info = result.get("info", {})
    return {
        "name": info.get("name"),
        "version": info.get("version"),
        "summary": info.get("summary"),
        "author_email": info.get("author_email"),
        "license": info.get("license") or info.get("license_expression"),
        "home_page": info.get("home_page"),
        "project_urls": info.get("project_urls"),
        "requires_python": info.get("requires_python"),
        "classifiers": info.get("classifiers", []),
        "keywords": info.get("keywords"),
        "yanked": info.get("yanked"),
        "releases": list(result.get("releases", {}).keys()) if not version else None,
    }


# ─── pypistats API ────────────────────────────────────────────────────────────

def pypistats_query(package, endpoint="recent", extra_params=None):
    """Query pypistats.org API for download statistics."""
    url = f"{PYPISTATS_BASE}/{package}/{endpoint}"
    if extra_params:
        url += "?" + urllib.parse.urlencode(extra_params)
    result = http_get_with_backoff(url)
    if isinstance(result, dict) and "error" in result:
        return result
    return result


# ─── ecosyste.ms Packages API ────────────────────────────────────────────────

# Registry name mapping
ECOSYSTEM_TO_REGISTRY = {
    "npm": "npmjs.org",
    "pypi": "pypi.org",
    "go": "proxy.golang.org",
    "docker": "hub.docker.com",
    "nuget": "nuget.org",
    "maven": "repo1.maven.org",
    "rubygems": "rubygems.org",
    "cargo": "crates.io",
    "packagist": "packagist.org",
    "composer": "packagist.org",
}


def ecosystems_package(ecosystem, package):
    """Query ecosyste.ms for package metadata including dependent_packages_count."""
    registry = ECOSYSTEM_TO_REGISTRY.get(ecosystem.lower(), ecosystem)
    headers = {}
    email = os.environ.get("ECOSYSTEMS_EMAIL")
    if email:
        headers["User-Agent"] = f"adoption-metrics-script/1.0 (mailto:{email})"
    url = f"{ECOSYSTEMS_BASE}/registries/{registry}/packages/{urllib.parse.quote(package, safe='')}"
    result = http_get_with_backoff(url, headers=headers)
    if isinstance(result, dict) and "error" in result:
        return result
    return {
        "name": result.get("name"),
        "ecosystem": result.get("ecosystem"),
        "description": result.get("description"),
        "dependent_packages_count": result.get("dependent_packages_count"),
        "dependent_repos_count": result.get("dependent_repos_count"),
        "downloads": result.get("downloads"),
        "versions_count": result.get("versions_count"),
        "stargazers_count": result.get("stargazers_count"),
        "forks_count": result.get("forks_count"),
        "first_release_published_at": result.get("first_release_published_at"),
        "latest_release_published_at": result.get("latest_release_published_at"),
        "latest_release_number": result.get("latest_release_number"),
        "normalized_licenses": result.get("normalized_licenses"),
        "repository_url": result.get("repository_url"),
        "homepage": result.get("homepage"),
    }


def ecosystems_lookup(purl=None, ecosystem=None, name=None):
    """Lookup package by PURL or ecosystem+name via ecosyste.ms."""
    params = {}
    if purl:
        params["purl"] = purl
    elif ecosystem and name:
        params["ecosystem"] = ecosystem
        params["name"] = name
    else:
        return {"error": "Provide purl or ecosystem+name"}
    headers = {}
    email = os.environ.get("ECOSYSTEMS_EMAIL")
    if email:
        headers["User-Agent"] = f"adoption-metrics-script/1.0 (mailto:{email})"
    url = f"{ECOSYSTEMS_BASE}/packages/lookup?" + urllib.parse.urlencode(params)
    result = http_get_with_backoff(url, headers=headers)
    if isinstance(result, dict) and "error" in result:
        return result
    if isinstance(result, list) and len(result) > 0:
        pkg = result[0]
        return {
            "name": pkg.get("name"),
            "ecosystem": pkg.get("ecosystem"),
            "dependent_packages_count": pkg.get("dependent_packages_count"),
            "dependent_repos_count": pkg.get("dependent_repos_count"),
            "downloads": pkg.get("downloads"),
            "versions_count": pkg.get("versions_count"),
            "description": pkg.get("description"),
            "repository_url": pkg.get("repository_url"),
            "normalized_licenses": pkg.get("normalized_licenses"),
        }
    return {"error": "Package not found", "query": params}


# ─── OpenAlex API ─────────────────────────────────────────────────────────────

def openalex_search(query, per_page=25, filters=None, cursor=None):
    """Search OpenAlex works by text query."""
    params = {
        "search": query,
        "per_page": min(per_page, 100),
    }
    api_key = os.environ.get("OPENALEX_API_KEY")
    if api_key:
        params["api_key"] = api_key
    if filters:
        params["filter"] = filters
    if cursor:
        params["cursor"] = cursor
    url = f"{OPENALEX_BASE}/works?" + urllib.parse.urlencode(params)
    result = http_get_with_backoff(url)
    if isinstance(result, dict) and "error" in result:
        return result
    meta = result.get("meta", {})
    works = result.get("results", [])
    return {
        "count": meta.get("count"),
        "per_page": meta.get("per_page"),
        "next_cursor": meta.get("next_cursor"),
        "works": [
            {
                "id": w.get("id"),
                "doi": w.get("doi"),
                "title": w.get("display_name") or w.get("title"),
                "cited_by_count": w.get("cited_by_count"),
                "publication_year": w.get("publication_year"),
                "type": w.get("type"),
                "is_oa": w.get("open_access", {}).get("is_oa") if isinstance(w.get("open_access"), dict) else None,
            }
            for w in works
        ],
    }


def openalex_by_doi(doi):
    """Get a single work by DOI from OpenAlex."""
    # Normalize DOI to full URL form
    if doi.startswith("http"):
        doi_url = doi
    else:
        doi_url = f"https://doi.org/{doi}"
    params = {}
    api_key = os.environ.get("OPENALEX_API_KEY")
    if api_key:
        params["api_key"] = api_key
    url = f"{OPENALEX_BASE}/works/{urllib.parse.quote(doi_url, safe='')}"
    if params:
        url += "?" + urllib.parse.urlencode(params)
    result = http_get_with_backoff(url)
    if isinstance(result, dict) and "error" in result:
        return result
    return {
        "id": result.get("id"),
        "doi": result.get("doi"),
        "title": result.get("display_name") or result.get("title"),
        "cited_by_count": result.get("cited_by_count"),
        "publication_year": result.get("publication_year"),
        "type": result.get("type"),
        "is_oa": result.get("open_access", {}).get("is_oa") if isinstance(result.get("open_access"), dict) else None,
        "authorships": [
            {
                "author": a.get("author", {}).get("display_name"),
                "institution": a.get("institutions", [{}])[0].get("display_name") if a.get("institutions") else None,
            }
            for a in result.get("authorships", [])[:5]
        ],
        "concepts": [c.get("display_name") for c in result.get("concepts", [])[:5]],
    }


# ─── arXiv API ────────────────────────────────────────────────────────────────

# Atom XML namespaces
ARXIV_NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "arxiv": "http://arxiv.org/schemas/atom",
    "opensearch": "http://a9.com/-/spec/opensearch/1.1/",
}


def arxiv_search(query, max_results=10, start=0):
    """Search arXiv by query string."""
    params = {
        "search_query": query,
        "start": start,
        "max_results": min(max_results, 2000),
    }
    url = f"https://export.arxiv.org/api/query?" + urllib.parse.urlencode(params)
    raw = http_get_with_backoff(url, timeout=60)
    if isinstance(raw, dict) and "error" in raw:
        return raw
    return _parse_arxiv_feed(raw)


def arxiv_by_id(arxiv_id):
    """Get arXiv entries by ID (comma-separated for multiple)."""
    params = {
        "id_list": arxiv_id,
    }
    url = f"https://export.arxiv.org/api/query?" + urllib.parse.urlencode(params)
    raw = http_get_with_backoff(url, timeout=60)
    if isinstance(raw, dict) and "error" in raw:
        return raw
    return _parse_arxiv_feed(raw)


def _parse_arxiv_feed(xml_text):
    """Parse arXiv Atom XML feed into structured data."""
    root = ET.fromstring(xml_text)
    total = root.find("opensearch:totalResults", ARXIV_NS)
    entries = []
    for entry in root.findall("atom:entry", ARXIV_NS):
        authors = []
        for author in entry.findall("atom:author", ARXIV_NS):
            name = author.find("atom:name", ARXIV_NS)
            if name is not None:
                authors.append(name.text)
        # Get primary category
        primary_cat = entry.find("arxiv:primary_category", ARXIV_NS)
        categories = [c.get("term") for c in entry.findall("atom:category", ARXIV_NS)]
        links = {}
        for link in entry.findall("atom:link", ARXIV_NS):
            rel = link.get("rel", "")
            if rel == "alternate":
                links["abs"] = link.get("href")
            elif link.get("title") == "pdf":
                links["pdf"] = link.get("href")
        # Get journal_ref and comment if available
        journal_ref = entry.find("arxiv:journal_ref", ARXIV_NS)
        comment = entry.find("arxiv:comment", ARXIV_NS)
        doi_elem = entry.find("arxiv:doi", ARXIV_NS)
        entries.append({
            "id": entry.find("atom:id", ARXIV_NS).text if entry.find("atom:id", ARXIV_NS) is not None else None,
            "title": entry.find("atom:title", ARXIV_NS).text.strip().replace("\n", " ") if entry.find("atom:title", ARXIV_NS) is not None else None,
            "summary": entry.find("atom:summary", ARXIV_NS).text.strip().replace("\n", " ") if entry.find("atom:summary", ARXIV_NS) is not None else None,
            "authors": authors,
            "published": entry.find("atom:published", ARXIV_NS).text if entry.find("atom:published", ARXIV_NS) is not None else None,
            "updated": entry.find("atom:updated", ARXIV_NS).text if entry.find("atom:updated", ARXIV_NS) is not None else None,
            "primary_category": primary_cat.get("term") if primary_cat is not None else None,
            "categories": categories,
            "links": links,
            "journal_ref": journal_ref.text if journal_ref is not None else None,
            "doi": doi_elem.text if doi_elem is not None else None,
            "comment": comment.text if comment is not None else None,
        })
    return {
        "total_results": int(total.text) if total is not None else len(entries),
        "count": len(entries),
        "entries": entries,
    }


# ─── CLI ──────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="Query public adoption and citation metrics APIs.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    subparsers = parser.add_subparsers(dest="command", help="API to query")

    # npm
    npm_parser = subparsers.add_parser("npm", help="npm download counts")
    npm_parser.add_argument("package", help="npm package name")
    npm_parser.add_argument("--period", default="last-week",
                           help="Time period: last-day, last-week, last-month, last-year, or YYYY-MM-DD:YYYY-MM-DD")
    npm_parser.add_argument("--range", action="store_true", help="Get daily breakdown instead of point total")

    # pypi
    pypi_parser = subparsers.add_parser("pypi", help="PyPI package metadata")
    pypi_parser.add_argument("package", help="PyPI package name")
    pypi_parser.add_argument("--version", default=None, help="Specific version (default: latest)")

    # pypistats
    pypistats_parser = subparsers.add_parser("pypistats", help="PyPI download statistics")
    pypistats_parser.add_argument("package", help="PyPI package name")
    pypistats_parser.add_argument("--endpoint", default="recent",
                                  choices=["recent", "overall", "python_major", "python_minor", "system"],
                                  help="Statistics endpoint (default: recent)")
    pypistats_parser.add_argument("--period", default=None,
                                  choices=["day", "week", "month"],
                                  help="Period for recent endpoint")
    pypistats_parser.add_argument("--mirrors", default=None, choices=["true", "false"],
                                  help="Include/exclude mirrors for overall endpoint")

    # ecosystems
    eco_parser = subparsers.add_parser("ecosystems", help="ecosyste.ms package metrics")
    eco_parser.add_argument("ecosystem", help="Ecosystem: npm, pypi, go, docker, nuget, maven, rubygems, cargo, packagist")
    eco_parser.add_argument("package", help="Package name")

    # openalex
    oa_parser = subparsers.add_parser("openalex", help="OpenAlex works and citations")
    oa_group = oa_parser.add_mutually_exclusive_group(required=True)
    oa_group.add_argument("--search", help="Full-text search query")
    oa_group.add_argument("--doi", help="DOI to look up (e.g. 10.1371/journal.pone.0266781)")
    oa_parser.add_argument("--per-page", type=int, default=25, help="Results per page (max 100)")
    oa_parser.add_argument("--filter", default=None, help="Filter expression (e.g. publication_year:2024,is_oa:true)")
    oa_parser.add_argument("--cursor", default=None, help="Cursor for pagination (use * for first page)")

    # arxiv
    arxiv_parser = subparsers.add_parser("arxiv", help="arXiv paper search")
    arxiv_group = arxiv_parser.add_mutually_exclusive_group(required=True)
    arxiv_group.add_argument("--search", help="Search query (e.g. all:electron, ti:transformer)")
    arxiv_group.add_argument("--id", help="arXiv ID (e.g. 2501.12345, or comma-separated)")
    arxiv_parser.add_argument("--max-results", type=int, default=10, help="Max results (max 2000)")
    arxiv_parser.add_argument("--start", type=int, default=0, help="Start index for paging")

    args = parser.parse_args()

    if not args.command:
        parser.print_help()
        sys.exit(1)

    # Rate limit: arXiv requires 3s between requests
    result = None
    if args.command == "npm":
        if args.range:
            result = npm_downloads_range(args.package, args.period)
        else:
            result = npm_downloads(args.package, args.period)
    elif args.command == "pypi":
        result = pypi_metadata(args.package, args.version)
    elif args.command == "pypistats":
        extra = {}
        if args.period:
            extra["period"] = args.period
        if args.mirrors:
            extra["mirrors"] = args.mirrors
        result = pypistats_query(args.package, args.endpoint, extra if extra else None)
    elif args.command == "ecosystems":
        result = ecosystems_package(args.ecosystem, args.package)
    elif args.command == "openalex":
        if args.search:
            result = openalex_search(args.search, args.per_page, args.filter, args.cursor)
        elif args.doi:
            result = openalex_by_doi(args.doi)
    elif args.command == "arxiv":
        if args.search:
            result = arxiv_search(args.search, args.max_results, args.start)
        elif args.id:
            result = arxiv_by_id(args.id)

    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()