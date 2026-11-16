import json, html, sys
d = {c["file"]: c for c in json.load(open(sys.argv[1]))}
order = [
 ("019-stormy-wood.js", "Prologue: The Stormy Wood"),
 ("020-tavern.js", "Chapter I: A Meeting of Heroes at Mossy Tavern"),
 ("030-glass-columns.js", "Chapter II: Walking Among the Glass Columns"),
 ("040-poppy-hill.js", "Chapter III: Poppies on the Hill"),
 ("050-ice-cave.js", "Chapter IV: Deep in the Cave of the Ice Elves"),
 ("060-potion-cabinet.js", "Chapter V: The Potion Master's Cabinet"),
 ("070-turnip-field.js", "Chapter VI: The Turnips Have Grown Appendages"),
 ("080-beetle-road.js", "Chapter VII: Procession of the Beetle-shelled Army"),
 ("090-cursed-mirror.js", "Chapter VIII: The Princess Found a Cursed Mirror"),
 ("100-orc-rain.js", "Chapter IX: Will the Orcs Attack in the Rain?"),
 ("110-belltower.js", "Chapter X: Balefire from the Belltower"),
 ("120-moonlit-fog.js", "Chapter XI: Running Through the Moonlit Fog"),
 ("130-raccoon-keep.js", "Chapter XII: Raccoon Bandits Have Occupied the Abandoned Keep"),
 ("135-merchants-highway.js", "Chapter XIII: The Merchants' Highway"),
 ("140-spring-akalea.js", "Chapter XIII: The Spring of Akalea"),
 ("145-bracket-tree.js", "Chapter XIII: The Bracket Tree"),
 ("150-grotto-lost-souls.js", "Chapter XIV: Inhabitants of the Grotto of Lost Souls"),
 ("160-plague-jealousy.js", "Chapter XV: A Plague of Jealousy on Unsuspecting Villagers"),
 ("170-green-king-wedding.js", "Chapter XVI: The Green King's Wedding"),
 ("180-horned-mountain.js", "Chapter XVII: The Arduous Climb of Horned Mountain"),
 ("190-mountaintop.js", "Chapter XVIII: Bloominglightmatter Phenomenon at Mountaintop"),
 ("195-inside-the-bloom.js", "Chapter XVIII: Inside the Bloom"),
 ("205-waking-at-home.js", "After the Story: Waking at Home"),
 ("200-mushroom-home.js", "After the Story: The Toadstool House"),
 ("210-dagger-uses.js", "Extras: The Dagger"),
 ("215-nevira-company.js", "Extras: Nevira in the Company"),
 ("217-odds-and-ends.js", "Extras: Odds and Ends"),
 ("010-settings.js", "Extras: Shared Lines"),
 ("015-chapters.js", "Extras: Shared Lines (Chapters)"),
 ("017-scene-helpers.js", "Extras: Shared Lines (Scenes)"),
]
assert set(f for f, _ in order) == set(d), set(d) ^ set(f for f, _ in order)
e = html.escape
out = ["<html><body>", "<h1>Hill Dwarf: All Dialogue</h1>",
 f"<p>Every spoken and narrated line in the game, chapter by chapter, in the order it appears in the code. Exported from main at commit {sys.argv[2]}.</p>",
 "<p>Edit the words freely. Keep the speaker names as they are, so each line can be matched back to the game. Narration has no name and is in italics. To cut a line, strike it through rather than deleting it. Comments are fine too. Lines can repeat (return visits, hints), so a change to one copy will be asked about for the others.</p>"]
for f, title in order:
    out.append(f"<h2>{e(title)}</h2>")
    for _, sp, tx in d[f]["lines"]:
        if sp in ("", "Narrator"): out.append(f"<p><i>{e(tx)}</i></p>")
        else: out.append(f"<p><b>{e(sp)}:</b> {e(tx)}</p>")
out.append("</body></html>")
open(sys.argv[3], "w").write("\n".join(out))
