---
name: public-adoption-citation-metrics-apis
title: "Public Adoption and Citation Metrics APIs (npm, PyPI, ecosyste.ms, OpenAlex, arXiv)"
description: "Query public adoption and citation metrics across npm, PyPI, ecosyste.ms, OpenAlex, and arXiv without API keys. Use when: measuring open-source package adoption (downloads, dependents), assessing research impact (citations, works), searching arXiv papers. Capabilities: npm download counts, PyPI package metadata, pypistats time series, ecosyste.ms dependent package counts, OpenAlex work/citation queries, arXiv Atom API search."
authType: api_key
tags: "[\"metrics\",\"adoption\",\"citations\",\"openalex\",\"npm\",\"pypi\",\"ecosystems\",\"research\"]"
whenToUse: "When an audit, dossier or comparison requires measured adoption numbers (downloads, dependents) or citation counts from public no-key APIs"
isPinned: false
category: "Coding, DevOps & Infra"
---

# Public Adoption and Citation Metrics APIs

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário coletar métricas públicas de adoção e citações em ecossistemas open-source (npm, PyPI, OpenAlex, arXiv, ecosyste.ms) para auditoria e inteligência técnica.


## Overview

Five key-free (or mostly key-free) APIs for measuring open-source adoption and research impact:

| API | Purpose | Auth Required | Base URL |
|-----|---------|---------------|----------|
| npm Downloads | npm package download counts | None | `https://api.npmjs.org/downloads` |
| PyPI JSON | Python package metadata | None | `https://pypi.org/pypi` |
| pypistats | PyPI download time series | None | `https://pypistats.org/api/packages` |
| ecosyste.ms | Dependent package/repo counts | None (email for polite pool) | `https://packages.ecosyste.ms/api/v1` |
| OpenAlex | Scholarly works & citations | API key optional (free) | `https://api.openalex.org` |
| arXiv | Preprint search & metadata | None | `https://export.arxiv.org/api/query` |

---

## 1. npm Downloads API

### Base URL
`https://api.npmjs.org/downloads`

### Authentication
None required. Fully public.

### Key Endpoints

#### Point (total downloads for a period)
```
GET /downloads/point/{period}[/{package}]
```

**Periods:** `last-day`, `last-week`, `last-month`, `last-year`, or `YYYY-MM-DD:YYYY-MM-DD`

**Examples:**
- `/downloads/point/last-week/express`
- `/downloads/point/2023-01-01:2023-01-31/jquery`
- `/downloads/point/last-month/@slack/client` (scoped packages work directly)
- `/downloads/point/last-day/npm,express` (bulk: comma-separated, max 128 packages, no scoped packages in bulk)

**Response:**
```json
{
  "downloads": 92836012,
  "start": "2026-08-31",
  "end": "2026-09-06",
  "package": "express"
}
```

#### Range (daily breakdown)
```
GET /downloads/range/{period}[/{package}]
```

Same parameters as point. Returns array of daily counts:
```json
{
  "downloads": [
    {"day": "2023-02-27", "downloads": 1904088},
    {"day": "2023-02-28", "downloads": 2103400}
  ],
  "start": "2023-02-25",
  "end": "2023-03-04",
  "package": "somepackage"
}
```

#### Per-version download counts (last 7 days only)
```
GET /versions/{package}/last-week
```
For scoped packages, URL-encode the slash: `@slack/client` → `@slack%2Fclient`

**Response:** Object with version strings as keys and download counts as values.

### Limits
- Bulk queries: max 128 packages, no scoped packages in bulk
- All other queries: max 18 months of data
- Range/bulk: max 365 days
- Earliest data: January 10, 2015
- Data updates daily after UTC midnight

### Script Usage
```bash
python adoption_metrics.py npm express --period last-week
python adoption_metrics.py npm express --period last-month --range
python adoption_metrics.py npm @slack/client --period last-day
```

---

## 2. PyPI JSON API

