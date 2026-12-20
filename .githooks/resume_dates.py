"""Commit each resume's updated date with its PDF, without staging other edits."""

import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

PAGES = (Path("resume/developer/index.md"), Path("resume/education/index.md"))
KST = timezone(timedelta(hours=9))
DATE = re.compile(rb"^updated: (\d{4}-\d{2}-\d{2})(?=\r?$)", re.M)


def git(*args, data=None):
    return subprocess.check_output(["git", *args], input=data)


def changed_pdfs(before):
    diff = ("diff", "--cached") if before else ("diff-tree", "-r", "--no-commit-id", "HEAD")
    raw = git(*diff, "--raw", "-z", "--no-renames", "--diff-filter=AM", "--", "resume/*/*.pdf")
    fields = raw.split(b"\0")
    for info, path in zip(fields[::2], fields[1::2]):
        _, _, old, new, _ = info.split()
        if old != new:  # Ignore permission-only changes.
            yield path


def date_in(content):
    front = re.match(rb"---\r?\n(.*?)^---\r?$", content, re.M | re.S)
    match = front and DATE.search(front[0])
    return match and match[1]


def with_date(content, date):
    return DATE.sub(b"updated: " + date, content, count=1)


def stage(page, content):
    # Use the index version of index.md, never the whole working copy.
    mode = git("ls-files", "--stage", "--", page).split()[0].decode()
    blob = git("hash-object", "-w", "--stdin", data=content).strip().decode()
    git("update-index", "--cacheinfo", mode, blob, page)


def sync_after_commit(page, committed):
    # Only touch the working copy after the commit succeeds.
    if not git("diff-tree", "-r", "--name-only", "--diff-filter=M", "HEAD", "--", page):
        return
    parent = git("show", f"HEAD^:{page}")
    old, new = date_in(parent), date_in(committed)
    if not old or not new or old == new:
        return

    # git commit -- <pdf> restores the old page in the real index after
    # committing a temporary index. Keep any other staged edits intact.
    if with_date(parent, new) == committed:
        staged = git("show", f":{page}")
        if date_in(staged) == old:
            stage(page, with_date(staged, new))
    if page.is_file() and not page.is_symlink():
        working = page.read_bytes()
        if date_in(working) == old:
            page.write_bytes(with_date(working, new))


def main(before):
    urls = {b"pdf_url: /" + path for path in changed_pdfs(before)}
    if not urls:
        return
    today = datetime.now(KST).date().isoformat().encode()
    ref = "" if before else "HEAD"
    changes = {}
    for page in PAGES:
        if not git("ls-files", "--", page):
            continue
        content = git("show", f"{ref}:{page}")
        if urls.isdisjoint(content.splitlines()):
            continue
        if not before:
            sync_after_commit(page, content)
            continue
        old = date_in(content)
        if not old:
            sys.exit(f"{page}에서 updated: YYYY-MM-DD 형식을 확인해 주세요.")
        if old != today:
            changes[page] = with_date(content, today)

    # Validate both pages before changing the index.
    for page, content in changes.items():
        stage(page, content)


if __name__ == "__main__":
    main(sys.argv[1] == "pre-commit")
