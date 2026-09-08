#!/usr/bin/env python3
"""Eixo 1 — sondagem de endpoints públicos de ATS.

Regras: uma chamada por endpoint, sem login, User-Agent identificável,
registro de timestamp UTC, status, content-type, bytes e trecho do payload.
Corpos completos salvos em evidence/eixo1/<nome>.body para auditoria.
"""
import json
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import requests

UA = "Q1Digital-JobsResearchProbe/0.1 (+https://q1digital.com.br)"
OUT = Path(__file__).parent
TIMEOUT = 30
NF = "q1-does-not-exist-7f3a"  # slug propositalmente inexistente

session = requests.Session()
session.headers.update({"User-Agent": UA, "Accept": "application/json, application/xml;q=0.9, */*;q=0.8"})


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def excerpt(text, n=400):
    return re.sub(r"\s+", " ", text)[:n]


def probe(name, method, url, json_body=None, headers=None, extract=None):
    rec = {"name": name, "method": method, "url": url, "verified_at_utc": now()}
    t0 = time.time()
    try:
        r = session.request(method, url, json=json_body, headers=headers or {}, timeout=TIMEOUT, allow_redirects=True)
        rec.update(
            status=r.status_code,
            content_type=r.headers.get("content-type"),
            bytes=len(r.content),
            elapsed_s=round(time.time() - t0, 3),
            final_url=r.url if r.url != url else None,
            excerpt=excerpt(r.text),
        )
        (OUT / f"{name}.body").write_bytes(r.content)
        if extract:
            try:
                rec["extract"] = extract(r)
            except Exception as e:  # noqa: BLE001
                rec["extract_error"] = f"{type(e).__name__}: {e}"
    except Exception as e:  # noqa: BLE001
        rec.update(error=f"{type(e).__name__}: {e}", elapsed_s=round(time.time() - t0, 3))
    return rec


def find_keys(obj, needles, path="", found=None):
    """Percorre o JSON e devolve caminhos cujas chaves contenham os termos."""
    if found is None:
        found = set()
    if isinstance(obj, dict):
        for k, v in obj.items():
            p = f"{path}.{k}" if path else k
            if any(n in k.lower() for n in needles):
                found.add(p)
            find_keys(v, needles, p, found)
    elif isinstance(obj, list) and obj:
        find_keys(obj[0], needles, path + "[0]", found)
    return sorted(found)


PAY = ("pay", "salary", "compensation", "wage", "remuner")


# ---------- extratores por provedor ----------
def x_greenhouse(r):
    d = r.json()
    jobs = d.get("jobs", [])
    j0 = jobs[0] if jobs else {}
    return {
        "meta_total": d.get("meta", {}).get("total"),
        "jobs_len": len(jobs),
        "job0_keys": sorted(j0.keys()),
        "has_content_field": "content" in j0,
        "content_len_job0": len(j0.get("content", "") or ""),
        "updated_at_sample": j0.get("updated_at"),
        "first_published_sample": j0.get("first_published"),
        "pay_like_keys": find_keys(d, PAY),
        "location_sample": (j0.get("location") or {}).get("name"),
    }


def x_lever(r):
    d = r.json()
    if isinstance(d, dict):
        return {"type": "dict", "keys": sorted(d.keys())}
    j0 = d[0] if d else {}
    return {
        "postings_len": len(d),
        "job0_keys": sorted(j0.keys()),
        "createdAt_sample": j0.get("createdAt"),
        "createdAt_type": type(j0.get("createdAt")).__name__,
        "has_descriptionPlain": "descriptionPlain" in j0,
        "has_description_html": "description" in j0,
        "salaryRange_sample": j0.get("salaryRange"),
        "pay_like_keys": find_keys(d, PAY),
        "workplaceType_sample": j0.get("workplaceType"),
        "categories_sample": j0.get("categories"),
    }


