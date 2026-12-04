"""Compose static readers from the preserved CCI source records."""
from html import escape
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
SOURCES = ROOT / "data/cci"


def load(name):
    return json.loads((SOURCES / (name + ".json")).read_text(encoding="utf-8"))


def original(text):
    return re.sub(r"\^(\d+)", r"<sup>\1</sup>", escape(text))


def body(text):
    return '<p class="source-paragraph" data-original>' + original(text) + '</p>'


def refs(items):
    if not items:
        return ""
    references = "".join('<li data-original>' + escape(item) + '</li>' for item in items)
    return f'<details class="original-refs"><summary>经文出处 · {len(items)}</summary><ol>{references}</ol></details>'


def origin(url, label="CCI 对应原页"):
    return f'<a class="original-source" href="{escape(url)}" target="_blank" rel="noopener">{escape(label)} ↗</a>'


def lens(url, label="读本段导读"):
    return f'<a class="original-analysis" href="study.html?path=forms#{escape(url)}">{escape(label)} →</a>'


def guide(intro, url):
    return '<details class="original-intro"><summary>CCI 导言与来源</summary>' + body(intro) + origin(url) + '</details>'


def render_entry(identifier, summary, content, open_by_default=False):
    opened = " open" if open_by_default else ""
    return f'<details class="original-entry" id="{identifier}"{opened}><summary>{summary}</summary><div class="original-entry-body">{content}</div></details>\n'


def panel(identifier, title, subheading, contents):
    return (f'<section class="original-panel" id="{identifier}" data-confession="{identifier}" aria-labelledby="{identifier}-title">\n'
            f'<header class="original-panel-heading"><h2 id="{identifier}-title">{title}</h2><p>{subheading}</p></header>\n'
            f'{contents}</section>\n')


def render_heidelberg(data):
    days = data["lordsdays"]
    assert [row["number"] for row in days] == list(range(1, 53))
    assert [q["q"] for row in days for q in row["questions"]] == list(range(1, 130))
    rows = []
    for day in days:
        n = day["number"]
        questions = []
        for q in day["questions"]:
            questions.append(
                f'<section class="original-question" id="text-hc-q{q["q"]}">'
                f'<h4 data-original>{original(q["question"])}</h4>{body(q["answer"])}{refs(q["refs"])}</section>'
            )
        content = "".join(questions) + '<div class="original-links">' + origin(day["url"]) + lens(f"hc-{n}") + '</div>'
        rows.append(render_entry(f"text-hc-day-{n}", f'<span aria-hidden="true">{n:02}</span><b data-original>{original(day["title"])}</b>',
                                 content, n == 1))
    return panel("text-heidelberg", "海德堡要理问答", "52 主日 · 129 问 · 罪苦、拯救、感恩",
                 "".join(rows) + guide(data["intro"], data["url"]))


def render_belgic(data):
    articles = data["articles"]
    assert [row["number"] for row in articles] == list(range(1, 38))
    rows = []
    for row in articles:
        n = row["number"]
        links = '<div class="original-links">' + origin(row["url"]) + lens(f"bc-{n}") + '</div>'
        rows.append(render_entry(f"text-bc-{n}", f'<b data-original>{original(row["title"])}</b>',
                                 body(row["text"]) + refs(row["refs"]) + links, n == 1))
    return panel("text-belgic", "比利时信条", "37 条 · 从神与启示到教会和末世",
                 "".join(rows) + guide(data["intro"], data["url"]))


def render_dort(data):
    assert [len(row["articles"]) for row in data["heads"]] == [19, 10, 18, 16]
    groups = []
    for group, head in enumerate(data["heads"], 1):
        articles = head["articles"]
        assert [row["number"] for row in articles] == list(range(1, len(articles) + 1))
        assert articles[-1]["title"] == "错谬反驳"
        items = []
        for row in articles:
            n = row["number"]
            footer = "\n\n" + "\n\n".join("- " + ref for ref in row["refs"])
            assert not row["refs"] or not row["text"].rstrip().endswith(footer), row["url"]
            links = origin(row["url"])
            if n < len(articles):
                links += lens(f"dort-{group - 1}-{n}")
            content = body(row["text"]) + refs(row["refs"]) + '<div class="original-links">' + links + '</div>'
            items.append(render_entry(f"text-dort-{group}-{n}", f'<b data-original>{original(row["title"])}</b>',
                                      content, n == 1))
        groups.append(f'<section class="original-division" id="text-dort-head-{group}">'
                      f'<h3 data-original>{original(head["title"])}</h3>{"".join(items)}</section>')
    return panel("text-dort", "多特信经", "五项教义 · 四个部分 · 59 条正论与四组错谬反驳",
                 "".join(groups) + guide(data["intro"], data["url"]))


def render_creeds(data):
    assert list(data) == ["apostles", "nicene", "athanasian"]
    result = []
    for key, record in data.items():
        paragraphs = "".join(body(paragraph) for paragraph in record["text"].split("\n\n"))
        result.append(f'''<section id="{key}" class="creed-text">
<h2>{escape(record["title"])}</h2>
<div class="creed-recitation" data-creed-body>{paragraphs}</div>
<div class="original-links">{origin(record["url"])}
<a href="assets/creeds/{key}.pdf">授权手册 PDF</a></div>
</section>''')
    return "\n".join(result)


def replace_slot(filename, marker, contents):
    path = DIST / filename
    text = path.read_text(encoding="utf-8")
    start = "<!-- " + marker + " -->"
    end = "<!-- /" + marker + " -->"
    head, rest = text.split(start, 1)
    _, tail = rest.split(end, 1)
    path.write_text(head + start + "\n" + contents + "\n" + end + tail, encoding="utf-8")


def main():
    sections = render_heidelberg(load("heidelberg")) + render_belgic(load("belgic")) + render_dort(load("dort"))
    replace_slot("index.html", "CONFESSIONS", sections)
    replace_slot("creeds.html", "CREEDS", render_creeds(load("creeds")))


if __name__ == "__main__":
    main()