### Base URL
`https://pypi.org/pypi`

### Authentication
None required. HTTPS only.

### Key Endpoints

#### Get project (latest version metadata + all releases)
```
GET /pypi/{project_name}/json
```

**Response shape (key fields):**
```json
{
  "info": {
    "name": "requests",
    "version": "2.34.2",
    "summary": "Python HTTP for Humans.",
    "author_email": "Kenneth Reitz <me@kennethreitz.org>",
    "license": "Apache-2.0",
    "home_page": null,
    "project_urls": {"Documentation": "...", "Source": "..."},
    "requires_python": ">=3.10",
    "classifiers": ["Development Status :: 5 - Production/Stable", ...],
    "yanked": false
  },
  "releases": {
    "0.0.1": [{"filename": "...", "packagetype": "sdist", "size": 63100, ...}],
    ...
  },
  "urls": [/* files for latest release */],
  "vulnerabilities": [/* known vulnerabilities for latest release */]
}
```

#### Get specific release
```
GET /pypi/{project_name}/{version}/json
```
Same shape as above but without the `releases` key.

### Deprecated Fields (do not use)
- `info.downloads` — always `-1`
- `info.has_sig` — always `false`
- `info.bugtrack_url` — always `null`

### Index API (alternative)
For JSON index of all distributions/versions: `https://pypi.org/simple/{project}/` (returns HTML, or `application/vnd.pypi.simple.v1+json` with Accept header).

### Script Usage
```bash
python adoption_metrics.py pypi requests
python adoption_metrics.py pypi requests --version 2.31.0
```

---

## 3. pypistats API

### Base URL
`https://pypistats.org/api/packages`

### Authentication
None required. IP-based rate limiting (application-wide).

### Key Endpoints

#### Recent downloads (aggregate)
```
GET /api/packages/{package}/recent[?period=day|week|month]
```
**Response:**
```json
{
  "data": {"last_day": 27982200, "last_month": 1497444432, "last_week": 268877908},
  "package": "requests",
  "type": "recent_downloads"
}
```

#### Overall daily time series
```
GET /api/packages/{package}/overall[?mirrors=true|false]
```
**Response:**
```json
{
  "data": [
    {"category": "with_mirrors", "date": "2018-02-08", "downloads": 1},
    {"category": "without_mirrors", "date": "2018-02-08", "downloads": 1}
  ],
  "package": "package_name",
  "type": "overall_downloads"
}
```

#### By Python major version
```
GET /api/packages/{package}/python_major[?version=2|3]
```

#### By Python minor version
```
GET /api/packages/{package}/python_minor[?version=2.7|3.6|...]
```

#### By operating system
```
GET /api/packages/{package}/system
```

### Important Notes
- **Time series data retained for 180 days only**
- Data updates **once daily** — cache results, don't query same endpoint more than once per day
- Download stats **exclude known mirrors** (e.g., bandersnatch) unless `mirrors=true`
- Do NOT bulk-download all packages — use Google BigQuery PyPI tables instead (1TB free/month)

### Script Usage
```bash
python adoption_metrics.py pypistats requests --endpoint recent
python adoption_metrics.py pypistats numpy --endpoint overall
python adoption_metrics.py pypistats requests --endpoint python_minor --version 3.12
```

---

## 4. ecosyste.ms Packages API

### Base URL
`https://packages.ecosyste.ms/api/v1`

### Authentication
Most endpoints public. For the **polite pool** (more consistent response times), provide an email:
- Add `mailto=you@example.com` as a query parameter, OR
- Add `mailto:you@example.com` in the User-Agent header, OR
- Set the `From` request header

### Registry Name Mapping

| Ecosystem | Registry Name (for API path) |
|-----------|------------------------------|
| npm | `npmjs.org` |
| pypi | `pypi.org` |
| go | `proxy.golang.org` |
| docker | `hub.docker.com` |
| nuget | `nuget.org` |
| maven | `repo1.maven.org` |
| rubygems | `rubygems.org` |
| cargo (Rust) | `crates.io` |
| packagist (PHP) | `packagist.org` |

