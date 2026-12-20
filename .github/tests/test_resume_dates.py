"""Run with python3 .github/tests/test_resume_dates.py. No network access needed."""

import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


SCRIPT = Path(__file__).resolve().parents[2] / ".githooks/resume_dates.py"
DEV = Path("resume/developer")
EDU = Path("resume/education")


class ResumeDates(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.repo = Path(tmp.name)
        self.env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
        self.env.update(GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1", TZ="UTC")
        self.git("init", "-q")
        self.git("config", "user.name", "Test")
        self.git("config", "user.email", "test@example.invalid")
        self.git("config", "core.filemode", "true")
        for folder in (DEV, EDU):
            (self.repo / folder).mkdir(parents=True)
            (self.repo / folder / "resume.pdf").write_bytes(b"original")
            (self.repo / folder / "index.md").write_text(
                f"---\nupdated: 2026-01-01\npdf_url: /{folder.as_posix()}/resume.pdf\n---\n"
            )
        self.before = self.commit("2026-01-01T00:00:00Z")

    def git(self, *args, **env):
        return subprocess.check_output(
            ["git", *args], cwd=self.repo, env={**self.env, **env}, text=True
        ).strip()

    def commit(self, timestamp):
        self.git("add", ".")
        self.git("commit", "-qm", "Upload", GIT_COMMITTER_DATE=timestamp)
        return self.git("rev-parse", "HEAD")

    def sync(self, after):
        subprocess.run(
            [sys.executable, SCRIPT, "github", self.before, after],
            cwd=self.repo, env=self.env, check=True,
        )
        return self.git("diff", "--cached", "--name-only").splitlines()

    def test_each_pdf_uses_its_own_content_change_in_korea(self):
        dev = self.repo / DEV / "resume.pdf"
        dev.write_bytes(b"developer")
        self.commit("2026-01-02T14:59:59Z")
        (self.repo / EDU / "resume.pdf").write_bytes(b"education")
        self.commit("2026-01-02T15:00:00Z")
        dev.chmod(0o755)
        after = self.commit("2026-01-05T00:00:00Z")
        self.assertEqual(self.sync(after), [f"{DEV}/index.md", f"{EDU}/index.md"])
        self.assertIn("updated: 2026-01-02", self.git("show", f":{DEV}/index.md"))
        self.assertIn("updated: 2026-01-03", self.git("show", f":{EDU}/index.md"))
        self.git("commit", "-qm", "Sync dates")
        self.assertEqual(self.sync(after), [])

    def test_delayed_run_skips_only_the_superseded_pdf(self):
        for folder in (DEV, EDU):
            (self.repo / folder / "resume.pdf").write_bytes(b"first")
        after = self.commit("2026-01-02T00:00:00Z")
        (self.repo / DEV / "resume.pdf").write_bytes(b"newer")
        self.commit("2026-01-03T00:00:00Z")
        self.assertEqual(self.sync(after), [f"{EDU}/index.md"])


if __name__ == "__main__":
    unittest.main()
