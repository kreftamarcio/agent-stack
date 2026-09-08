---
name: public-ats-job-board-apis
title: "Public ATS Job Board APIs (Greenhouse, Lever, Ashby, Workable, SmartRecruiters, Recruitee, Personio, Breezy, Teamtailor, Workday, BambooHR)"
description: "Canonical reference for public, no-auth job-posting endpoints of 11 major applicant tracking systems (Greenhouse, Lever, Ashby, Workable, SmartRecruiters, Recruitee, Personio, Breezy, Teamtailor, Workday, BambooHR). Use when: fetching live job postings from any ATS, building job aggregators, normalizing cross-ATS data. Capabilities: endpoint URLs, auth models, pagination, field quirks, not-found signals."
authType: none
tags: "[\"ats\",\"job-postings\",\"api-integration\",\"data-ingestion\",\"applicant-tracking-system\",\"careers-page-scraper\",\"job-board-scraper\",\"job-feed\",\"greenhouse-api\",\"lever-api\",\"ashby-api\",\"workable-api\",\"smartrecruiters-api\",\"workday-integration\",\"bamboohr-api\",\"recruitment-api\",\"job-vacancy-ingestion\",\"no-auth-endpoints\",\"unauthenticated-endpoints\",\"career-site-crawler\",\"job-listing-schema\",\"open-positions-api\"]"
whenToUse: "When ingesting, normalizing or auditing job postings from company career sites and applicant tracking systems"
isPinned: false
category: "Security & Compliance"
---

# Public ATS Job Board APIs

## Quando Usar (Triggers de Ativação)
- Use esta skill sempre que for necessário consultar vagas públicas em sistemas de ATS (Greenhouse, Lever, Ashby, Workable, SmartRecruiters, etc.) via APIs públicas sem autenticação.


## Quick Reference

| Platform | Endpoint | Method | Pagination | Desc in List? | Salary? | Remote? |
|---|---|---|---|---|---|---|
| Greenhouse | `boards-api.greenhouse.io/v1/boards/{token}/jobs` | GET | None | `?content=true` | detail `?pay_transparency=true` | No |
| Lever | `api.lever.co/v0/postings/{site}` | GET | `skip`/`limit` | Yes | Yes (`salaryRange`) | Yes (`workplaceType`) |
| Ashby | `api.ashbyhq.com/posting-api/job-board/{name}` | GET | None | Yes (`descriptionHtml`) | `?includeCompensation=true` | Yes (`isRemote`) |
| Workable | `www.workable.com/api/accounts/{sub}` | GET | None | `?details=true` | No (in public feed) | Yes (`telecommuting`) |
| SmartRecruiters | `api.smartrecruiters.com/v1/companies/{id}/postings` | GET | `limit`/`offset` | No (detail only) | Yes (detail: `compensation`) | Yes (`location.remote`) |
| Recruitee | `{company}.recruitee.com/api/offers/` | GET | None | Yes (`description`) | Yes (`salary`) | Yes (`remote`/`hybrid`/`on_site`) |
| Personio | `{company}.jobs.personio.de/xml?language={lang}` | GET | None | Yes (CDATA) | No | No |
| Breezy HR | `{company}.breezy.hr/json` | GET | None | `?verbose=true` | Yes (free-text) | Yes (`location.is_remote`) |
| Teamtailor | `{company}.teamtailor.com/jobs.json` | GET | None | Yes (`content_html`) | No | In nested `_jobposting` |
| Workday | `{tenant}.wd{N}.myworkdayjobs.com/wday/cxs/{tenant}/{site}/jobs` | **POST** | `limit`/`offset` (**cap 20**) | No (detail only) | No | Yes (`remoteType`) |
| BambooHR | `{company}.bamboohr.com/careers/list` | GET | None | No (detail only) | Yes (detail) | Yes (detail) |

All platforms: **no auth required** for GET/POST job listing endpoints. BambooHR has Cloudflare bot protection (see quirks).

---

## 1. Greenhouse

**Endpoints:** `GET .../boards/{token}/jobs` · `GET .../boards/{token}/jobs/{id}` · `GET .../boards/{token}/offices` · `GET .../boards/{token}/departments`

**Key params:** `?content=true` (descriptions+departments+offices in list) · `?pay_transparency=true` (salary on detail) · `?questions=true` (application form fields)

**Fields:** `id` (int, job post ID) · `internal_job_id` (null=prospect post, filter these) · `title` · `updated_at` (ISO 8601) · `first_published` (detail only) · `location.name` · `absolute_url` · `content` (HTML, `?content=true`) · `pay_input_ranges` (detail, `?pay_transparency=true`)

