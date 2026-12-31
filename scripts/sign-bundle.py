"""Signs an Android App Bundle for Google Play. Needs only Python and OpenSSL, no Java.

    python scripts/sign-bundle.py unsigned.aab signed.aab KEY_FOLDER

KEY_FOLDER holds upload-key.pem (encrypted), upload-cert.pem and password.txt. Keep it out of the repository.
"""
import base64, hashlib, subprocess, sys, tempfile, zipfile
from pathlib import Path

src, dst, keys = sys.argv[1], sys.argv[2], Path(sys.argv[3])


def digest(b: bytes) -> str:
    return base64.b64encode(hashlib.sha256(b).digest()).decode()


def line(name: str, value: str) -> bytes:
    """One manifest attribute. Lines hold 72 bytes at most and continue after a space."""
    raw, out = f"{name}: {value}".encode(), b""
    while len(raw) > 70:
        out, raw = out + raw[:70] + b"\r\n", b" " + raw[70:]
    return out + raw + b"\r\n"


with zipfile.ZipFile(src) as z:
    entries = [(i, z.read(i)) for i in z.infolist() if not i.is_dir()]
old = [i.filename for i, _ in entries if i.filename.upper().startswith("META-INF/") and i.filename.upper().endswith((".SF", ".RSA", ".EC", ".DSA"))]
if old:
    sys.exit(f"Already signed: {old}")
entries = [(i, b) for i, b in entries if i.filename != "META-INF/MANIFEST.MF"]

head = line("Manifest-Version", "1.0") + b"\r\n"
sections = [line("Name", i.filename) + line("SHA-256-Digest", digest(b)) + b"\r\n" for i, b in entries]
manifest = head + b"".join(sections)
sf = line("Signature-Version", "1.0") + line("SHA-256-Digest-Manifest", digest(manifest)) + line("SHA-256-Digest-Manifest-Main-Attributes", digest(head)) + b"\r\n"
sf += b"".join(line("Name", i.filename) + line("SHA-256-Digest", digest(s)) + b"\r\n" for (i, _), s in zip(entries, sections))

with tempfile.TemporaryDirectory() as tmp:
    text = Path(tmp) / "UPLOAD.SF"
    text.write_bytes(sf)
    rsa = subprocess.run(
        ["openssl", "cms", "-sign", "-binary", "-noattr", "-md", "sha256", "-outform", "DER", "-in", str(text),
         "-signer", str(keys / "upload-cert.pem"), "-inkey", str(keys / "upload-key.pem"), "-passin", f"file:{keys / 'password.txt'}"],
        check=True, capture_output=True).stdout

with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as out:
    for name, body in (("META-INF/MANIFEST.MF", manifest), ("META-INF/UPLOAD.SF", sf), ("META-INF/UPLOAD.RSA", rsa)):
        out.writestr(name, body)
    for i, b in entries:
        out.writestr(i, b, compress_type=i.compress_type)
print(f"Signed {len(entries)} files: {dst}")
