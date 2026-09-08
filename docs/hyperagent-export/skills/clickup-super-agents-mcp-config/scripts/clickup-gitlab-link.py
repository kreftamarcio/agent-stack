#!/usr/bin/env python3
"""Generate suggested GitLab branch names and commit messages for a ClickUp task.

The GitLab ↔ ClickUp integration automatically associates GitLab activity with
tasks when a valid ClickUp task ID is included in the branch name, commit message,
or MR title/description. This script generates those strings from a task ID.

Usage:
  python3 clickup-gitlab-link.py TASK_ID [task_title]

  TASK_ID      The ClickUp task ID (e.g., #ABC1234 or ABC1234)
  task_title   Optional: the task title for a human-readable branch name

Examples:
  python3 clickup-gitlab-link.py ABC1234 "Fix login bug"
  python3 clickup-gitlab-link.py ABC1234
"""
import sys
import json
import re


def sanitize_title(title: str) -> str:
    """Convert a task title to a branch-safe slug."""
    if not title:
        return ""
    slug = title.lower().strip()
    slug = re.sub(r"[^a-z0-9]+", "-", slug)
    slug = slug.strip("-")
    # Truncate to reasonable length for branch names
    return slug[:60]


def generate_links(task_id: str, task_title: str = ""):
    # Strip leading '#' if present
    clean_id = task_id.lstrip("#")

    links = {
        "task_id": clean_id,
        "task_id_with_hash": f"#{clean_id}",
    }

    if task_title:
        slug = sanitize_title(task_title)
        links["branch_name"] = f"{clean_id}-{slug}"
        links["commit_message"] = f"#{clean_id} {task_title}"
        links["mr_title"] = f"#{clean_id} {task_title}"
    else:
        links["branch_name"] = f"{clean_id}-feature"
        links["commit_message"] = f"#{clean_id}"
        links["mr_title"] = f"#{clean_id}"

    links["notes"] = (
        "Include the ClickUp task ID (#" + clean_id + ") in your branch name, "
        "commit message, or MR title/description to automatically link GitLab "
        "activity to this ClickUp task. The task must be in a Space linked to "
        "a GitLab project."
    )

    return links


def main():
    task_id = sys.argv[1] if len(sys.argv) > 1 else None
    task_title = sys.argv[2] if len(sys.argv) > 2 else ""

    if not task_id:
        print(json.dumps({"error": "TASK_ID argument required"}))
        return

    result = generate_links(task_id, task_title)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()