#!/usr/bin/env python3
"""
Unified ATS Job Board Fetcher

Fetches public, no-auth job postings from 11 major ATS platforms and
normalizes them to a common schema. No API keys required for any platform.

Usage:
    python fetch_ats_jobs.py --platform greenhouse --slug greenhouse
    python fetch_ats_jobs.py --platform lever --slug leverdemo
    python fetch_ats_jobs.py --platform ashby --slug Ashby --include-compensation
    python fetch_ats_jobs.py --platform workable --slug huggingface --include-details
    python fetch_ats_jobs.py --platform smartrecruiters --slug smartrecruiters
    python fetch_ats_jobs.py --platform recruitee --slug yourcompany
    python fetch_ats_jobs.py --platform personio --slug personio --language en
    python fetch_ats_jobs.py --platform breezy --slug the-asprey-group --verbose
    python fetch_ats_jobs.py --platform teamtailor --slug polestar
    python fetch_ats_jobs.py --platform workday --tenant nvidia --shard wd5 --site NVIDIAExternalCareerSite
    python fetch_ats_jobs.py --platform bamboohr --slug fullbay --include-details
"""
import argparse
import json
import sys
from datetime import datetime, timezone

try:
    import requests
except ImportError:
    print(json.dumps({"error": "requests library not installed. Run: pip install requests"}))
    sys.exit(1)

try:
    from xml.etree import ElementTree as ET
except ImportError:
    ET = None


def safe_get(d, *keys, default=None):
    for k in keys:
        if d is None:
            return default
        d = d.get(k) if isinstance(d, dict) else None
    return d if d is not None else default


def parse_date(dt_str):
    if not dt_str:
        return None
    if isinstance(dt_str, (int, float)):
        if dt_str > 1e12:
            dt_str = dt_str / 1000
        try:
            return datetime.fromtimestamp(dt_str, tz=timezone.utc).isoformat()
        except Exception:
            return str(dt_str)
    if isinstance(dt_str, str):
        if " UTC" in dt_str and "T" not in dt_str:
            dt_str = dt_str.replace(" UTC", "Z").replace(" ", "T")
        if len(dt_str) >= 5 and (dt_str[-5:].startswith("+") or dt_str[-5:].startswith("-")):
            if ":" not in dt_str[-5:]:
                dt_str = dt_str[:-2] + ":" + dt_str[-2:]
        return dt_str
    return str(dt_str)


def normalize_job(source, source_id, title, url, location=None, description=None,
                  posted_at=None, remote=None, salary=None, department=None,
                  employment_type=None, apply_url=None, raw=None):
    return {
        "source": source, "source_id": str(source_id) if source_id else None,
        "title": title, "url": url, "location": location,
        "description": description, "posted_at": parse_date(posted_at),
        "remote": remote, "salary": salary, "department": department,
        "employment_type": employment_type, "apply_url": apply_url, "raw": raw,
    }


def fetch_greenhouse(slug, include_details=False, **kw):
    base = f"https://boards-api.greenhouse.io/v1/boards/{slug}"
    params = {"content": "true"} if include_details else {}
    resp = requests.get(f"{base}/jobs", params=params, timeout=30)
    if resp.status_code == 404:
        return {"error": f"Greenhouse board '{slug}' not found (404)", "jobs": []}
    resp.raise_for_status()
    jobs = []
    for j in resp.json().get("jobs", []):
        if j.get("internal_job_id") is None:
            continue
        jobs.append(normalize_job("greenhouse", j.get("id"), j.get("title"),
            j.get("absolute_url"), safe_get(j, "location", "name"),
            j.get("content") if include_details else None, j.get("updated_at"),
            department=safe_get(j, "departments", 0, "name") if j.get("departments") else None))
    return {"platform": "greenhouse", "slug": slug, "total": len(jobs), "jobs": jobs}


