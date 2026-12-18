"""Bygg alla distributioner från färdigheten och startsidans källor. Kräver Python 3.9+."""
import argparse
import base64
import io
import json
import re
import zipfile
from pathlib import Path

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
SKILL = ROOT / "game-studio"
if not SKILL.is_dir():
    SKILL = ROOT / ".agents" / "skills" / "game-studio"


def read(path):
    return path.read_text(encoding="utf-8").strip()


def as_bytes(value):
    return value if isinstance(value, bytes) else (value.rstrip() + "\n").encode("utf-8")


def archive(files):
    """Use a stable order and timestamps. Include only explicitly selected paths."""
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for path, data in sorted(files.items()):
            info = zipfile.ZipInfo(path, date_time=(2026, 12, 18, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, as_bytes(data), compress_type=zipfile.ZIP_DEFLATED)
    return buf.getvalue()


def make_catalog(groups):
    lines = ["# Uppdragskatalog", "",
             "Välj efter vad användaren ber om. Formuleringarna beskriver uppdrag att välja mellan. "
             "Kör enbart efterfrågade uppdrag. När någon ber om en översikt, visa grupperna och föreslå passande val."]
    for group in groups:
        lines.extend(["", "## " + group["name"]])
        for task in group["tasks"]:
            lines.extend(["", "**" + task["name"] + ".** " + task["request"]])
    return "\n".join(lines)


def build():
    groups = json.loads(read(TOOLS / "uppdrag.json"))
    skill = read(SKILL / "SKILL.md")
    core = skill.split("---\n", 2)[2].split("## Välj stöd efter uppdrag")[0].strip()
    links = re.findall(r"\(references/([a-z-]+)\.md\)", skill)
    catalog = make_catalog(groups)
    guides = {key: catalog if key == "uppdrag" else read(SKILL / "references" / (key + ".md"))
              for key in links}
    if not all(t["guide"] in {"", *guides} for g in groups for t in g["tasks"]):
        raise ValueError("En hänvisning i uppdragslistan saknas.")
    fields = [{"name": h.strip(), "hint": p.strip()} for h, p in
              re.findall(r"^## (.+)\n\n([^\n]+)", guides["projektkort"], re.M)]
    if len(fields) != 7:
        raise ValueError("Projektkortet ska ha sju rubriker.")
    card_names = "\n".join("## " + item["name"] for item in fields)
    core += ("\n\nVid överlämning i chatten, skriv ett komplett Markdown-block. "
             "Behåll dessa rubriker och fyll i aktuella uppgifter under varje rubrik.\n\n"
             "```markdown\n# Projektkort\n" + card_names + "\n```")
    instructions = (core + "\n\nOm Studiohandbok.txt finns i projektet, använd det avsnitt som passar "
                    "uppgiften. Uppdragskatalogen är en meny. Visa alternativen när jag ber om dem.")
    contents = "\n".join(f"{n}. {guide.splitlines()[0][2:]}" for n, guide in enumerate(guides.values(), 1))
    handbook = ("# Spelstudion · Studiohandbok\n\nLägg till filen i en chatt och skriv "
                "”Använd Studiohandbok.txt. Starta studion.” eller ange ett eget uppdrag. "
                "När du arbetar med handboken, följ grundinstruktionen och välj relevanta avsnitt. "
                "Katalogen är en meny med exempel, inte en lista att utföra.\n\n"
                + contents + "\n\n" + core + "\n\n" + "\n\n".join(guides.values()))
    native = {"SKILL.md": skill, "agents/openai.yaml": read(SKILL / "agents" / "openai.yaml"),
              **{f"references/{k}.md": text for k, text in guides.items()}}
    bundle = archive({"game-studio/" + key: text for key, text in native.items()})
    data = {"groups": groups, "fields": fields, "core": core, "guides": guides,
            "instructions": instructions, "handbook": handbook,
            "skill": base64.b64encode(bundle).decode("ascii")}
    safe_json = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    html = read(TOOLS / "start.html")
    for marker, value in [("/*STUDIO_STYLE*/", read(TOOLS / "stil.css")),
                          ("<!--STUDIO_ILLUSTRATION-->", read(TOOLS / "illustration.svg")),
                          ("/*STUDIO_CODE*/", read(TOOLS / "studio.js")),
                          ("<!--STUDIO_DATA-->", safe_json)]:
        if html.count(marker) != 1:
            raise ValueError(marker)
        html = html.replace(marker, value)
    result = {"STARTA.html": html, "ChatGPT/Projektinstruktioner.txt": instructions,
              "ChatGPT/Studiohandbok.txt": handbook, "game-studio.zip": bundle}
    full = {**result, "README.md": read(ROOT / "README.md"), "AGENTS.md": read(ROOT / "AGENTS.md")}
    full.update({".agents/skills/game-studio/" + key: value for key, value in native.items()})
    for src in ["bygg.py", "start.html", "stil.css", "studio.js", "illustration.svg", "uppdrag.json",
                "kontroll.py", "webbtest.cjs", "webbprov.cjs"]:
        full["verktyg/" + src] = read(TOOLS / src)
    result["Spelstudion.zip"] = archive({"Spelstudion/" + k: v for k, v in full.items()})
    outputs = {ROOT / path: as_bytes(value) for path, value in result.items()}
    outputs[SKILL / "references" / "uppdrag.md"] = as_bytes(catalog)
    return outputs


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Kontrollera utan att skriva.")
    args = parser.parse_args()
    stale = []
    for path, payload in build().items():
        if not path.exists() or path.read_bytes() != payload:
            if args.check:
                stale.append(str(path.relative_to(ROOT)))
                continue
            path.parent.mkdir(exist_ok=True, parents=True)
            path.write_bytes(payload)
        print(f"{str(path.relative_to(ROOT)):42} {len(payload):7} byte")
    if stale:
        raise SystemExit("Bygg om " + ", ".join(stale))