def x_ashby(r):
    d = r.json()
    jobs = d.get("jobs", [])
    j0 = jobs[0] if jobs else {}
    return {
        "top_keys": sorted(d.keys()),
        "jobs_len": len(jobs),
        "isListed_false_count": sum(1 for j in jobs if j.get("isListed") is False),
        "isListed_true_count": sum(1 for j in jobs if j.get("isListed") is True),
        "job0_keys": sorted(j0.keys()),
        "publishedAt_sample": j0.get("publishedAt"),
        "has_descriptionHtml": "descriptionHtml" in j0,
        "has_descriptionPlain": "descriptionPlain" in j0,
        "compensation_present_count": sum(1 for j in jobs if j.get("compensation")),
        "compensation_sample": (j0.get("compensation") or {}),
        "pay_like_keys": find_keys(d, PAY),
        "isRemote_sample": j0.get("isRemote"),
        "location_sample": j0.get("location"),
    }


def x_workable_widget(r):
    d = r.json()
    jobs = d.get("jobs", []) if isinstance(d, dict) else []
    j0 = jobs[0] if jobs else {}
    return {
        "top_keys": sorted(d.keys()) if isinstance(d, dict) else type(d).__name__,
        "jobs_len": len(jobs),
        "job0_keys": sorted(j0.keys()),
        "has_description": "description" in j0,
        "published_on_sample": j0.get("published_on"),
        "pay_like_keys": find_keys(d, PAY),
        "telecommuting_sample": j0.get("telecommuting"),
    }


def x_workable_v3(r):
    d = r.json()
    results = d.get("results", []) if isinstance(d, dict) else []
    j0 = results[0] if results else {}
    return {
        "top_keys": sorted(d.keys()) if isinstance(d, dict) else type(d).__name__,
        "total": d.get("total") if isinstance(d, dict) else None,
        "nextPage": d.get("nextPage") if isinstance(d, dict) else None,
        "results_len": len(results),
        "job0_keys": sorted(j0.keys()),
        "has_description": "description" in j0,
        "published_sample": j0.get("published"),
        "pay_like_keys": find_keys(d, PAY),
        "remote_sample": j0.get("remote"),
    }


def x_smartrecruiters_list(r):
    d = r.json()
    content = d.get("content", []) if isinstance(d, dict) else []
    j0 = content[0] if content else {}
    return {
        "top_keys": sorted(d.keys()) if isinstance(d, dict) else type(d).__name__,
        "totalFound": d.get("totalFound") if isinstance(d, dict) else None,
        "offset": d.get("offset") if isinstance(d, dict) else None,
        "limit": d.get("limit") if isinstance(d, dict) else None,
        "content_len": len(content),
        "job0_keys": sorted(j0.keys()),
        "job0_id": j0.get("id"),
        "releasedDate_sample": j0.get("releasedDate"),
        "has_jobAd_in_listing": "jobAd" in j0,
        "pay_like_keys": find_keys(d, PAY),
        "location_sample": j0.get("location"),
    }


def x_smartrecruiters_detail(r):
    d = r.json()
    sections = (d.get("jobAd") or {}).get("sections", {})
    return {
        "top_keys": sorted(d.keys()),
        "jobAd_sections": sorted(sections.keys()),
        "jobDescription_len": len(((sections.get("jobDescription") or {}).get("text")) or ""),
        "pay_like_keys": find_keys(d, PAY),
        "releasedDate": d.get("releasedDate"),
    }


def x_recruitee(r):
    d = r.json()
    offers = d.get("offers", []) if isinstance(d, dict) else []
    j0 = offers[0] if offers else {}
    return {
        "top_keys": sorted(d.keys()) if isinstance(d, dict) else type(d).__name__,
        "offers_len": len(offers),
        "job0_keys": sorted(j0.keys()),
        "has_description": "description" in j0,
        "created_at_sample": j0.get("created_at"),
        "published_at_sample": j0.get("published_at"),
        "pay_like_keys": find_keys(d, PAY),
        "remote_sample": j0.get("remote"),
    }