### Key Endpoints

#### Get package metadata (includes dependent_packages_count)
```
GET /registries/{registryName}/packages/{packageName}
```

**Example:** `GET /registries/npmjs.org/packages/express`

**Key response fields:**
```json
{
  "name": "express",
  "ecosystem": "npm",
  "description": "Fast, unopinionated, minimalist web framework",
  "dependent_packages_count": 93237,
  "dependent_repos_count": 1853938,
  "downloads": 529873075,
  "versions_count": 288,
  "stargazers_count": null,
  "forks_count": null,
  "first_release_published_at": "2010-12-29T19:38:25.450Z",
  "latest_release_published_at": "2025-12-01T20:49:43.268Z",
  "latest_release_number": "5.2.1",
  "normalized_licenses": ["MIT"],
  "repository_url": "https://github.com/expressjs/express",
  "homepage": "https://expressjs.com/"
}
```

#### Lookup package (by PURL or ecosystem+name)
```
GET /packages/lookup?purl=pkg:npm/express
GET /packages/lookup?ecosystem=npm&name=express
```
Returns array of matching packages.

#### Bulk lookup (POST)
```
POST /packages/bulk_lookup
Body: {"packages": [{"ecosystem": "npm", "name": "express"}, ...]}
```

#### Dependent packages list
```
GET /registries/{registryName}/packages/{packageName}/dependent_packages
```

#### Related packages
```
GET /registries/{registryName}/packages/{packageName}/related_packages
```

#### Critical packages (sorted by dependent_packages_count)
```
GET /critical?sort=dependent_packages_count&order=desc
GET /packages/critical
```

### Other Services
- **Repos API:** `https://repos.ecosyste.ms/api/v1` — 293M repositories
- **Advisories API:** `https://advisories.ecosyste.ms/api/v1` — 33.6k security advisories
- **OpenAPI specs:** `https://{service}.ecosyste.ms/docs/api/v1/openapi.yaml`

### Script Usage
```bash
python adoption_metrics.py ecosystems npm express
python adoption_metrics.py ecosystems pypi requests
# Optional: set ECOSYSTEMS_EMAIL env var for polite pool
```

---

## 5. OpenAlex API

### Base URL
`https://api.openalex.org`

### Authentication
**API key optional but recommended** (free). Get one at `openalex.org/settings/api`.

Without a key: limited, slower access. With a free key: $1/day of free usage.

Add `api_key=YOUR_KEY` as a query parameter to all requests.

### Free Daily Limits (with API key)

| Action | Calls/day | Results/day | Cost per 1,000 |
|--------|-----------|-------------|-----------------|
| Get single entity | Unlimited | Unlimited | $0.10 |
| List + filter | 10,000 | 1,000,000 | $0.10 |
| Search | 1,000 | 100,000 | $1.00 |
| Content download | 100 | 100 PDFs | — |

### Key Endpoints

#### List works (with filters)
```
GET /works?filter={filter_expression}&per_page={1-100}&select={fields}
```

**Common Work filters (~150+ available):**
- `publication_year:2024`
- `cited_by_count:>10`
- `is_oa:true` (open access)
- `type:journal-article`
- `doi:https://doi.org/10.xxxx/yyyy`
- `author.id:https://openalex.org/AXXXXX`
- `institutions.id:https://openalex.org/IXXXXX`
- `from_publication_date:2024-01-01`
- `to_publication_date:2024-12-31`

**Filter operators:**
- AND: comma-separated (`filter=cited_by_count:>10,is_oa:true`)
- OR: pipe-separated (`filter=institutions.country_code:fr|gb`) — max 100 values per filter
- NOT: prepend `!` (`filter=country_code:!us`)
- Inequality: `>` and `<` for numeric filters

**Select specific fields:**
```
GET /works?select=id,doi,display_name,cited_by_count,publication_year
```
Only top-level fields (no nested like `open_access.is_oa`).