def fetch_lever(slug, include_details=True, **kw):
    base = f"https://api.lever.co/v0/postings/{slug}"
    jobs, skip, limit = [], 0, 100
    while True:
        resp = requests.get(base, params={"skip": skip, "limit": limit, "mode": "json"}, timeout=30)
        if resp.status_code == 404:
            return {"error": f"Lever site '{slug}' not found (404)", "jobs": []}
        resp.raise_for_status()
        batch = resp.json()
        if not batch:
            break
        for j in batch:
            jobs.append(normalize_job("lever", j.get("id"), j.get("text"),
                j.get("hostedUrl"), safe_get(j, "categories", "location"),
                j.get("description") if include_details else None, j.get("createdAt"),
                safe_get(j, "workplaceType"), j.get("salaryRange") if include_details else None,
                safe_get(j, "categories", "team"), apply_url=j.get("applyUrl")))
        if len(batch) < limit:
            break
        skip += limit
    return {"platform": "lever", "slug": slug, "total": len(jobs), "jobs": jobs}


def fetch_ashby(slug, include_compensation=False, **kw):
    url = f"https://api.ashbyhq.com/posting-api/job-board/{slug}"
    params = {"includeCompensation": "true"} if include_compensation else {}
    resp = requests.get(url, params=params, timeout=30)
    if resp.status_code == 404:
        return {"error": f"Ashby board '{slug}' not found (404)", "jobs": []}
    resp.raise_for_status()
    jobs = []
    for j in resp.json().get("jobs", []):
        if j.get("isListed") is False:
            continue
        jobs.append(normalize_job("ashby",
            j.get("jobUrl", "").rstrip("/").split("/")[-1] if j.get("jobUrl") else None,
            j.get("title"), j.get("jobUrl"), j.get("location"), j.get("descriptionHtml"),
            j.get("publishedAt"), j.get("isRemote"),
            j.get("compensation") if include_compensation else None,
            j.get("department"), j.get("employmentType"), j.get("applyUrl")))
    return {"platform": "ashby", "slug": slug, "total": len(jobs), "jobs": jobs}


def fetch_workable(slug, include_details=False, **kw):
    url = f"https://www.workable.com/api/accounts/{slug}"
    params = {"details": "true"} if include_details else {}
    resp = requests.get(url, params=params, timeout=30)
    if resp.status_code == 404:
        return {"error": f"Workable account '{slug}' not found (404)", "jobs": []}
    resp.raise_for_status()
    data = resp.json()
    raw_jobs = data.get("jobs", []) if isinstance(data, dict) else (data if isinstance(data, list) else [])
    jobs = []
    for j in raw_jobs:
        loc_parts = [j.get("city"), j.get("state"), j.get("country")]
        location_str = ", ".join(p for p in loc_parts if p)
        remote = j.get("workplace_type") or j.get("telecommuting")
        jobs.append(normalize_job("workable", j.get("shortcode") or j.get("id"),
            j.get("title"), j.get("url") or j.get("shortlink"), location_str or None,
            j.get("description") if include_details else None,
            j.get("published_on") or j.get("created_at"), remote,
            j.get("department"), j.get("employment_type"), j.get("application_url")))
    return {"platform": "workable", "slug": slug, "total": len(jobs), "jobs": jobs}


def fetch_smartrecruiters(slug, include_details=False, **kw):
    base = f"https://api.smartrecruiters.com/v1/companies/{slug}/postings"
    jobs, offset, limit = [], 0, 100
    total_found = None
    while True:
        resp = requests.get(base, params={"limit": limit, "offset": offset}, timeout=30)
        resp.raise_for_status()
        data = resp.json()
        total_found = data.get("totalFound", 0)
        content = data.get("content", [])
        if not content:
            break
        for p in content:
            job = normalize_job("smartrecruiters", p.get("id"), p.get("name"),
                p.get("ref"), safe_get(p, "location", "city"), None,
                p.get("releasedDate"), safe_get(p, "location", "remote"),
                None, safe_get(p, "department", "label"),
                safe_get(p, "typeOfEmployment", "label"))
            if include_details and p.get("ref"):
                try:
                    dr = requests.get(p["ref"], timeout=30)
                    if dr.status_code == 200:
                        d = dr.json()
                        job["description"] = safe_get(d, "jobAd", "sections", "jobDescription", "text")
                        job["url"] = d.get("postingUrl") or job["url"]
                        job["apply_url"] = d.get("applyUrl")
                        job["salary"] = d.get("compensation")
                except Exception:
                    pass
            jobs.append(job)
        offset += limit
        if offset >= total_found:
            break
    if total_found == 0 and not jobs:
        return {"platform": "smartrecruiters", "slug": slug, "total": 0,
                "warning": "totalFound=0 — slug may be invalid (SmartRecruiters returns 200 for unknown slugs)", "jobs": []}
    return {"platform": "smartrecruiters", "slug": slug, "total": len(jobs), "jobs": jobs}


