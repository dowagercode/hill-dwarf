# Compare two dialogue exports (from extract.py) and list what changed, chapter by chapter,
# so the Google Doc can be edited in place to match.
# usage: python3 tools/dialogue_doc/diff.py OLD.json NEW.json
import json, sys, difflib

def fmt(sp, tx):
    return f"{sp}: {tx}" if sp not in ("", "Narrator") else f"(narration) {tx}"

old = {c["file"]: c for c in json.load(open(sys.argv[1]))}
new = {c["file"]: c for c in json.load(open(sys.argv[2]))}
any_change = False
for f in sorted(set(old) | set(new)):
    a = [fmt(sp, tx) for _, sp, tx in old.get(f, {"lines": []})["lines"]]
    b = [fmt(sp, tx) for _, sp, tx in new.get(f, {"lines": []})["lines"]]
    if a == b:
        continue
    any_change = True
    print(f"== {f}")
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal":
            continue
        after = a[i1 - 1] if i1 else "(start of chapter)"
        print(f"  after: {after}")
        for l in a[i1:i2]: print(f"    - {l}")
        for l in b[j1:j2]: print(f"    + {l}")
if not any_change:
    print("no dialogue changes")
