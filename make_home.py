"""Render the book-first study entrance from the edited book notes."""
from html import escape
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"

# Each reading lens points to the existing question, article and head-of-doctrine guides.
LENSES = {
    "creation": ("受造与堕落", "创造的良善、人的责任和堕落后的无力共同解释为何需要重生。", ("hc-3", "主日 3", "bc-14", "第 14 条", "dort-2-1", "第三／四项 1")),
    "exodus": ("施救在先，顺服随后", "从神的施救读到感恩的律法，再查考蒙救赎之人的新生活。", ("hc-32", "主日 32", "bc-24", "第 24 条", "dort-2-16", "第三／四项 16")),
    "worship": ("借中保亲近神", "循祭司、献祭和敬拜追到基督一次献上的功效，再思考教会如何亲近神。", ("hc-15", "主日 15", "bc-21", "第 21 条", "dort-1-2", "第二项 2")),
    "trust": ("人怎样回转", "经文中的命令揭露需要，也显明神主动使人相信并甘愿顺服。", ("hc-7", "主日 7", "bc-22", "第 22 条", "dort-2-14", "第三／四项 14")),
    "law": ("律法与感恩", "区分义的根据和蒙恩后的顺服，就能在同一福音里认真读律法。", ("hc-44", "主日 44", "bc-24", "第 24 条", "dort-2-16", "第三／四项 16")),
    "promise": ("应许与产业", "区分历史中已经领受的恩赐，以及在基督里展开的福与产业。", ("hc-19", "主日 19", "bc-17", "第 17 条", "dort-0-7", "第一项 7")),
    "church": ("神召聚一群百姓", "神的拯救使人同属基督。以福音、圣礼和彼此责任查验今日的群体生活。", ("hc-21", "主日 21", "bc-27", "第 27 条", "dort-2-17", "第三／四项 17")),
    "king": ("君王与永恒国度", "以基督先知、祭司、君王的职分辨认历史王权中的应许、缺失和成全。", ("hc-12", "主日 12", "bc-26", "第 26 条", "dort-0-7", "第一项 7")),
    "hope": ("保守、复活与成全", "信徒按神的应许等候身体得赎，并在试炼中持守福音。", ("hc-22", "主日 22", "bc-37", "第 37 条", "dort-3-8", "第五项 8")),
    "word": ("神借圣道教导", "先听文本自身的论证，再查验圣道怎样产生信心、纠正误解并养育教会。", ("hc-25", "主日 25", "bc-7", "第 7 条", "dort-2-17", "第三／四项 17")),
    "providence": ("护理与人的责任", "神的护理与人的真实行动同在。称谢神的保守，也辨认人物该负责的行动。", ("hc-10", "主日 10", "bc-13", "第 13 条", "dort-3-7", "第五项 7")),
    "wisdom": ("智慧进入日常", "把敬畏放进判断与生活，再追问新生命的果子在哪里可见。", ("hc-33", "主日 33", "bc-24", "第 24 条", "dort-2-16", "第三／四项 16")),
    "marriage": ("忠诚与圣洁", "从婚姻与忠诚的实际责任进入教会伦理，留意经文原有文体和意象。", ("hc-41", "主日 41", "bc-24", "第 24 条", "dort-2-16", "第三／四项 16")),
    "mediator": ("中保、赎罪与接纳", "把基督的位格、所献的祭和信徒所得的益处放在同一论证里。", ("hc-6", "主日 6", "bc-21", "第 21 条", "dort-1-8", "第二项 8")),
    "covenant": ("应许更新内心", "罪得赦免和新生命都来自神。圣约的恩典使人从内心甘愿回应。", ("hc-20", "主日 20", "bc-24", "第 24 条", "dort-2-12", "第三／四项 12")),
    "mercy": ("怜悯与传福音", "神施怜悯，也命教会向万民宣告福音的应许和悔改的呼召。", ("hc-7", "主日 7", "bc-17", "第 17 条", "dort-1-5", "第二项 5")),
    "justice": ("公义与归回", "审判揭开罪的后果，赦免与悔改在同一救赎故事中带来归回。", ("hc-4", "主日 4", "bc-20", "第 20 条", "dort-0-1", "第一项 1")),
    "trinity": ("三一神同施救恩", "从信仰的对象追到三一神的作为。父在基督里施恩，圣灵使人领受。", ("hc-8", "主日 8", "bc-9", "第 9 条", "dort-0-7", "第一项 7")),
    "mission": ("福音临到万民", "神借公开宣讲召聚百姓。宣讲所及与救恩生效各有信条依据。", ("hc-31", "主日 31", "bc-29", "第 29 条", "dort-1-5", "第二项 5")),
    "faith": ("因信称义", "神因基督的义接纳罪人，信心领受基督，善行由新生命结出。", ("hc-23", "主日 23", "bc-22", "第 22 条", "dort-0-9", "第一项 9")),
    "ministry": ("软弱中的服事", "以圣道和神所用的途径衡量教会服事，同时把能力和功效归给神。", ("hc-25", "主日 25", "bc-30", "第 30 条", "dort-2-17", "第三／四项 17")),
    "perseverance": ("在患难中持守", "从神所成就的救恩读信徒的忍耐，并看神怎样用劝勉与祷告扶持人。", ("hc-1", "主日 1", "bc-13", "第 13 条", "dort-3-14", "第五项 14")),
    "order": ("教导与职分", "教会用圣道、职分与牧养使公共告白成为可见实践。", ("hc-31", "主日 31", "bc-30", "第 30 条", "dort-2-17", "第三／四项 17")),
    "grace": ("恩典训练新人", "拣选与重生出于神，并在信徒的勤勉、善行和教会见证中结出果子。", ("hc-32", "主日 32", "bc-24", "第 24 条", "dort-0-12", "第一项 12")),
    "obedience": ("活的信心", "分辨归算的义与活信心的果子，再用对邻舍的行动检查告白是否真实。", ("hc-24", "主日 24", "bc-24", "第 24 条", "dort-3-12", "第五项 12")),
}

