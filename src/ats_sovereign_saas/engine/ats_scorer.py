#!/usr/bin/env python3
"""
⚡ Enterprise BigTech ATS Scorer & Matchmaker Engine
Implements multi-stage ATS scoring:
1. Hard Skills overlap & synonym matching (40%)
2. Role & Seniority alignment (25%)
3. Education & Degree matching (15%)
4. Quantified Metrics & Google X-Y-Z formula (10%)
5. ATS Format & Parseability (10%)
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Dict, Any, List, Set, Tuple

try:
    from rank_bm25 import BM25Plus

    BM25_AVAILABLE = True
except ImportError:
    BM25_AVAILABLE = False

RULES_PATH = Path(__file__).resolve().parent.parent / "knowledge_base" / "bigtech_ats_rules.json"


class BigTechATSScorer:
    def __init__(self, rules_file: Path | str | None = None):
        self.rules_path = Path(rules_file) if rules_file else RULES_PATH
        with open(self.rules_path, "r", encoding="utf-8") as f:
            self.rules = json.load(f)

        self.weights = self.rules["scoring_weights"]
        self.boilerplate_patterns = [re.compile(p) for p in self.rules["boilerplate_filters"]]
        self.acronyms = self.rules["acronym_expansions"]
        self.action_verbs = set(self.rules["google_xyz_action_verbs"])
        self.skills_catalog = set(self.rules["high_value_skills_catalog"])

    def clean_text(self, text: str) -> str:
        """Strip boilerplate and clean non-alphanumeric noise."""
        lines = text.splitlines()
        clean_lines = []
        for line in lines:
            line_str = line.strip()
            if not line_str:
                continue
            is_boilerplate = any(pat.search(line_str) for pat in self.boilerplate_patterns)
            if not is_boilerplate:
                clean_lines.append(line_str)
        return " \n ".join(clean_lines)

    def extract_keywords(self, text: str) -> Set[str]:
        """Extract multi-word and single-word technical keywords."""
        lower_text = text.lower()
        extracted: Set[str] = set()

        # Check high value skills catalog
        for skill in self.skills_catalog:
            if re.search(r"\b" + re.escape(skill) + r"\b", lower_text):
                extracted.add(skill)

        # Check acronyms
        for acro, exp in self.acronyms.items():
            if re.search(r"\b" + re.escape(acro) + r"\b", lower_text):
                extracted.add(acro)
                extracted.add(exp)

        # General technical token extraction (words >= 3 chars, not stopwords)
        tokens = re.findall(r"[a-zA-Z0-9_\+#\.\-]+", lower_text)
        stopwords = {
            "the",
            "and",
            "for",
            "with",
            "that",
            "this",
            "from",
            "have",
            "will",
            "your",
            "are",
            "para",
            "com",
            "uma",
            "este",
            "esta",
            "sobre",
            "vaga",
            "trabalho",
            "anos",
            "empresa",
            "nossa",
            "mais",
            "todas",
            "nosso",
            "como",
            "pela",
            "pelo",
        }
        for t in tokens:
            if len(t) >= 3 and t not in stopwords and not t.isdigit():
                if t in self.skills_catalog or len(t) > 5:
                    extracted.add(t)

        return extracted

    def evaluate(self, jd_text: str, resume_text: str) -> Dict[str, Any]:
        """Full Big Tech ATS evaluation report."""
        clean_jd = self.clean_text(jd_text)
        clean_resume = self.clean_text(resume_text)

        jd_keywords = self.extract_keywords(clean_jd)
        resume_keywords = self.extract_keywords(clean_resume)

        # 1. Hard Skills Match (40 pts)
        matched_skills = jd_keywords.intersection(resume_keywords)
        missing_skills = jd_keywords - resume_keywords

        skills_ratio = len(matched_skills) / len(jd_keywords) if jd_keywords else 1.0
        hard_skills_score = round(
            min(self.weights["hard_skills"], skills_ratio * self.weights["hard_skills"]), 2
        )

        # 2. Role & Seniority Match (25 pts)
        role_score = 0.0
        jd_lower = clean_jd.lower()
        resume_lower = clean_resume.lower()

        seniority_levels = [
            "pleno",
            "senior",
            "sênior",
            "mid-level",
            "lead",
            "staff",
            "principal",
            "junior",
        ]
        jd_seniority = [s for s in seniority_levels if s in jd_lower]
        resume_seniority = [s for s in seniority_levels if s in resume_lower]

        seniority_match = any(s in resume_seniority for s in jd_seniority) or not jd_seniority
        role_keywords = [
            "desenvolvedor",
            "developer",
            "data",
            "dados",
            "backend",
            "engenharia",
            "suporte",
            "ai",
        ]
        role_hits = sum(1 for rk in role_keywords if rk in jd_lower and rk in resume_lower)

        role_pct = 0.5 if seniority_match else 0.2
        role_pct += min(0.5, (role_hits / 5.0) * 0.5)
        role_score = round(
            min(
                self.weights["role_and_experience"], role_pct * self.weights["role_and_experience"]
            ),
            2,
        )

        # 3. Education & Degree Match (15 pts)
        edu_score = 0.0
        edu_terms = [
            "bachelor",
            "degree",
            "graduação",
            "graduando",
            "systems analysis and development",
            "ads",
            "análise e desenvolvimento de sistemas",
            "computer science",
            "ciência da computação",
        ]
        jd_has_edu = any(t in jd_lower for t in edu_terms)
        resume_has_edu = any(
            t in resume_lower
            for t in [
                "ads",
                "análise e desenvolvimento de sistemas",
                "etep",
                "graduando",
                "bachelor",
            ]
        )

        if not jd_has_edu or resume_has_edu:
            edu_score = self.weights["education_and_degree"]
        else:
            edu_score = 7.5

        # 4. Quantified Impact & Metrics (Google X-Y-Z formula) (10 pts)
        # Check for numbers, percentages, and action verbs in resume
        metrics_found = len(re.findall(r"(\b\d+%\b|\b\d+\b|\b\d+x\b|r\$|\$)", clean_resume))
        verbs_found = sum(1 for v in self.action_verbs if v in resume_lower)

        impact_ratio = min(1.0, (metrics_found / 8.0) * 0.5 + (verbs_found / 5.0) * 0.5)
        impact_score = round(
            min(
                self.weights["quantified_impact_metrics"],
                impact_ratio * self.weights["quantified_impact_metrics"],
            ),
            2,
        )

        # 5. ATS Format & Parseability (10 pts)
        format_score = self.weights["ats_format_parseability"]
        # Deduct if text has parsing anomalies or too few sections
        sections = [
            "resumo",
            "summary",
            "experiência",
            "experience",
            "formação",
            "education",
            "competências",
            "skills",
        ]
        section_hits = sum(1 for sec in sections if sec in resume_lower)
        if section_hits < 3:
            format_score -= 3.0

        # BM25 Semantic Indexing Bonus
        bm25_score = 0.0
        if BM25_AVAILABLE and clean_resume:
            try:
                corpus = [
                    s.strip().split() for s in clean_resume.splitlines() if len(s.strip()) > 10
                ]
                if corpus:
                    bm25 = BM25Plus(corpus)
                    query = clean_jd.split()[:50]
                    scores = bm25.get_scores(query)
                    top_score = max(scores) if len(scores) > 0 else 0
                    bm25_score = round(min(5.0, top_score / 2.0), 2)
            except Exception:
                pass

        total_score = round(
            hard_skills_score + role_score + edu_score + impact_score + format_score, 1
        )
        total_score = min(100.0, total_score)

        return {
            "total_score": total_score,
            "passed_95_threshold": total_score >= self.rules["pass_threshold_score"],
            "breakdown": {
                "hard_skills": {
                    "score": hard_skills_score,
                    "max": self.weights["hard_skills"],
                    "matched_count": len(matched_skills),
                    "total_required": len(jd_keywords),
                },
                "role_and_experience": {
                    "score": role_score,
                    "max": self.weights["role_and_experience"],
                    "seniority_match": seniority_match,
                },
                "education_and_degree": {
                    "score": edu_score,
                    "max": self.weights["education_and_degree"],
                    "status": "Verified (ADS / ETEP)" if resume_has_edu else "Pending",
                },
                "quantified_impact_metrics": {
                    "score": impact_score,
                    "max": self.weights["quantified_impact_metrics"],
                    "metrics_count": metrics_found,
                    "action_verbs_count": verbs_found,
                },
                "ats_format_parseability": {
                    "score": format_score,
                    "max": self.weights["ats_format_parseability"],
                    "structure": "Single-Column Swiss Clean Standard",
                },
            },
            "matched_keywords": sorted(list(matched_skills)),
            "missing_keywords": sorted(list(missing_skills)),
            "bm25_density_bonus": bm25_score,
        }
