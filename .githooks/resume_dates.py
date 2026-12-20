"""Keep resume dates in sync in both local Git hooks and GitHub Actions."""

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


def changed_pdfs(*diff):
    raw = git(*diff, "--raw", "-z", "--no-abbrev", "--no-renames",
              "--diff-filter=AM", "--", "resume/*/*.pdf")
    fields = raw.split(b"\0")
    for info, path in zip(fields[::2], fields[1::2]):
        _, _, old, new, _ = info.split()
        if old != new:  # Ignore permission-only changes.
            yield path, new


def push_dates(before, after):
    for path, blob in changed_pdfs("diff", before, after):
        # With a single path, each record is a timestamp, raw diff header and path.
        history = git("log", "--format=%ct", "--raw", "-z", "--no-abbrev",
                      "--no-renames", "--diff-merges=first-parent", "HEAD", "--", path)
        fields = history.split(b"\0")
        for timestamp, info in zip(fields[::3], fields[1::3]):
            _, _, old, new, _ = info.split()
            if old == new:
                continue
            # A newer push may have replaced or deleted this PDF in the meantime.
            if new == blob:
                date = datetime.fromtimestamp(int(timestamp), KST).date()
                yield path, date.isoformat().encode()
            break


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


def main(phase, *refs):
    if phase == "github":
        dates = push_dates(*refs)
    else:
        diff = {
            "pre-commit": ("diff", "--cached"),
            "post-commit": ("diff-tree", "-r", "--no-commit-id", "HEAD"),
        }[phase]
        today = datetime.now(KST).date().isoformat().encode()
        dates = ((path, today) for path, _ in changed_pdfs(*diff))

    urls = {b"pdf_url: /" + path: date for path, date in dates}
    if not urls:
        return
    ref = "HEAD" if phase == "post-commit" else ""
    changes = {}
    for page in PAGES:
        if not git("ls-files", "--", page):
            continue
        content = git("show", f"{ref}:{page}")
        date = next((urls[line] for line in content.splitlines() if line in urls), None)
        if not date:
            continue
        if phase == "post-commit":
            sync_after_commit(page, content)
            continue
        old = date_in(content)
        if not old:
            sys.exit(f"{page}에서 updated: YYYY-MM-DD 형식을 확인해 주세요.")
        if old != date:
            changes[page] = with_date(content, date)

    # Validate both pages before changing the index.
    for page, content in changes.items():
        stage(page, content)


if __name__ == "__main__":
    main(*sys.argv[1:])