def fetch_recruitee(slug, include_details=True, **kw):
    base = f"https://{slug}.recruitee.com/api/offers/"
    resp = requests.get(base, timeout=30)
    if resp.status_code == 404:
        return {"error": f"Recruitee company '{slug}' not found (404)", "jobs": []}
    resp.raise_for_status()
    jobs = []
    for o in resp.json().get("offers", []):
        jobs.append(normalize_job("recruitee", o.get("id"), o.get("title"),
            o.get("careers_url"), safe_get(o, "locations", 0, "city") if o.get("locations") else None,
            o.get("description") if include_details else None, o.get("published_at"),
            o.get("remote"), o.get("salary") if include_details else None,
            o.get("department"), o.get("employment_type_code"), o.get("careers_apply_url")))
    return {"platform": "recruitee", "slug": slug, "total": len(jobs), "jobs": jobs}


def fetch_personio(slug, language="en", include_details=True, **kw):
    if ET is None:
        return {"error": "xml.etree.ElementTree not available", "jobs": []}
    url = f"https://{slug}.jobs.personio.de/xml"
    resp = requests.get(url, params={"language": language}, timeout=30)
    if resp.status_code == 404:
        return {"error": f"Personio company '{slug}' not found (404)", "jobs": []}
    resp.raise_for_status()
    root = ET.fromstring(resp.content)
    jobs = []
    for pos in root.findall("position"):
        desc_parts = []
        if include_details:
            for jd in pos.findall(".//jobDescription"):
                name = jd.findtext("name", "")
                val = jd.findtext("value", "")
                if val:
                    desc_parts.append(f"## {name}\n{val}")
        jobs.append(normalize_job("personio", pos.findtext("id"), pos.findtext("name"),
            f"https://{slug}.jobs.personio.de/job/{pos.findtext('id')}", pos.findtext("office"),
            "\n\n".join(desc_parts) if include_details else None, pos.findtext("createdAt"),
            None, None, pos.findtext("department"), pos.findtext("employmentType")))
    return {"platform": "personio", "slug": slug, "language": language, "total": len(jobs), "jobs": jobs}


def fetch_breezy(slug, verbose=False, **kw):
    url = f"https://{slug}.breezy.hr/json"
    params = {"verbose": "true"} if verbose else {}
    resp = requests.get(url, params=params, timeout=30, allow_redirects=False)
    if resp.status_code in (301, 302, 303, 307, 308):
        return {"error": f"Breezy slug '{slug}' not found (redirected to marketing site)",
                "redirect": resp.headers.get("Location"), "jobs": []}
    if resp.status_code == 404:
        return {"error": f"Breezy slug '{slug}' not found (404)", "jobs": []}
    if not resp.headers.get("content-type", "").startswith("application/json"):
        return {"error": f"Breezy slug '{slug}' returned non-JSON (likely invalid)", "jobs": []}
    resp.raise_for_status()
    data = resp.json()
    if not isinstance(data, list):
        return {"error": f"Unexpected Breezy payload: expected list, got {type(data).__name__}", "jobs": []}
    jobs = []
    for j in data:
        loc = j.get("location") or {}
        jobs.append(normalize_job("breezy", j.get("id"), j.get("name"), j.get("url"),
            loc.get("name"), j.get("description") if verbose else None,
            j.get("published_date"), loc.get("is_remote"), j.get("salary"),
            j.get("department"), safe_get(j, "type", "name")))
    return {"platform": "breezy", "slug": slug, "total": len(jobs), "jobs": jobs}


