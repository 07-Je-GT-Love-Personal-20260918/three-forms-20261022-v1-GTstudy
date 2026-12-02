"""Build the site's public-domain reading fallback from eBible.org's zh-CN VPL ZIP."""
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile
import json
import re
import sys

ROOT = Path(__file__).resolve().parent
ALIASES = {"EZE": "EZK", "JOE": "JOL", "MAR": "MRK", "PHI": "PHP",
           "JOH": "JHN", "JAM": "JAS", "1JO": "1JN", "2JO": "2JN", "3JO": "3JN",
           "NAH": "NAM", "SOL": "SNG"}


def build(archive: Path) -> None:
    with ZipFile(archive) as source:
        license_notice = source.read("cmn-cu89s_about.htm")
        if b"Public Domain" not in license_notice:
            raise ValueError("The supplied archive does not identify the edition as public domain")
        lines = source.read("cmn-cu89s_vpl.txt").decode("utf-8-sig").splitlines()
    books = defaultdict(lambda: defaultdict(dict))
    for line in lines:
        match = re.fullmatch(r"([0-9A-Z]{3}) (\d+):(\d+)\s+(\S.*)", line)
        if not match:
            raise ValueError("Unexpected verse input: " + line[:24])
        code, chapter, verse, text = match.groups()
        chapter_verses = books[ALIASES.get(code, code)][chapter]
        if verse in chapter_verses:
            raise ValueError(f"Duplicate verse {code} {chapter}:{verse}")
        chapter_verses[verse] = text
    declarations = (ROOT / "dist/scripture-reference.js").read_text(encoding="utf-8")
    expected = dict(re.findall(r"(?:^|\x60)([0-9A-Z]{3})\|(\d+)\|", declarations, re.MULTILINE))
    if set(books) != set(expected) or len(books) != 66 or sum(map(len, books.values())) != 1189:
        raise ValueError("The archive is incomplete or its book codes do not match the reader")
    if any(set(chapters) != {str(n) for n in range(1, int(expected[key]) + 1)}
           for key, chapters in books.items()):
        raise ValueError("A chapter is missing")
    target = ROOT / "dist/assets/bible"
    target.mkdir(exist_ok=True)
    for key, data in books.items():
        (target / (key + ".json")).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n",
                                             encoding="utf-8")
    print(f"Built {len(books)} books with {len(lines)} verse entries")


if __name__ == "__main__":
    build(Path(sys.argv[1]))
