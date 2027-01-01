import unittest

import audit


class EvaluationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = list(audit.evaluate())

    def test_reproduce_checked_in_report(self):
        expected = (audit.HERE / "REPORT.md").read_text(encoding="utf-8")
        self.assertEqual(audit.report(self.rows), expected)

    def test_equal_totals_can_hide_a_regression(self):
        # Simulate a fix and a new miss in different conversations.
        rows = [row.copy() for row in self.rows]
        rows[0].update(saved=0, current=1)
        rows[1].update(saved=1, current=0)
        summary = audit.report(rows)
        self.assertIn("**1** changed from miss to pass and **1** changed from pass to miss", summary)

    def test_refusal_requires_disabled_lookup_and_no_results(self):
        refusal = {"text": "Outside scope", "noWeb": True}
        self.assertTrue(audit.withheld(refusal))
        for change in ({"text": ""}, {"noWeb": False}, {"liveIds": ["x"]},
                       {"liveOnly": True}, {"cards": [{"id": "x"}]}):
            self.assertFalse(audit.withheld(refusal | change))

    def test_secondary_citation_with_wrong_page(self):
        links = {"F3": "https://example.org/file.pdf#page=3",
                 "G4": "https://example.org/file.pdf#page=4"}
        reply = {"cards": [{"id": "F3", "url": links["F3"]},
                           {"id": "G4", "url": links["F3"]}]}
        score = audit.score({"expected": "F3"}, reply, links)
        self.assertEqual(score["current"], 1)
        self.assertEqual((score["matched"], score["citations"]), (1, 2))
        self.assertEqual(audit.score({"expected": "G4"}, reply, links)["current"], 0)

    def test_known_vendor_miss_stays_visible(self):
        self.assertEqual([(r["case"], r["expected"]) for r in self.rows if not r["current"]],
                         [(1, "F3")])
        self.assertTrue(all(r["matched"] == r["citations"] for r in self.rows))