def x_xml(r):
    t = r.text
    return {
        "looks_xml": t.lstrip().startswith("<"),
        "position_count": len(re.findall(r"<position>", t)),
        "tags_sample": sorted(set(re.findall(r"<([a-zA-Z_]+)>", t)))[:40],
        "salary_like_tags": sorted({tg for tg in re.findall(r"<([a-zA-Z_]+)>", t) if any(p in tg.lower() for p in PAY)}),
    }


def x_breezy(r):
    d = r.json()
    j0 = d[0] if isinstance(d, list) and d else {}
    return {
        "type": type(d).__name__,
        "len": len(d) if isinstance(d, list) else None,
        "job0_keys": sorted(j0.keys()),
        "has_description": "description" in j0,
        "published_date_sample": j0.get("published_date"),
        "pay_like_keys": find_keys(d, PAY),
    }


def x_bamboohr(r):
    d = r.json()
    res = d.get("result", []) if isinstance(d, dict) else []
    j0 = res[0] if res else {}
    return {
        "top_keys": sorted(d.keys()) if isinstance(d, dict) else type(d).__name__,
        "result_len": len(res),
        "job0_keys": sorted(j0.keys()),
        "has_description": any("desc" in k.lower() for k in j0.keys()),
        "pay_like_keys": find_keys(d, PAY),
    }


def x_workday(r):
    d = r.json()
    jp = d.get("jobPostings", []) if isinstance(d, dict) else []
    j0 = jp[0] if jp else {}
    return {
        "top_keys": sorted(d.keys()) if isinstance(d, dict) else type(d).__name__,
        "total": d.get("total") if isinstance(d, dict) else None,
        "jobPostings_len": len(jp),
        "job0_keys": sorted(j0.keys()),
        "postedOn_sample": j0.get("postedOn"),
        "externalPath_sample": j0.get("externalPath"),
        "has_description_in_listing": any("desc" in k.lower() for k in j0.keys()),
        "pay_like_keys": find_keys(d, PAY),
    }


def x_generic_json(r):
    try:
        d = r.json()
    except Exception:  # noqa: BLE001
        return {"json": False}
    return {"json": True, "type": type(d).__name__, "keys_or_len": sorted(d.keys()) if isinstance(d, dict) else len(d)}


def x_text(r):
    return {"first_lines": r.text.splitlines()[:12]}


# ---------- lista de sondagens ----------
probes = []
A = probes.append

# Greenhouse (Job Board API pública documentada)
A(("gh_gitlab_list", "GET", "https://boards-api.greenhouse.io/v1/boards/gitlab/jobs", None, None, x_greenhouse))
A(("gh_gitlab_list_content", "GET", "https://boards-api.greenhouse.io/v1/boards/gitlab/jobs?content=true", None, None, x_greenhouse))
A(("gh_notfound", "GET", f"https://boards-api.greenhouse.io/v1/boards/{NF}/jobs", None, None, x_generic_json))

# Lever (Postings API pública documentada)
for slug in ("palantir", "zoox", "lever", "plaid"):
    A((f"lever_{slug}", "GET", f"https://api.lever.co/v0/postings/{slug}?mode=json", None, None, x_lever))
A(("lever_notfound", "GET", f"https://api.lever.co/v0/postings/{NF}?mode=json", None, None, x_generic_json))

# Ashby (Public Job Posting API documentada)
A(("ashby_openai_comp", "GET", "https://api.ashbyhq.com/posting-api/job-board/openai?includeCompensation=true", None, None, x_ashby))
A(("ashby_notfound", "GET", f"https://api.ashbyhq.com/posting-api/job-board/{NF}", None, None, x_generic_json))

# Workable
A(("workable_widget_workable", "GET", "https://www.workable.com/api/accounts/workable?details=true", None, None, x_workable_widget))
A(("workable_v3_workable", "POST", "https://apply.workable.com/api/v3/accounts/workable/jobs",
   {"query": "", "location": [], "department": [], "worktype": [], "remote": []},
   {"Content-Type": "application/json", "Accept": "application/json"}, x_workable_v3))
