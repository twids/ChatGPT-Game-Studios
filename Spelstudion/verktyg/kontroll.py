"""Kontrollera den byggda studion utan att köra spel eller skriva till användarens projekt."""
import base64
import io
import json
import re
import tempfile
import unittest
import zipfile
from pathlib import Path, PurePosixPath
from unittest.mock import patch

import bygg

ROOT = bygg.ROOT


class StudioTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.outputs = bygg.build()
        cls.page = (ROOT / "STARTA.html").read_text(encoding="utf-8")
        cls.payload = json.loads(re.search(
            '<script type="application/json" id="studio-data">(.*?)</script>', cls.page, re.S)[1])

    def test_artifacts_match_sources(self):
        for path, data in self.outputs.items():
            with self.subTest(path=path.name):
                self.assertEqual(path.read_bytes(), data, "Kör bygg.py")

    def test_registry(self):
        groups = self.payload["groups"]
        tasks = [t for g in groups for t in g["tasks"]]
        self.assertTrue(all(g["tasks"] for g in groups))
        for key in ["name", "id", "request"]:
            self.assertEqual(len(set(t[key] for t in tasks)), len(tasks))
        for task in tasks:
            self.assertTrue(all(task[k].strip() for k in ("name", "request", "hint", "lead")))
            self.assertIn(task["guide"], ["", *self.payload["guides"]])
            self.assertIn(task["request"], self.payload["handbook"])
        self.assertEqual(len(set(f["name"] for f in self.payload["fields"])), 7)
        for field in self.payload["fields"]:
            self.assertIn(field["name"], self.payload["instructions"])
        self.assertNotIn("TODO", self.payload["handbook"])

    def test_page_resources(self):
        for k, path in [("instructions", "Projektinstruktioner.txt"), ("handbook", "Studiohandbok.txt")]:
            self.assertEqual(self.payload[k], bygg.read(ROOT / "ChatGPT" / path))
        self.assertEqual(base64.b64decode(self.payload["skill"], validate=True), (ROOT / "game-studio.zip").read_bytes())
        self.assertNotRegex(self.page, r'<(?:script|img|link)\b[^>]+(?:src|href)=')
        self.assertNotIn("/*STUDIO_", self.page)
        self.assertNotIn("<!--STUDIO_", self.page)

    def test_skill(self):
        with zipfile.ZipFile(ROOT / "game-studio.zip") as z:
            self.assertIsNone(z.testzip())
            self.assertEqual([x for x in z.namelist() if x.endswith("/SKILL.md")], ["game-studio/SKILL.md"])
            skill = z.read("game-studio/SKILL.md").decode("utf-8")
            self.assertTrue(skill.startswith("---\nname: game-studio\n"))
            for link in re.findall(r"\]\(([^)]+)\)", skill):
                self.assertIn("game-studio/" + link, z.namelist())
                self.assertEqual(z.read("game-studio/" + link), bygg.as_bytes(bygg.read(bygg.SKILL / link)))
            self.assertIn(b"$game-studio", z.read("game-studio/agents/openai.yaml"))
            self.assertTrue(all(name.startswith("game-studio/") and name.endswith((".md", ".yaml"))
                                for name in z.namelist()))

    def test_project_archive(self):
        with zipfile.ZipFile(ROOT / "Spelstudion.zip") as z:
            self.assertIsNone(z.testzip())
            names = z.namelist()
            self.assertEqual(len(names), len(set(names)))
            for name in names:
                self.assertTrue(name.startswith("Spelstudion/"))
                self.assertNotIn("..", PurePosixPath(name).parts)
                self.assertNotIn("\\", name)
                self.assertNotIn(":", name)
                self.assertFalse(any(k in name for k in [".checks", "__pycache__", "PROJEKT.md", "node_modules"]))
            for name in ("README.md", "AGENTS.md", "STARTA.html", "game-studio.zip"):
                self.assertIn("Spelstudion/" + name, names)
            with zipfile.ZipFile(io.BytesIO(z.read("Spelstudion/game-studio.zip"))) as skill:
                for path in skill.namelist():
                    self.assertEqual(skill.read(path), z.read("Spelstudion/.agents/skills/" + path))

    def test_fresh_unpack_rebuild(self):
        # Use only the package just checked, never a user-provided zip.
        archive = self.outputs[ROOT / "Spelstudion.zip"]
        with tempfile.TemporaryDirectory() as work:
            folder = Path(work) / "Spelstudion"
            with zipfile.ZipFile(io.BytesIO(archive)) as z:
                z.extractall(work)
            (folder / "PROJEKT.md").write_text("private-card-for-test", encoding="utf-8")
            with patch.multiple(bygg, ROOT=folder, TOOLS=folder / "verktyg",
                                SKILL=folder / ".agents" / "skills" / "game-studio"):
                rebuilt = bygg.build()
            self.assertEqual(rebuilt[folder / "Spelstudion.zip"], archive)
            self.assertEqual((folder / "PROJEKT.md").read_text(), "private-card-for-test")


if __name__ == "__main__":
    unittest.main(verbosity=2)