def fetch_teamtailor(slug, include_details=True, **kw):
    url = f"https://{slug}.teamtailor.com/jobs.json"
    resp = requests.get(url, timeout=30)
    if resp.status_code == 404:
        return {"error": f"Teamtailor company '{slug}' not found (404)", "jobs": []}
    resp.raise_for_status()
    jobs = []
    for item in resp.json().get("items", []):
        json_ld = item.get("_jobposting") or item.get("_tt_json_ld") or {}
        job_locs = json_ld.get("jobLocation", [])
        addr = {}
        if isinstance(job_locs, list) and job_locs:
            addr = job_locs[0].get("address", {}) if isinstance(job_locs[0], dict) else {}
        elif isinstance(job_locs, dict):
            addr = job_locs.get("address", {})
        loc_str = None
        if addr:
            parts = [addr.get("addressLocality"), addr.get("addressRegion"), addr.get("addressCountry")]
            loc_str = ", ".join(p for p in parts if p)
        if not loc_str and json_ld.get("directLocation"):
            loc_str = json_ld.get("directLocation")
        job = normalize_job("teamtailor", item.get("id"),
            item.get("title") or json_ld.get("title"), item.get("url"), loc_str,
            item.get("content_html") if include_details else None,
            item.get("date_published") or json_ld.get("datePosted") or json_ld.get("datePublished"))
        if json_ld:
            job["raw"] = json_ld
        jobs.append(job)
    return {"platform": "teamtailor", "slug": slug, "total": len(jobs), "jobs": jobs}


def fetch_workday(tenant, shard, site, include_details=False, **kw):
    base = f"https://{tenant}.{shard}.myworkdayjobs.com/wday/cxs/{tenant}/{site}"
    jobs, offset, limit = [], 0, 20
    total = None
    headers = {"Content-Type": "application/json", "Accept": "application/json", "Accept-Language": "en-US"}
    while True:
        payload = {"appliedFacets": {}, "limit": limit, "offset": offset, "searchText": ""}
        resp = requests.post(f"{base}/jobs", json=payload, headers=headers, timeout=30)
        if resp.status_code == 404:
            return {"error": f"Workday tenant/site '{tenant}/{site}' not found (404)", "jobs": []}
        resp.raise_for_status()
        data = resp.json()
        total = data.get("total", 0)
        postings = data.get("jobPostings", [])
        if not postings:
            break
        for p in postings:
            slug_path = p.get("externalPath", "").rsplit("/", 1)[-1]
            job = normalize_job("workday", p.get("bulletFields", [None])[0] or slug_path,
                p.get("title"), f"https://{tenant}.{shard}.myworkdayjobs.com/en-US/{site}{p.get('externalPath', '')}",
                p.get("locationsText"), None, p.get("postedOn"), p.get("remoteType"),
                None, None, p.get("timeType"))
            if include_details and slug_path:
                try:
                    dr = requests.get(f"{base}/job/{slug_path}", headers={"Accept": "application/json"}, timeout=30)
                    if dr.status_code == 200:
                        info = dr.json().get("jobPostingInfo", {})
                        job["description"] = info.get("jobDescription")
                        job["posted_at"] = info.get("startDate")
                        job["location"] = info.get("location")
                        job["source_id"] = info.get("jobReqId") or info.get("jobPostingId") or job["source_id"]
                except Exception:
                    pass
            jobs.append(job)
        offset += limit
        if offset >= total:
            break
    return {"platform": "workday", "tenant": tenant, "shard": shard, "site": site, "total": len(jobs), "jobs": jobs}


