from pathlib import Path
p=Path(__file__).parent
read=lambda f:(p/f).read_text(encoding="utf-8-sig")
(p/"index.html").write_text(read("shell.html").replace("/*BUNDLE*/","\n".join(read(f) for f in ["atlas.js","vista.js","animation.js","game.js"])),encoding="utf8")
