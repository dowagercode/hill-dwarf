# The dialogue doc

Every line of dialogue in the game is also in a Google Doc, where the author edits it:
**Hill Dwarf: All Dialogue**, https://docs.google.com/document/d/1Uzslc-xfkt2Yew9lQj-2stpIMU0l25s1yZUD0WnYCE0/edit

The doc has one heading per chapter. Lines read "Speaker: text", narration is in italics, and lines are in source order.
The author changes wording there, strikes through lines to cut them, and leaves comments.

## Scripts

- `extract.py ROOT OUT.json`: pulls every line from `game/*.js` (file, line number, speaker, text).
- `build_html.py LINES.json COMMIT OUT.html`: the doc as HTML, used only to create it the first time.
  The chapter headings are listed in this script. Add a heading when a new chapter file has dialogue.
- `diff.py OLD.json NEW.json`: what changed between two exports, chapter by chapter.

Snapshots are kept in `tests/out/dialogue-export/lines-<commit>.json` (not in git). The newest one
matches the doc. Its commit is written in the doc's opening paragraph.

## Keeping the doc up to date

Whenever dialogue changes on `main` (lines added, changed, or cut):

1. **Bring in the author's edits first.** Read the doc (Drive `read_file_content`) and compare it with
   the newest snapshot. If the author has changed anything, carry those changes into `game/*.js` (or ask)
   before touching the doc, so nothing of theirs is overwritten.
2. Export the new lines:
   `python3 tools/dialogue_doc/extract.py . tests/out/dialogue-export/lines-$(git rev-parse --short HEAD).json`
3. Compare: `python3 tools/dialogue_doc/diff.py <newest old snapshot> <the new one>`
4. **Edit the same doc in place** with the Google Docs connector: change the lines that changed, insert
   new lines where the diff puts them, and remove cut lines. Update the commit in the opening paragraph.
   Never make a new doc: the author keeps the link. (Drive can't replace a doc's contents, so in place
   means Docs edits.)
5. Read the doc back and check the changes landed.