#### Search works (full-text)
```
GET /works?search={query}&per_page={1-100}
```
Searches title, abstract, and full text. Results include `relevance_score` (sorted descending). More expensive than list+filter ($1/1,000 calls vs $0.10/1,000).

#### Get single work by ID
```
GET /works/{id}
GET /works/https://doi.org/{doi}    (URL-encoded DOI)
```

**Response:**
```json
{
  "id": "https://openalex.org/W4224016882",
  "doi": "https://doi.org/10.1371/journal.pone.0266781",
  "display_name": "6 month serologic response...",
  "cited_by_count": 7,
  "publication_year": 2022,
  "type": "article",
  "open_access": {"is_oa": true, ...},
  "authorships": [{"author": {...}, "institutions": [...]}],
  "concepts": [{...}],
  "referenced_works": ["https://openalex.org/W...", ...],
  "related_works": [...],
  "cited_by_api_url": "https://api.openalex.org/works?filter=cites:W4224016882"
}
```

#### Get works citing a specific work
```
GET /works?filter=cites:{work_id}
```
Example: `GET /works?filter=cites:W4224016882`

#### Group by (aggregation)
```
GET /works?group_by={field}
```
Example: `GET /works?filter=publication_year:2024&group_by=type`

### Pagination

#### Basic paging (max 10,000 results)
```
GET /works?page=2&per_page=100
```
**Limit:** `page × per_page` must not exceed 10,000.

#### Cursor paging (unlimited results)
```
GET /works?filter=publication_year:2020&per_page=100&cursor=*
```
Use `meta.next_cursor` from response for next page. Repeat until `next_cursor` is `null`.

**Warning:** Don't use cursor paging to download entire dataset — use the free data snapshot instead.

### Response Structure
```json
{
  "meta": {
    "count": 6573328,
    "page": 1,
    "per_page": 25,
    "cost_usd": 0.0001,
    "next_cursor": "..."
  },
  "results": [...],
  "group_by": []
}
```

### Script Usage
```bash
python adoption_metrics.py openalex --search "CRISPR gene editing" --per-page 10
python adoption_metrics.py openalex --doi "10.1371/journal.pone.0266781"
python adoption_metrics.py openalex --search "machine learning" --filter "publication_year:2024,cited_by_count:>10"
# Optional: set OPENALEX_API_KEY env var for higher limits
```

---

## 6. arXiv API

### Base URL
`https://export.arxiv.org/api/query`

### Authentication
None required. **Rate limit: 3 seconds between requests** (enforced).

### Key Endpoints

#### Search by query
```
GET /api/query?search_query={query}&start={0}&max_results={10}
```

**Query construction:**
- `all:electron` — all fields
- `ti:transformer` — title only
- `abs:quantum` — abstract only
- `au:einstein` — author only
- `cat:cs.CV` — category
- Combine with `AND`, `OR`, `ANDNOT`: `ti:electron AND au:smith`
- Date range: `submittedDate:[202401010000+TO+202412312359]`

#### Get by ID
```
GET /api/query?id_list=2501.12345
GET /api/query?id_list=2501.12345,2201.00978
```

#### Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `search_query` | string | None | Search query |
| `id_list` | string | None | Comma-separated arXiv IDs |
| `start` | int | 0 | 0-based offset |
| `max_results` | int | 10 | Max results (limit 2000 per call, 30000 total) |
| `sortBy` | string | relevance | `relevance`, `lastUpdatedDate`, `submittedDate` |
| `sortOrder` | string | descending | `ascending`, `descending` |

### Response Format
Atom 1.0 XML feed. Key elements per `<entry>`:

