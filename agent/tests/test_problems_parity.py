"""Offline unit tests verifying catalog parity between Python agent and Next.js web app."""

from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

AGENT_SRC = Path(__file__).resolve().parents[1] / "src"
WEB_PROBLEMS = Path(__file__).resolve().parents[2] / "web" / "lib" / "problems.ts"

if str(AGENT_SRC) not in sys.path:
    sys.path.insert(0, str(AGENT_SRC))

from problems import DEFAULT_PROBLEM_ID, PROBLEMS, problem_catalog  # noqa: E402


class TestProblemCatalogParity(unittest.TestCase):
    def test_web_and_agent_problem_ids_and_titles_match(self) -> None:
        ts_source = WEB_PROBLEMS.read_text(encoding="utf-8")
        web_entries = re.findall(
            r"id:\s*'([^']+)'\s*,\s*title:\s*'([^']+)'",
            ts_source,
        )
        self.assertGreaterEqual(len(web_entries), 8)

        web_map = dict(web_entries)
        agent_map = {pid: note.title for pid, note in PROBLEMS.items()}
        self.assertEqual(agent_map, web_map)

    def test_every_problem_has_complete_mentor_notes(self) -> None:
        self.assertIn(DEFAULT_PROBLEM_ID, PROBLEMS)
        for pid, note in PROBLEMS.items():
            with self.subTest(problem_id=pid):
                self.assertEqual(note.id, pid)
                self.assertTrue(note.title.strip())
                self.assertTrue(note.signature.startswith("function "))
                self.assertTrue(note.statement.strip())
                self.assertTrue(note.insight.strip())
                self.assertGreaterEqual(len(note.pitfalls), 2)
                self.assertEqual(len(note.hint_ladder), 3)
                self.assertTrue(note.optimal.strip())

    def test_problem_catalog_contains_all_problems(self) -> None:
        catalog = problem_catalog()
        for pid, note in PROBLEMS.items():
            self.assertIn(pid, catalog)
            self.assertIn(note.title, catalog)


if __name__ == "__main__":
    unittest.main()
