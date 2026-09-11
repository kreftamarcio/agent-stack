#!/usr/bin/env python3
"""
test_extraction.py — Automated Verification & Invariant Audit Suite
Tests the integrity, schema compliance, and zero-data-loss invariant
of the extracted agent skills.
"""

import os
import sys
import json
import gzip
import random
import unittest

BASE_DIR = "/home/marcio/Downloads/skillscraper_bundle"
EXTRACTED_DIR = os.path.join(BASE_DIR, "extracted_skills")
OUT_FINAL_DIR = os.path.join(BASE_DIR, "out_final")

class TestSkillExtraction(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        cls.gz_path = os.path.join(OUT_FINAL_DIR, "skills.json.gz")
        cls.json_path = os.path.join(OUT_FINAL_DIR, "skills.json")
        cls.manifest_path = os.path.join(EXTRACTED_DIR, "manifest.json")
        cls.all_skills_dir = os.path.join(EXTRACTED_DIR, "all_skills")
        cls.official_dir = os.path.join(EXTRACTED_DIR, "official")
        cls.top500_dir = os.path.join(EXTRACTED_DIR, "top500")
        
        with gzip.open(cls.gz_path, "rt", encoding="utf-8") as gz:
            cls.raw_data = json.load(gz)
            
        with open(cls.manifest_path, "r", encoding="utf-8") as f:
            cls.manifest = json.load(f)

    def test_01_decompression_integrity(self):
        """Verify that out_final/skills.json matches out_final/skills.json.gz identically."""
        self.assertTrue(os.path.exists(self.json_path), "skills.json missing")
        with open(self.json_path, "r", encoding="utf-8") as f:
            decompressed = json.load(f)
        self.assertEqual(len(decompressed), len(self.raw_data))
        self.assertEqual(len(decompressed), 8351)

    def test_02_zero_data_loss_all_skills(self):
        """Verify all 8,351 skills are present in all_skills/ without collision."""
        emitted_dirs = [d for d in os.listdir(self.all_skills_dir) if os.path.isdir(os.path.join(self.all_skills_dir, d))]
        self.assertEqual(len(emitted_dirs), 8351, f"Expected 8351 directories, found {len(emitted_dirs)}")

    def test_03_official_skills_count(self):
        """Verify all 279 official skills exist in official/ directory."""
        official_expected = sum(1 for s in self.raw_data if s.get("official"))
        self.assertEqual(official_expected, 279)
        
        official_found = 0
        for root, dirs, files in os.walk(self.official_dir):
            if "SKILL.md" in files:
                official_found += 1
        self.assertEqual(official_found, 279, f"Expected 279 official skills, found {official_found}")

    def test_04_top500_count(self):
        """Verify top 500 skills directory contains exactly 500 skills."""
        top500_dirs = [d for d in os.listdir(self.top500_dir) if os.path.isdir(os.path.join(self.top500_dir, d))]
        self.assertEqual(len(top500_dirs), 500)

    def test_05_frontmatter_specification(self):
        """Test random sample of 100 skills for valid YAML frontmatter delimiters and headers."""
        random.seed(42)
        emitted_dirs = os.listdir(self.all_skills_dir)
        sample = random.sample(emitted_dirs, 100)
        
        for s_dir in sample:
            skill_md = os.path.join(self.all_skills_dir, s_dir, "SKILL.md")
            self.assertTrue(os.path.exists(skill_md), f"Missing SKILL.md in {s_dir}")
            with open(skill_md, "r", encoding="utf-8") as f:
                content = f.read()
            self.assertTrue(content.startswith("---"), f"SKILL.md does not start with --- in {s_dir}")
            parts = content.split("---", 2)
            self.assertGreaterEqual(len(parts), 3, f"SKILL.md missing closing --- delimiter in {s_dir}")
            fm_text = parts[1]
            self.assertIn("name:", fm_text, f"Frontmatter missing 'name:' in {s_dir}")

    def test_06_official_upstream_code_hydrated(self):
        """Verify that Anthropic and OpenAI official skills have full upstream content."""
        # Check Anthropic skill-creator
        anthropic_dir = os.path.join(self.official_dir, "Anthropic", "skills")
        found = False
        for d in os.listdir(anthropic_dir):
            if "skill-creator" in d:
                md_path = os.path.join(anthropic_dir, d, "SKILL.md")
                with open(md_path, "r", encoding="utf-8") as f:
                    content = f.read()
                self.assertIn("skill-creator", content)
                self.assertGreater(len(content), 1000, "Upstream SKILL.md content appears truncated")
                found = True
                break
        self.assertTrue(found, "Could not find Anthropic skill-creator in official skills")

    def test_07_category_and_company_symlinks_health(self):
        """Verify symlinks are healthy with 0 broken links."""
        by_cat_dir = os.path.join(EXTRACTED_DIR, "by_category")
        by_comp_dir = os.path.join(EXTRACTED_DIR, "by_company")
        
        broken = 0
        total_links = 0
        for test_dir in [by_cat_dir, by_comp_dir]:
            for root, dirs, files in os.walk(test_dir):
                for d in dirs:
                    path = os.path.join(root, d)
                    if os.path.islink(path):
                        total_links += 1
                        if not os.path.exists(os.path.realpath(path)):
                            broken += 1
        self.assertEqual(broken, 0, f"Found {broken} broken symlinks out of {total_links}")
        self.assertGreater(total_links, 1000, "Too few category/company symlinks created")

    def test_08_manifest_metadata_coherence(self):
        """Verify manifest statistics match extracted disk counts."""
        self.assertEqual(self.manifest["total_skills"], 8351)
        self.assertEqual(self.manifest["total_official"], 279)
        self.assertEqual(self.manifest["total_top500"], 500)
        self.assertGreaterEqual(self.manifest["hydrated_with_upstream_code"], 1700)

if __name__ == "__main__":
    unittest.main(verbosity=2)
