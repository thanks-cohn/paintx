"""Archive a clean production build and verify the install-root contract."""
import hashlib
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
source = root / "build/paintx"
artifact = root / "PaintX-licensing-candidate.zip"
with ZipFile(artifact, "w") as output:
    for file in sorted(source.rglob("*")):
        if not file.is_file():
            continue
        name = file.relative_to(source).as_posix()
        if file.is_symlink() or any(part.startswith(".") or part in {"node_modules", "tests"} for part in Path(name).parts):
            raise ValueError(name)
        if file.suffix not in {".js", ".css", ".json", ".html", ".png", ".svg", ".ttf", ".txt"}:
            raise ValueError(name)
        entry = ZipInfo(name)
        entry.external_attr = 0o100644 << 16
        output.writestr(entry, file.read_bytes(), ZIP_DEFLATED, compresslevel=9)

with ZipFile(artifact) as archive:
    assert archive.testzip() is None
    manifest = json.loads(archive.read("manifest.json"))
    assert manifest["manifest_version"] == 3
    assert manifest["version"] == "0.2.0" and "Licensing candidate" in manifest["version_name"]
    assert not any(manifest.get(key) for key in ("permissions", "content_scripts"))
    assert manifest["host_permissions"] == ["https://symmutvipaafyreltxuq.supabase.co/*"]
    required = ["MIT-LICENSE.txt", "NOTICES.txt", "fonts/LICENSE.txt", manifest["background"]["service_worker"]]
    required.extend(manifest["icons"].values())
    required.extend(manifest["action"]["default_icon"].values())
    required.extend(re.findall(r'(?:src|href)="([^"#?]+)', archive.read("index.html").decode()))
    required.extend(f"fonts/Liberation{face}-{style}.ttf" for face in ("Mono", "Sans", "Serif")
                    for style in ("Regular", "Italic", "Bold", "BoldItalic"))
    for name in required:
        assert archive.getinfo(name).file_size > 0, name
    print(len(archive.namelist()), "files verified")
print(hashlib.sha256(artifact.read_bytes()).hexdigest(), artifact.name)
