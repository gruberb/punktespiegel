"""Localize kicker images in the finished Pages artifact, leaving source snapshots intact."""

import io
import json
import re
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPException
from pathlib import Path
from threading import Event
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener

from PIL import Image

SOURCE = "https://sportsfeed.kicker.de/MediaService/"
PUBLISHED = "https://punktespiegel.org/media/"
MAX_BYTES = 2 * 1024 * 1024
REFRESH_DAYS = 7
WORKERS = 5
FETCH_SECONDS = 900
MEDIA_FIELDS = ("logoUrl", "photoUrl", "imageUrl")


class NoRedirect(HTTPRedirectHandler):
    # Snapshot values must never send the runner to an unrelated server.
    def redirect_request(self, *args):
        return None


def filename(url):
    if not isinstance(url, str) or not url.startswith(SOURCE):
        return None
    path = url[len(SOURCE):]
    if match := re.fullmatch(r"TeamLogo\?teamId=([0-9]+)&width=200", path):
        return f"team-{match[1]}.webp"
    # A transferred player can have different photos for different clubs.
    if match := re.fullmatch(r"PlayerLogo\?playerId=([0-9]+)&width=290&teamId=([0-9]+)", path):
        return f"player-{match[1]}-{match[2]}.webp"
    return None


def download(url):
    request = Request(url, headers={"User-Agent": "Punktespiegel/1.0 (+https://punktespiegel.org/)"})
    with build_opener(NoRedirect).open(request, timeout=8) as response:
        if response.status != 200:
            raise ValueError("Unvollständige Antwort")
        data = response.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise ValueError("Datei zu groß")
        return response.headers.get_content_type(), data


def image_bytes(url):
    mime, data = download(url)
    if mime not in {"image/png", "image/jpeg", "image/webp"}:
        raise ValueError("Unerwarteter Bildtyp")
    with Image.open(io.BytesIO(data), formats=["PNG", "JPEG", "WEBP"]) as image:
        if not (16 <= image.width <= 1024 and 16 <= image.height <= 1024):
            raise ValueError("Ungültige Bildgröße")
        image.load()
        if url.startswith(PUBLISHED):
            if image.format != "WEBP":
                raise ValueError("Ungültiges Cacheformat")
            return data
        output = io.BytesIO()
        image.save(output, "WEBP", quality=88)
        return output.getvalue()


def previous_files():
    # GitHub can evict Actions caches. Recover the deployed files on a cold run.
    try:
        _, data = download(PUBLISHED + "index.json")
    except HTTPError as error:
        if error.code == 404:
            return set()
        raise
    entries = json.loads(data)
    if not isinstance(entries, list) or not all(isinstance(name, str) for name in entries):
        raise ValueError("Ungültiger Bildindex")
    return set(entries)


def cache_media(dist, refresh_days=REFRESH_DAYS, workers=WORKERS, fetch_seconds=FETCH_SECONDS):
    media = dist / "media"
    media.mkdir(exist_ok=True)
    files = [path for folder in ("seasons", "insights")
             for path in (dist / "data" / folder).glob("*.json")]
    sources = {}

    def collect(record):
        for key in MEDIA_FIELDS:
            if name := filename(record.get(key)):
                sources[record[key]] = name
        return record

    for path in files:
        json.loads(path.read_bytes(), object_hook=collect)
    if not sources:
        raise ValueError("Keine kicker-Bildadressen in den Saisondateien gefunden")

    index = media / "index.json"
    previous = set(json.loads(index.read_bytes())) if index.exists() else previous_files()
    cutoff = time.time() - refresh_days * 86400
    # Leave time for JSON updates and artifact upload even on a slow upstream.
    deadline = time.monotonic() + fetch_seconds
    blocked = Event()

    def refresh(url):
        name = sources[url]
        target = media / name
        if target.exists() and target.stat().st_mtime >= cutoff:
            return "frisch"
        data = None
        if not blocked.is_set() and time.monotonic() < deadline:
            try:
                data = image_bytes(url)
            except HTTPError as error:
                if error.code in (403, 429):
                    blocked.set()
            except (OSError, HTTPException, ValueError, SyntaxError, Image.DecompressionBombError):
                pass
        status = "aktualisiert"
        if data is None:
            if target.exists():
                return "beibehalten"
            if name not in previous:
                return "fehlend"
            # Fail the build if an evicted file cannot be recovered. Pages keeps
            # the previous deployment instead of publishing a broken reference.
            data = image_bytes(PUBLISHED + name)
            status = "wiederhergestellt"
        temporary = target.with_suffix(".tmp")
        temporary.write_bytes(data)
        temporary.replace(target)
        return status

    with ThreadPoolExecutor(max_workers=workers) as pool:
        counts = Counter(pool.map(refresh, sorted(sources, key=lambda url: sources[url].startswith("player-"))))
    available = {name for name in sources.values() if (media / name).is_file()}
    print("Bilder:", dict(counts))
    if blocked.is_set():
        print("::warning::kicker meldet HTTP 403 oder 429. Weitere Abrufe für diesen Lauf gestoppt.")

    if not available:
        raise RuntimeError("Kein Bild verfügbar. Die bestehende Website bleibt online.")
    index.write_text(json.dumps(sorted(available)))

    def localize(record):
        for key in MEDIA_FIELDS:
            url = record.get(key)
            if isinstance(url, str) and url.startswith(SOURCE):
                name = sources.get(url)
                record[key] = f"/media/{name}" if name in available else None
        return record

    for path in files:
        data = json.loads(path.read_bytes(), object_hook=localize)
        path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
    cache_media(Path("frontend/dist"))