FORMS = ("海德堡要理问答", "比利时信条", "多特信经")
SYMBOLS = ("book", "layers", "compass")
GROUPS = ("scroll", "route", "music", "compass", "lamp", "cross", "route", "mail", "mail", "memory")


def icon(name):
    return f'<svg class="gt-icon" aria-hidden="true"><use href="gt-icons.svg#{name}"/></svg>'


def pairs(links):
    return zip(FORMS, SYMBOLS, links[::2], links[1::2])


def card(n, row):
    topic, meaning, links = LENSES[row["theme"]]
    key = f"book-{n:02}"
    symbol, hint = row["icon"]
    ref, explanation = row["turn"]
    includes = "".join(f'<a href="study.html?path=forms#{target}">{icon(glyph)}<span>{name}<small>{label}</small></span></a>'
                       for name, glyph, target, label in pairs(links))
    return f'''<article class="shelf-book" id="{key}">
  <header class="shelf-book-heading"><h3>{escape(row['name'])} <span class="shelf-mnemonic" role="img" aria-label="{escape(hint)}" title="{escape(hint)}">{symbol}</span></h3><span class="shelf-era">{escape(row['era'])}</span><small data-no-scripture>{row['chapters']} 章</small></header>
  <div class="shelf-synopsis">
    <section><h4>{icon('lamp')} 主旨</h4><p>{escape(row['core'])}</p></section>
    <section><h4>{icon('mail')} 为何写</h4><p>{escape(row['why'])}</p></section>
  </div>
  <details class="shelf-book-depth" id="{key}-reading" data-label="{escape(row['name'])}">
    <summary>{icon('layers')} {topic}</summary>
    <div class="shelf-depth-grid">
      <section id="{key}-turn"><h4>{icon('route')} 经文转折</h4><p class="shelf-ref">{escape(ref)}</p><p>{escape(explanation)}</p></section>
      <section id="{key}-forms"><h4>{icon('layers')} 三信条对读</h4><p>{meaning}</p><div class="shelf-form-links">{includes}</div></section>
    </div>
  </details>
</article>'''


def main():
    data = json.loads((ROOT / "data/home-books.json").read_text(encoding="utf-8"))
    books = data["books"]
    groups = data["groups"]
    assert len(books) == len({row["icon"][0] for row in books}) == 66
    assert len(groups) == len(GROUPS)
    markup = []
    directory = []
    for i, (group, glyph) in enumerate(zip(groups, GROUPS)):
        entries = [(n, row) for n, row in enumerate(books, 1) if row["group"] == group["id"]]
        group_id = "shelf-" + group["id"]
        title = escape(group["name"])
        rendered = "\n".join(card(n, row) for n, row in entries)
        markup.append(f'''<details class="shelf-group" id="{group_id}" data-label="{title}"{" open" if i == 0 else ""}>
<summary><h2>{icon(glyph)} {title}</h2><span>{len(entries)} 卷</span></summary>
<div class="shelf-list">{rendered}</div></details>''')
        directory.append(f'''<details><summary>{icon(glyph)} {title}</summary><ul>{"".join(f'<li><a href="#book-{n:02}">{escape(row["name"])}</a></li>' for n, row in entries)}</ul></details>''')
    page = DIST / "index.html"
    source = page.read_text(encoding="utf-8")
    for tag, content in (("SHELF", "\n".join(markup)), ("SHELF-NAV", "\n".join(directory))):
        begin, end = "<!-- " + tag + " -->", "<!-- /" + tag + " -->"
        first = source.index(begin) + len(begin)
        last = source.index(end, first)
        source = source[:first] + "\n" + content + "\n" + source[last:]
    page.write_text(source, encoding="utf-8")


if __name__ == "__main__":
    main()