A(("workable_notfound", "GET", f"https://www.workable.com/api/accounts/{NF}?details=true", None, None, x_generic_json))
A(("workable_robots", "GET", "https://apply.workable.com/robots.txt", None, None, x_text))

# SmartRecruiters (Posting API pública)
A(("sr_visa_list", "GET", "https://api.smartrecruiters.com/v1/companies/Visa/postings?limit=10", None, None, x_smartrecruiters_list))
A(("sr_notfound", "GET", f"https://api.smartrecruiters.com/v1/companies/{NF}/postings", None, None, x_smartrecruiters_list))

# Recruitee (Careers Site API)
for slug in ("hotjar", "recruitee"):
    A((f"recruitee_{slug}", "GET", f"https://{slug}.recruitee.com/api/offers/", None, None, x_recruitee))
A(("recruitee_notfound", "GET", f"https://{NF}.recruitee.com/api/offers/", None, None, x_generic_json))

# Personio (feed XML)
A(("personio_personio_xml", "GET", "https://personio.jobs.personio.de/xml", None, None, x_xml))

# Breezy HR (feed JSON da careers page)
A(("breezy_breezy_json", "GET", "https://breezy.breezy.hr/json", None, None, x_breezy))

# BambooHR (careers/list — widget)
A(("bamboohr_bamboohr_list", "GET", "https://bamboohr.bamboohr.com/careers/list", None, None, x_bamboohr))
A(("bamboohr_notfound", "GET", f"https://{NF}.bamboohr.com/careers/list", None, None, x_generic_json))

# Workday (CXS — não documentado)
A(("workday_nvidia_cxs", "POST", "https://nvidia.wd5.myworkdayjobs.com/wday/cxs/nvidia/NVIDIAExternalCareerSite/jobs",
   {"appliedFacets": {}, "limit": 20, "offset": 0, "searchText": ""},
   {"Content-Type": "application/json", "Accept": "application/json"}, x_workday))
A(("workday_robots", "GET", "https://nvidia.wd5.myworkdayjobs.com/robots.txt", None, None, x_text))

# Teamtailor (feed público?)
A(("teamtailor_career_rss", "GET", "https://career.teamtailor.com/jobs.rss", None, None, x_text))

# Armadilha d — colisão de slug entre plataformas
for slug in ("notion", "stripe"):
    A((f"collide_gh_{slug}", "GET", f"https://boards-api.greenhouse.io/v1/boards/{slug}/jobs", None, None, x_generic_json))
    A((f"collide_lever_{slug}", "GET", f"https://api.lever.co/v0/postings/{slug}?mode=json", None, None, x_generic_json))
    A((f"collide_ashby_{slug}", "GET", f"https://api.ashbyhq.com/posting-api/job-board/{slug}", None, None, x_generic_json))

only = set(sys.argv[1:])
results = []
for name, method, url, body, headers, extract in probes:
    if only and name not in only:
        continue
    rec = probe(name, method, url, body, headers, extract)
    results.append(rec)
    st = rec.get("status", rec.get("error"))
    print(f"{rec['verified_at_utc']}  {method:4} {st!s:>4}  {rec.get('bytes', '-')!s:>9}B  {name}  {rec.get('content_type', '')}")
    time.sleep(0.5)

summary_path = OUT / ("summary.json" if not only else f"summary_{'_'.join(sorted(only))[:60]}.json")
existing = []
if summary_path.exists():
    try:
        existing = json.loads(summary_path.read_text())
    except Exception:  # noqa: BLE001
        existing = []
merged = {r["name"]: r for r in existing}
for r in results:
    merged[r["name"]] = r
summary_path.write_text(json.dumps(list(merged.values()), indent=2, ensure_ascii=False))
print(f"\n{len(results)} sondagens; resumo em {summary_path}")