**Not-found:** HTTP 404. **Quirks:** No pagination. HTML entities escaped in `content`. Board-level intro/conclusion concatenated into `content`.

---

## 2. Lever

**Endpoints:** `GET api.lever.co/v0/postings/{site}?skip=0&limit=100` · `GET .../postings/{site}/{id}` (EU: `api.eu.lever.co`)

**Filters:** `location`, `commitment`, `team`, `department` (case-sensitive when multiple). `group` = `location`/`commitment`/`team`.

**Fields:** `id` · `text` (title) · `categories.{location,commitment,team,department,allLocations}` · `country` (ISO alpha-2) · `description` (HTML) · `descriptionPlain` · `lists` (requirements/benefits) · `hostedUrl` · `applyUrl` · `workplaceType` (`unspecified`/`on-site`/`remote`/`hybrid`) · `salaryRange` (`{currency,interval,min,max}`) · `salaryDescription`

**Not-found:** HTTP 404. **Quirks:** `createdAt` is epoch **milliseconds** if present (not seconds, not ISO 8601). No total count — paginate until empty. CORS only from company domains. Application POST rate-limited 2/sec (429).

---

## 3. Ashby

**Endpoints:** `GET api.ashbyhq.com/posting-api/job-board/{name}?includeCompensation=true`

**Fields:** `title` · `location` · `secondaryLocations[]` · `department` · `team` · `isListed` (bool — **see quirks**) · `isRemote` · `workplaceType` (`OnSite`/`Remote`/`Hybrid`) · `descriptionHtml` · `descriptionPlain` · `publishedAt` (ISO 8601) · `employmentType` (`FullTime`/`PartTime`/`Intern`/`Contract`/`Temporary`) · `address.postalAddress.{addressLocality,addressRegion,addressCountry}` · `jobUrl` · `applyUrl` · `compensation` (with `includeCompensation=true`: `compensationTierSummary`, `scrapeableCompensationSalarySummary`, `compensationTiers[]`, `summaryComponents[]`)

**Not-found:** HTTP 404. **Quirks:** **`isListed:false` rows included** — filter with `isListed === true` for board-visible jobs only. No pagination. Board name = path segment in `jobs.ashbyhq.com/{name}`.

---

## 4. Workable

**Endpoints (public, no-auth):** `GET www.workable.com/api/accounts/{slug}?details=true` · `GET .../accounts/{slug}/locations` · `GET .../accounts/{slug}/departments`
(Not the auth-required `spi/v3/jobs` endpoint)

**Response:** `{name, description, jobs: [...]}` with flat fields per job.

**Fields:** `shortcode` (ID) · `title` · `url`/`shortlink` · `application_url` · `city`/`state`/`country` (flat, not nested) · `locations[]` (structured) · `telecommuting` (bool) · `workplace_type` (`on_site`/`hybrid`/`remote`) · `published_on` · `created_at` · `department` · `employment_type` · `experience` · `function` · `industry` · `description` (HTML, with `?details=true`)

**Not-found:** HTTP 404. **Quirks:** No pagination. Without `?details=true`, descriptions omitted. `state` field may be a region name, not listing status — use `published_on` to detect live roles. Slug from `apply.workable.com/{slug}/` or `{slug}.workable.com`.

---

## 5. SmartRecruiters

**Endpoints:** `GET api.smartrecruiters.com/v1/companies/{id}/postings` · `GET .../postings/{postingId}`

**Params:** `q` (search) · `limit`/`offset` · `country`/`region`/`city`/`department` · `custom_field.{id}` · `language`

**List fields (thin):** `id` · `uuid` · `name` (title) · `releasedDate` (ISO 8601) · `location.{city,region,country,remote,hybrid,latitude,longitude}` · `department.{id,label}` · `function.label` · `typeOfEmployment.label` · `experienceLevel.{id,label}` · `ref` (detail URL)

**Detail fields:** All list fields + `jobAd.sections.{companyDescription,jobDescription,qualifications,additionalInformation}.{title,text}` · `postingUrl` · `applyUrl` · `compensation.{minimum,maximum,currency,period}` · `active`

**Not-found:** **Returns HTTP 200 with empty `content` array** for unknown slugs — check `totalFound === 0`. **Quirks:** Company ID = slug after `careers.smartrecruiters.com/`. Use `ref` URL for full descriptions.

---

## 6. Recruitee

**Endpoints:** `GET {company}.recruitee.com/api/offers/` · `GET .../api/offers/{id}`

