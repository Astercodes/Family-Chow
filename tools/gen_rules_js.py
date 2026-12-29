#!/usr/bin/env python3
"""Regenerates js/rules.js (the in-browser sorting rules) from build_from_instagram.py."""
import importlib.util, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("b", root / "tools" / "build_from_instagram.py")
b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
payload = {"rules": [[c, k, r] for c, k, r in b.RULES], "defaultCat": b.DEFAULT_CAT,
           "emoji": b.EMOJI, "keywordEmoji": [[r, e] for r, e in b.KEYWORD_EMOJI]}
(root / "js" / "rules.js").write_text(
    "// GENERATED from tools/build_from_instagram.py by tools/gen_rules_js.py - do not edit by hand.\n"
    "window.FC_RULES = " + json.dumps(payload, ensure_ascii=False) + ";\n", encoding="utf-8")
