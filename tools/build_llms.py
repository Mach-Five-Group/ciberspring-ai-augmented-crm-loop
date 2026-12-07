#!/usr/bin/env python3
"""Regenerate llms.txt from index.html so the two never drift.

Run from anywhere:  python3 tools/build_llms.py
(open-page.command runs it automatically every time it opens the page.)

Format follows https://llmstxt.org: H1 title, blockquote summary, notes,
then H2 sections of links. Everything is read from index.html:
  - title:     <h1 class="article-title">
  - summary:   <p class="article-dek">
  - sections:  each <section id> in .article-body and its <h2>
  - interactive elements: every element with data-interactive. A placeholder
               slot contributes its <h3> and <p>; a <cs-card-cycle> contributes
               its aria-label and the caption (<h3>) of each card; a
               <cs-word-cycle> contributes its sentence (<p>) and endings (<li>);
               a <cs-faq-cycle> contributes the questions of the FAQPage JSON-LD
               named by its source attribute.
  - FAQ:       the FAQPage JSON-LD (<script type="application/ld+json">), listed
               in full under its own heading.
  - packages:  every Product node in the page's JSON-LD (the open-source
               packages), listed with its npm link and description.
Change BASE_URL when the article moves to its permanent home.
"""
from html.parser import HTMLParser
import json
from pathlib import Path
import sys

BASE_URL = "https://mach-five-group.github.io/ciberspring-ai-augmented-crm-loop/"
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "index.html"
OUT = ROOT / "llms.txt"


