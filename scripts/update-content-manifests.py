import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFESTS = (
    ("notes", ROOT / "content/notes", ROOT / "content/notes-manifest.json"),
    ("items", ROOT / "content/gallery", ROOT / "content/gallery-manifest.json"),
)

def main():
    for key, directory, manifest_path in MANIFESTS:
        # FIX: Changed path.name to path.stem to remove the .md extension
        filenames = sorted(
            path.stem for path in directory.glob("*.md") if path.is_file()
        )
        manifest_path.write_text(
            json.dumps({key: filenames}, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

if __name__ == "__main__":
    main()