```xml
<entry>
  <id>http://arxiv.org/abs/2501.12345v1</id>
  <title>The doubly librating Plutinos</title>
  <summary>...</summary>
  <published>2025-01-21T18:23:42Z</published>
  <updated>2025-01-21T18:23:42Z</updated>
  <link rel="alternate" type="text/html" href="..."/>
  <link rel="related" title="pdf" type="application/pdf" href="..."/>
  <author><name>Renu Malhotra</name></author>
  <arxiv:primary_category term="astro-ph.EP"/>
  <arxiv:comment>Accepted for publication in ApJ</arxiv:comment>
  <arxiv:journal_ref>Nature 123, 456 (2025)</arxiv:journal_ref>
  <arxiv:doi>10.1234/example</arxiv:doi>
</entry>
```

**Feed-level metadata:**
```xml
<opensearch:totalResults>177608</opensearch:totalResults>
<opensearch:startIndex>0</opensearch:startIndex>
<opensearch:itemsPerPage>10</opensearch:itemsPerPage>
```

### Limits
- **3 seconds between requests** (must wait)
- Max 2000 results per call
- Max 30000 results total across paged calls
- Results sorted by relevance by default (HTML interface sorts by date)

### Script Usage
```bash
python adoption_metrics.py arxiv --search "all:transformer" --max-results 5
python adoption_metrics.py arxiv --search "ti:CRISPR AND cat:q-bio" --max-results 10
python adoption_metrics.py arxiv --id "2501.12345"
python adoption_metrics.py arxiv --id "2501.12345,2201.00978"
```

---

## Rate Limits and Backoff Strategies

| API | Rate Limit | Backoff Strategy |
|-----|-----------|------------------|
| npm | None published; ~10 req/s reasonable | Exponential backoff on 429/503 |
| PyPI | None published; ~5 req/s reasonable | Exponential backoff on 429/503 |
| pypistats | IP-based (app-wide); cache daily | Exponential backoff; cache results |
| ecosyste.ms | Polite pool (with email) / common pool | Exponential backoff; use email for priority |
| OpenAlex | $1/day free; 10k list / 1k search calls | Exponential backoff; add api_key |
| arXiv | **3 seconds between requests** | Sleep 3s between calls; exponential backoff on 429 |

### Backoff Implementation
The script implements exponential backoff with 3 retries on HTTP 429 (rate limited) and 503 (service unavailable):
- Attempt 1: immediate
- Attempt 2: wait 2s
- Attempt 3: wait 4s

### Caching Recommendations
- **pypistats**: Cache for 24 hours (data updates once daily)
- **npm downloads**: Cache for 24 hours (data updates after UTC midnight)
- **PyPI metadata**: Cache for 1 hour (releases can happen anytime)
- **ecosyste.ms**: Cache for 1-6 hours (synced periodically)
- **OpenAlex**: Cache for 24 hours (citation counts update slowly)
- **arXiv**: No caching needed (search results, but respect 3s rate limit)

---

## Common Patterns

### Measuring Open-Source Adoption
1. **npm downloads** (`npm` command) — direct download counts
2. **pypistats** (`pypistats` command) — PyPI download time series
3. **ecosyste.ms** (`ecosystems` command) — `dependent_packages_count` and `dependent_repos_count` show how many projects depend on a package
4. **PyPI metadata** (`pypi` command) — version history, classifiers, project URLs

### Measuring Research Impact
1. **OpenAlex search** (`openalex --search`) — find works by topic
2. **OpenAlex by DOI** (`openalex --doi`) — get citation count for a specific paper
3. **OpenAlex citing works** — `filter=cites:W123456` to find papers citing a work
4. **arXiv search** (`arxiv --search`) — find preprints by topic/author

### Combining Metrics
For a comprehensive adoption profile, query multiple APIs:
```bash
# npm package adoption
python adoption_metrics.py npm express --period last-month
python adoption_metrics.py ecosystems npm express

# PyPI package adoption
python adoption_metrics.py pypistats requests --endpoint recent
python adoption_metrics.py ecosystems pypi requests

# Research impact
python adoption_metrics.py openalex --doi "10.1038/nature12345"
python adoption_metrics.py arxiv --search "all:gene editing"
```