def fetch_bamboohr(slug, include_details=False, user_agent=None, **kw):
    base = f"https://{slug}.bamboohr.com/careers"
    headers = {"User-Agent": user_agent} if user_agent else {}
    try:
        ir = requests.get(f"{base}/company-info", headers=headers, timeout=30)
        if ir.status_code == 404:
            return {"error": f"BambooHR tenant '{slug}' not found (404)", "jobs": []}
        if ir.status_code == 403:
            return {"error": f"BambooHR blocked by Cloudflare (403). Try --user-agent.", "jobs": []}
    except Exception as e:
        return {"error": f"BambooHR validation failed: {str(e)}", "jobs": []}
    resp = requests.get(f"{base}/list", headers=headers, timeout=30)
    if resp.status_code == 403:
        return {"error": f"BambooHR blocked by Cloudflare (403). Try --user-agent.", "jobs": []}
    if resp.status_code == 404:
        return {"error": f"BambooHR careers not found for '{slug}' (404)", "jobs": []}
    ct = resp.headers.get("content-type", "")
    if "text/html" in ct or resp.text.strip().startswith("<"):
        return {"error": f"BambooHR tenant '{slug}' returned HTML (private/gated).", "jobs": []}
    resp.raise_for_status()
    data = resp.json()
    raw_jobs = data if isinstance(data, list) else data.get("jobs", data.get("result", []))
    jobs = []
    for j in raw_jobs:
        ats_loc = j.get("atsLocation") or {}
        loc_parts = [ats_loc.get("city"), ats_loc.get("state") or ats_loc.get("province"), ats_loc.get("country")]
        loc_str = ", ".join(p for p in loc_parts if p)
        job = normalize_job("bamboohr", str(j.get("id") or j.get("jobOpeningId") or ""),
            j.get("jobOpeningName") or j.get("title"), f"https://{slug}.bamboohr.com/careers/{j.get('id', '')}",
            loc_str or None, None, None, None, None,
            j.get("departmentLabel") or j.get("department"), j.get("employmentStatusLabel") or j.get("employmentType"))
        if include_details and j.get("id"):
            try:
                dr = requests.get(f"{base}/{j['id']}/detail", headers=headers, timeout=30)
                if dr.status_code == 200:
                    info = dr.json().get("jobOpening", dr.json())
                    job["description"] = info.get("description")
                    job["posted_at"] = info.get("datePosted")
                    job["salary"] = info.get("compensation")
            except Exception:
                pass
        jobs.append(job)
    return {"platform": "bamboohr", "slug": slug, "total": len(jobs), "jobs": jobs}


FETCHERS = {
    "greenhouse": fetch_greenhouse, "lever": fetch_lever, "ashby": fetch_ashby,
    "workable": fetch_workable, "smartrecruiters": fetch_smartrecruiters,
    "recruitee": fetch_recruitee, "personio": fetch_personio, "breezy": fetch_breezy,
    "teamtailor": fetch_teamtailor, "workday": fetch_workday, "bamboohr": fetch_bamboohr,
}

BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"


def main():
    parser = argparse.ArgumentParser(description="Fetch public job postings from ATS platforms")
    parser.add_argument("--platform", required=True, choices=list(FETCHERS.keys()))
    parser.add_argument("--slug", help="Company slug/subdomain")
    parser.add_argument("--tenant", help="Workday tenant name")
    parser.add_argument("--shard", help="Workday shard (e.g., wd5)")
    parser.add_argument("--site", help="Workday career site name")
    parser.add_argument("--include-details", action="store_true", help="Fetch full job descriptions")
    parser.add_argument("--include-compensation", action="store_true", help="Include salary data (Ashby)")
    parser.add_argument("--verbose", action="store_true", help="Verbose mode (Breezy: include descriptions)")
    parser.add_argument("--language", default="en", help="Language code (Personio)")
    parser.add_argument("--user-agent", default=None, help="Custom User-Agent (BambooHR)")
    args = parser.parse_args()

    fetcher = FETCHERS[args.platform]
    if args.platform == "workday":
        if not all([args.tenant, args.shard, args.site]):
            print(json.dumps({"error": "Workday requires --tenant, --shard, and --site"}))
            sys.exit(1)
        kw = {"tenant": args.tenant, "shard": args.shard, "site": args.site, "include_details": args.include_details}
    else:
        if not args.slug:
            print(json.dumps({"error": f"Platform '{args.platform}' requires --slug"}))
            sys.exit(1)
        kw = {"slug": args.slug}
        if args.platform in ("greenhouse", "workable", "smartrecruiters", "recruitee", "teamtailor", "bamboohr"):
            kw["include_details"] = args.include_details
        if args.platform == "ashby":
            kw["include_compensation"] = args.include_compensation
        if args.platform == "personio":
            kw["language"] = args.language
        if args.platform == "breezy":
            kw["verbose"] = args.verbose
        if args.platform == "bamboohr":
            kw["user_agent"] = args.user_agent or BROWSER_UA

    try:
        result = fetcher(**kw)
        print(json.dumps(result, indent=2, default=str, ensure_ascii=False))
    except requests.exceptions.ConnectionError as e:
        print(json.dumps({"error": f"Connection error: {str(e)}", "platform": args.platform}))
        sys.exit(1)
    except requests.exceptions.Timeout:
        print(json.dumps({"error": "Request timed out", "platform": args.platform}))
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": f"Unexpected error: {str(e)}", "platform": args.platform}))
        sys.exit(1)


if __name__ == "__main__":
    main()