class Article(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.dek = ""
        self.sections = []  # [id, heading, [paragraph, ...]]
        self.slots = []     # dicts: section, tag, label, h3s, p
        self.related = []   # [title, href]
        self.ldjson = []    # (id, parsed JSON-LD)
        self._capture = None
        self._cap_tag = None
        self._buf = []
        self._section = None
        self._slot = None   # (tag, item) while inside a data-interactive element
        self._in_related = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = (a.get("class") or "").split()
        if tag == "script" and (a.get("type") or "").lower() == "application/ld+json":
            self._ld_id = a.get("id") or ""
            self._start("ldjson")
        elif tag == "h1" and "article-title" in cls:
            self._start("title")
        elif tag == "p" and "article-dek" in cls:
            self._start("dek")
        elif tag == "section" and a.get("id"):
            self._section = [a["id"], "", []]
            self.sections.append(self._section)
        elif "data-interactive" in a and self._slot is None:
            item = {"section": self._section[0] if self._section else "", "tag": tag,
                    "label": a.get("aria-label") or "", "h3s": [], "p": "", "lis": [],
                    "source": a.get("source") or ""}
            self.slots.append(item)
            self._slot = (tag, item)
        elif tag == "h2" and self._section is not None and not self._section[1]:
            self._start("h2")
        elif tag == "h3" and self._slot:
            self._start("slot_h")
        elif tag == "p" and self._slot and not self._slot[1]["p"]:
            self._start("slot_p")
        elif tag == "li" and self._slot and self._slot[0] == "cs-word-cycle":
            self._start("slot_li")
        elif tag in ("p", "li") and self._slot:
            pass  # card bullets are not article paragraphs
        elif tag == "p" and self._section is not None:
            self._start("para")
        elif tag == "a" and "related" in cls:
            self._in_related = [None, a.get("href", "")]
        elif tag == "span" and self._in_related is not None and "related__title" in cls:
            self._start("related")
        if self._capture and self._cap_tag is None:
            self._cap_tag = tag  # a capture ends at its own closing tag, not a nested one

    def handle_endtag(self, tag):
        if self._slot and tag == self._slot[0]:
            self._slot = None
        elif tag == "section":
            self._section = None
        elif tag == "a" and self._in_related is not None:
            if self._in_related[0]:
                self.related.append(self._in_related)
            self._in_related = None
        if self._capture and tag == self._cap_tag:
            raw = self._buf
            text = " ".join("".join(raw).split())
            kind, self._capture, self._buf, self._cap_tag = self._capture, None, [], None
            if kind == "title": self.title = text
            elif kind == "dek": self.dek = text
            elif kind == "h2": self._section[1] = text
            elif kind == "para": self._section[2].append(text)
            elif kind == "slot_h": self.slots[-1]["h3s"].append(text)
            elif kind == "slot_p": self.slots[-1]["p"] = text
            elif kind == "slot_li": self.slots[-1]["lis"].append(text)
            elif kind == "related": self._in_related[0] = text
            elif kind == "ldjson":
                try: self.ldjson.append((self._ld_id, json.loads("".join(raw))))
                except ValueError: sys.exit(f"build_llms: JSON-LD #{self._ld_id} in index.html is not valid JSON")

    def handle_data(self, data):
        if self._capture:
            self._buf.append(data)

    def _start(self, kind):
        self._capture, self._buf, self._cap_tag = kind, [], None


def find_faq(data):
    if isinstance(data, list):
        for d in data:
            f = find_faq(d)
            if f: return f
        return None
    if not isinstance(data, dict): return None
    t = data.get("@type")
    if t == "FAQPage" or (isinstance(t, list) and "FAQPage" in t): return data
    return find_faq(data.get("@graph"))


def faq_pairs(faq):
    items = (faq or {}).get("mainEntity") or []
    if isinstance(items, dict): items = [items]
    out = []
    for q in items:
        a = q.get("acceptedAnswer") or {}
        if isinstance(a, list): a = a[0] if a else {}
        name, text = " ".join(str(q.get("name", "")).split()), " ".join(str(a.get("text", "")).split())
        if name and text: out.append((name, text))
    return out


def products(datas):
    out = []
    def walk(n):
        if isinstance(n, list):
            for x in n: walk(x)
        elif isinstance(n, dict):
            t = n.get("@type")
            if t == "Product" or (isinstance(t, list) and "Product" in t):
                out.append((n.get("name", ""), n.get("url", ""), n.get("description", "")))
            walk(n.get("@graph"))
    walk(datas)
    return [x for x in out if x[0] and x[1]]


def first_sentence(text, limit=160):
    end = text.find(". ")
    s = text if end == -1 else text[: end + 1]
    return s if len(s) <= limit else s[: limit - 1].rstrip() + "…"


def build():
    p = Article()
    p.feed(SRC.read_text(encoding="utf-8"))
    if not p.title or not p.sections:
        sys.exit("build_llms: could not find the article title or sections in index.html")

    heading = {sid: h for sid, h, _ in p.sections}
    faq_by_id = {i: find_faq(d) for i, d in p.ldjson}
    page_faq = next((f for f in faq_by_id.values() if f), None)
    lines = [
        f"# {p.title}",
        "",
        f"> {p.dek}",
        "",
        "A long-form Ciberspring Insights article with interactive elements, written for "
        "revenue and operations teams. Status: pre-release preview for stakeholder review; "
        "most of the copy is still placeholder text.",
        "",
        "## Article sections",
        "",
    ]
    for sid, h, paras in p.sections:
        summary = first_sentence(paras[0]) if paras else ""
        lines.append(f"- [{h}]({BASE_URL}#{sid}): {summary}".rstrip(": "))
    if p.slots:
        lines += ["", "## Interactive elements", ""]
        for item in p.slots:
            sid = item["section"]
            where = heading.get(sid, "")
            if item["tag"] == "cs-card-cycle":
                title = item["label"] or "Card sequence"
                caps = ", ".join(f"\"{c}\"" for c in item["h3s"])
                desc = ("Animated card sequence: each card types its caption, then reveals its "
                        f"bullet points one by one before the next card. Cards: {caps}.")
            elif item["tag"] == "cs-word-cycle":
                title = item["label"] or "Changing sentence"
                ends = ", ".join(f"\"{w}\"" for w in item["lis"])
                desc = (f"Animated sentence \"{item['p']} …\" whose last word is typed off and the "
                        f"next typed on, in turn. Endings: {ends}.")
            elif item["tag"] == "cs-faq-cycle":
                title = item["label"] or "FAQ"
                pairs = faq_pairs(faq_by_id.get(item["source"]) if item["source"] else page_faq)
                desc = ("Animated FAQ: each question types on in quotes, then its answer appears "
                        f"below it, one pair at a time. {len(pairs)} questions, listed under FAQ below.")
            else:
                title = item["label"] or (item["h3s"][0] if item["h3s"] else "Interactive element")
                desc = item["p"]
            lines.append(f"- [{title}]({BASE_URL}#{sid}): in \"{where}\". {desc}".strip())
    pairs = faq_pairs(page_faq)
    if pairs:
        lines += ["", "## FAQ", ""]
        for q, a in pairs:
            lines.append(f"- {q} {a}")
    pkgs = products([d for _, d in p.ldjson])
    if pkgs:
        lines += ["", "## Open-source packages", ""]
        for name, url, desc in pkgs:
            lines.append(f"- [{name}]({url}): {desc}".rstrip(": "))
    if p.related:
        lines += ["", "## Optional", ""]
        for title, href in p.related:
            lines.append(f"- [{title}]({href}): related Ciberspring Insights article")
    lines.append("")
    out = "\n".join(lines)

    if OUT.exists() and OUT.read_text(encoding="utf-8") == out:
        print("llms.txt already in sync")
    else:
        OUT.write_text(out, encoding="utf-8")
        print(f"llms.txt updated ({len(p.sections)} sections, {len(p.slots)} interactive elements)")


if __name__ == "__main__":
    build()