**Params:** `department` (filter) · `tag` (filter)

**Fields:** `id` · `title` · `slug` · `department` · `careers_url` · `careers_apply_url` · `created_at`/`published_at`/`updated_at` (**format: `"YYYY-MM-DD HH:MM:SS UTC"`**) · `description` (HTML) · `requirements` (HTML) · `highlight` (HTML) · `remote`/`on_site`/`hybrid` (bool) · `locations[{city,country,country_code,...}]` · `salary.{min,max,period,currency}` · `employment_type_code` · `tags[]` · `translations` (multi-language)

**Not-found:** HTTP 404. **Quirks:** Dates are NOT ISO 8601. No pagination. `translations` contains localized versions per language code.

---

## 7. Personio

**Endpoint:** `GET {company}.jobs.personio.de/xml?language={lang}` (lang required: `de`/`en`/`fr`/`es`/`nl`/`it`/`pt`)

**XML structure:** `<workzag-jobs><position>...</position></workzag-jobs>`

**Fields:** `id` · `office` (location) · `department` · `recruitingCategory` · `name` (title) · `jobDescriptions/jobDescription[{name,value}]` (CDATA HTML, **random order**) · `employmentType` (`permanent`/`intern`/`trainee`/`freelance`) · `seniority` · `schedule` (`full-time`/`part-time`) · `yearsOfExperience` · `keywords` · `occupation` · `createdAt` (**format: `2016-05-31T12:14:07+0200` — no colon in timezone**)

**Not-found:** Empty XML or 404. **Quirks:** **XML only**. No salary field. No remote field. Job URL: `{company}.jobs.personio.de/job/{id}`. TLS 1.2 required. v2 API requires OAuth — not public.

---

## 8. Breezy HR

**Endpoint:** `GET {company}.breezy.hr/json?verbose=true`

**Fields:** `id` · `name` (title) · `url` · `location.{name,is_remote}` · `company.name` · `department` · `type.name` · `experience.name` · `salary` (free-text string) · `published_date` · `description` (HTML, only with `verbose=true`)

**Not-found:** **No clean 404 — redirects to marketing site.** Detect via HTTP 302 or non-JSON content type. **Quirks:** Must use `verbose=true` for descriptions. No pagination. No public directory of Breezy customers.

---

## 9. Teamtailor

**Endpoint:** `GET {company}.teamtailor.com/jobs.json` (also `/jobs.rss`)

**Response:** JSON Feed format. Each item: `id` · `title` · `url` · `content_html` (full HTML) · `date_published` (ISO 8601) · `_jobposting` (nested schema.org JobPosting)

**Nested `_jobposting`:** `title` · `jobLocation[]` (**array** of `{@type:Place, address:{addressLocality,addressRegion,addressCountry}}`) · `hiringOrganization.name` · `datePosted`

**Not-found:** HTTP 404 or empty `items`. **Quirks:** **Structured data nested in `_jobposting`** — item-level `title` and nested title can disagree. `jobLocation` is an array. Custom domains work (`careers.oatly.com/jobs.json`). Use `/jobs.json` not `/jobs` (CDN may serve HTML). Official API (`api.teamtailor.com/v1/jobs`) needs auth token + `X-Api-Version` header.

---

## 10. Workday

**List endpoint:** `POST {tenant}.wd{N}.myworkdayjobs.com/wday/cxs/{tenant}/{site}/jobs`
```json
{"appliedFacets": {}, "limit": 20, "offset": 0, "searchText": ""}
```

**Detail endpoint:** `GET .../wday/cxs/{tenant}/{site}/job/{slug}` with `Accept: application/json` (slug = last segment of `externalPath`)

**URL components** (extract from any job posting URL): `{tenant}` (company name usually) · `{N}` (shard: wd1/wd3/wd5/wd12 — not guessable) · `{site}` (company-chosen name, free text)

**List fields (thin):** `total` · `jobPostings[].{title,externalPath,locationsText,postedOn,bulletFields[],remoteType,timeType}`

**Detail fields (`jobPostingInfo`):** `title` · `jobReqId` (may be absent) · `jobPostingId` (always present) · `jobDescription` (HTML) · `startDate` (**ISO date — use over `postedOn`**) · `location` (clean string) · `additionalLocations[]` · `timeType` · `jobRequisitionLocation.country.alpha2Code`

