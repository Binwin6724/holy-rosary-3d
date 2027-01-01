"""Signs a release APK for direct download (APK Signature Scheme v2, Android 7 and later). Needs only Python and OpenSSL, no Java.

    python scripts/sign-apk.py unsigned.apk signed.apk KEY_FOLDER

KEY_FOLDER holds upload-key.pem (encrypted), upload-cert.pem and password.txt. Keep it out of the repository.
Format: https://source.android.com/docs/security/features/apksigning/v2
"""
import hashlib, struct, subprocess, sys, tempfile
from pathlib import Path

src, dst, keys = sys.argv[1], sys.argv[2], Path(sys.argv[3])
RSA_SHA256, V2, MAGIC = 0x0103, 0x7109871A, b"APK Sig Block 42"


def lp(b: bytes) -> bytes:
    """A value preceded by its length."""
    return struct.pack("<I", len(b)) + b


def openssl(*args: str) -> bytes:
    return subprocess.run(["openssl", *args], check=True, capture_output=True).stdout


apk = Path(src).read_bytes()
end = apk.rfind(b"PK\x05\x06")
size, start = struct.unpack("<II", apk[end + 12:end + 20])
if end < 0 or start + size != end or struct.unpack("<H", apk[end + 20:end + 22])[0] != len(apk) - end - 22:
    sys.exit("Not a plain APK")
if apk[start - 16:start] == MAGIC:
    sys.exit("Already signed")
entries, directory, eocd = apk[:start], apk[start:end], apk[end:]

chunks = [part[i:i + 2**20] for part in (entries, directory, eocd) for i in range(0, len(part), 2**20)]
hashes = b"".join(hashlib.sha256(b"\xa5" + struct.pack("<I", len(c)) + c).digest() for c in chunks)
digest = hashlib.sha256(b"\x5a" + struct.pack("<I", len(chunks)) + hashes).digest()

cert = str(keys / "upload-cert.pem")
with tempfile.TemporaryDirectory() as tmp:
    spki, data = Path(tmp) / "public.pem", Path(tmp) / "signed-data"
    spki.write_bytes(openssl("x509", "-in", cert, "-noout", "-pubkey"))
    public = openssl("pkey", "-pubin", "-in", str(spki), "-outform", "DER")
    signed = lp(lp(struct.pack("<I", RSA_SHA256) + lp(digest))) + lp(lp(openssl("x509", "-in", cert, "-outform", "DER"))) + lp(b"")
    data.write_bytes(signed)
    signature = openssl("dgst", "-sha256", "-sign", str(keys / "upload-key.pem"), "-passin", f"file:{keys / 'password.txt'}", str(data))

signer = lp(signed) + lp(lp(struct.pack("<I", RSA_SHA256) + lp(signature))) + lp(public)
value = struct.pack("<I", V2) + lp(lp(signer))
pairs = struct.pack("<Q", len(value)) + value
length = struct.pack("<Q", len(pairs) + 24)
block = length + pairs + length + MAGIC
Path(dst).write_bytes(entries + block + directory + eocd[:16] + struct.pack("<I", start + len(block)) + eocd[20:])
print(f"Signed {dst}, SHA-256 {hashlib.sha256(Path(dst).read_bytes()).hexdigest()}")
