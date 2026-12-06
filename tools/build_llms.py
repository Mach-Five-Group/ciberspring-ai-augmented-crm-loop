#!/usr/bin/env python3
"""Regenerate llms.txt from index.html so the two never drift.

Run from anywhere:  python3 tools/build_llms.py
(serve.command runs it automatically every time the local server starts.)

Format follows https://llmstxt.org: H1 title, blockquote summary, notes,
then H2 sections of links. Everything is read from index.html:
  - title:     <h1 class="article-title">
  - summary:   <p class="article-dek">
  - sections:  each <section id> in .article-body and its <h2>
  - slots:     each figure.interactive-slot (its <h3> and <p>)
Change BASE_URL when the article moves to its permanent home.
"""
from html.parser import HTMLParser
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
        self.slots = []     # [section_id, heading, text]
        self.related = []   # [title, href]
        self._capture = None
        self._buf = []
        self._section = None
        self._in_slot = False
        self._in_related = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = (a.get("class") or "").split()
        if tag == "h1" and "article-title" in cls:
            self._start("title")
        elif tag == "p" and "article-dek" in cls:
            self._start("dek")
        elif tag == "section" and a.get("id"):
            self._section = [a["id"], "", []]
            self.sections.append(self._section)
        elif tag == "figure" and "interactive-slot" in cls:
            self._in_slot = True
            self.slots.append([self._section[0] if self._section else "", "", ""])
        elif tag == "h2" and self._section is not None and not self._section[1]:
            self._start("h2")
        elif tag == "h3" and self._in_slot:
            self._start("slot_h")
        elif tag == "p" and self._in_slot:
            self._start("slot_p")
        elif tag == "p" and self._section is not None:
            self._start("para")
        elif tag == "a" and "related" in cls:
            self._in_related = [None, a.get("href", "")]
        elif tag == "span" and self._in_related is not None and "related__title" in cls:
            self._start("related")

    def handle_endtag(self, tag):
        if tag == "figure" and self._in_slot:
            self._in_slot = False
        elif tag == "section":
            self._section = None
        elif tag == "a" and self._in_related is not None:
            if self._in_related[0]:
                self.related.append(self._in_related)
            self._in_related = None
        if self._capture and tag in ("h1", "h2", "h3", "p", "span"):
            text = " ".join("".join(self._buf).split())
            kind, self._capture, self._buf = self._capture, None, []
            if kind == "title": self.title = text
            elif kind == "dek": self.dek = text
            elif kind == "h2": self._section[1] = text
            elif kind == "para": self._section[2].append(text)
            elif kind == "slot_h": self.slots[-1][1] = text
            elif kind == "slot_p": self.slots[-1][2] = text
            elif kind == "related": self._in_related[0] = text

    def handle_data(self, data):
        if self._capture:
            self._buf.append(data)

    def _start(self, kind):
        self._capture, self._buf = kind, []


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
    lines = [
        f"# {p.title}",
        "",
        f"> {p.dek}",
        "",
        "A long-form Ciberspring Insights article with interactive elements, written for "
        "revenue and operations teams. Status: pre-release preview for stakeholder review; "
        "the copy is placeholder text and the interactive elements are not built yet.",
        "",
        "## Article sections",
        "",
    ]
    for sid, h, paras in p.sections:
        summary = first_sentence(paras[0]) if paras else ""
        lines.append(f"- [{h}]({BASE_URL}#{sid}): {summary}".rstrip(": "))
    if p.slots:
        lines += ["", "## Interactive elements", ""]
        for sid, h, text in p.slots:
            where = heading.get(sid, "")
            lines.append(f"- [{h}]({BASE_URL}#{sid}): in \"{where}\". {text}".strip())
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