**Not-found:** Empty `jobPostings` or 404. **Quirks:** **POST-only** (GET returns nothing). **`limit` silently capped at 20** — `limit:100` returns 200 with empty array, no error. **No CORS.** `postedOn` is relative string (`"Posted 5 Days Ago"`). List is thin — detail call required for description/salary/department. Some tenants use underscores vs hyphens in path. Sitemap at `/siteMap.xml`. **Undocumented** — may change without notice.

---

## 11. BambooHR

**Endpoints:** `GET {company}.bamboohr.com/careers/list` · `GET .../careers/{id}/detail` · `GET .../careers/company-info`

**List fields:** `id` · `jobOpeningName` (title) · `departmentLabel` · `departmentId` · `employmentStatusLabel` · `location.{city,state,province}` (sparse) · `atsLocation.{country,state,province,city}` (more complete)

**Detail fields (`jobOpening`):** `jobOpeningName` · `description` (HTML) · `datePosted` · `compensation` (free-text) · `minimumExperience` · `location`

**Not-found:** 404 on `/careers/company-info`. Gated tenants return HTML login page. **Quirks:** **Cloudflare bot protection** — may get 403/302 without browser-like User-Agent. List omits descriptions/dates/salary — fetch detail per job. No pagination. Not all customers enable public careers. No official public Jobs API — these are internal widget endpoints. Use `atsLocation` over `location` for complete geography.

---

## Cross-Platform Field Mapping

| Field | Greenhouse | Lever | Ashby | Workable | SmartRecruiters | Recruitee | Personio | Breezy | Teamtailor | Workday | BambooHR |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **id** | `id` | `id` | from URL | `shortcode` | `id` | `id` | `id` | `id` | `id` | `jobReqId`/`jobPostingId` | `id` |
| **title** | `title` | `text` | `title` | `title` | `name` | `title` | `name` | `name` | `title` | `title` | `jobOpeningName` |
| **location** | `location.name` | `categories.location` | `location` | `city,state,country` | `location.city` | `locations[0].city` | `office` | `location.name` | `_jobposting.jobLocation[0]` | `location` (detail) | `atsLocation` |
| **description** | `content` | `description` | `descriptionHtml` | `description` | detail `jobAd.sections` | `description` | `jobDescriptions` | `description` (verbose) | `content_html` | detail `jobDescription` | detail `description` |
| **url** | `absolute_url` | `hostedUrl` | `jobUrl` | `url` | `postingUrl` | `careers_url` | constructed | `url` | `url` | constructed | constructed |
| **posted_date** | `first_published` | — | `publishedAt` | `published_on` | `releasedDate` | `published_at` | `createdAt` | `published_date` | `date_published` | detail `startDate` | detail `datePosted` |
| **remote** | — | `workplaceType` | `isRemote` | `telecommuting` | `location.remote` | `remote` | — | `location.is_remote` | nested | `remoteType` | — |
| **salary** | `pay_input_ranges` | `salaryRange` | `compensation` | — | `compensation` | `salary` | — | `salary` | — | — | detail `compensation` |
| **department** | `departments` | `categories.team` | `department` | `department` | `department.label` | `department` | `department` | `department` | nested | — | `departmentLabel` |

## Date Formats

| Platform | Format | Example |
|---|---|---|
| Greenhouse | ISO 8601 | `2016-01-14T10:55:28-05:00` |
| Lever | Epoch ms (if present) | `1577836800000` |
| Ashby | ISO 8601 | `2021-04-30T16:21:55.393+00:00` |
| Workable | Date string | `2026-07-30` |
| SmartRecruiters | ISO 8601 | `2014-02-19T19:36:42.346Z` |
| Recruitee | Custom UTC | `2024-01-15 10:45:33 UTC` |
| Personio | Custom (no colon TZ) | `2016-05-31T12:14:07+0200` |
| Breezy | Timestamp | varies |
| Teamtailor | ISO 8601 | `2024-01-15T10:00:00.000Z` |
| Workday | Relative (list) / ISO (detail) | `"Posted 5 Days Ago"` / `"2026-07-01"` |
| BambooHR | String | varies |

## Not-Found Detection

| Platform | Signal | Check |
|---|---|---|
| Greenhouse / Lever / Ashby / Recruitee | HTTP 404 | Status code |
| Workable | HTTP 404 | Status code |
| SmartRecruiters | **HTTP 200 + empty list** | Check `totalFound === 0` |
| Personio | Empty XML or 404 | Parse XML |
| Breezy | **302 redirect to marketing site** | Check redirect / content type |
| Teamtailor | 404 or empty items | Status + items array |
| Workday | Empty `jobPostings` | Check `total === 0` |
| BambooHR | 403/302 (Cloudflare) or HTML | Status + content type |
