"""Localize club and player images in the finished Pages artifact, leaving source snapshots intact."""

import io
import json
import re
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPException
from pathlib import Path
from urllib.parse import urlsplit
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


def portrait(player, name):
    # Only accept the Managerspiel crop for this player or the club-specific
    # fallback from the same feed. Never fetch arbitrary nested image URLs.
    url = player.get("seasonImage") or ""
    if re.fullmatch(
        r"https://derivates\.kicker\.de/image/upload//?c_thumb,g_face,h_290,w_290,z_0\.55/"
        r"(?:v[0-9]+/)?games/manager/[0-9]{4}/pl-k[0-9]+\.png", url
    ) and url.endswith("/" + player["id"] + ".png"):
        return url
    historical = re.fullmatch(
        r"https://derivates\.kicker\.de/image/fetch/c_thumb,g_face,h_290,w_290,z_0\.6/"
        r"https://mediadb\.kicker\.de/[0-9]{4}/fussball/managerspiel-extra/xxl/([0-9]+)_([0-9]+)_[0-9]+\.png", url
    )
    if historical and name == f"player-{historical[1]}-{historical[2]}.webp":
        return url
    url = player.get("fallbackImage") or ""
    match = re.fullmatch(
        r"https://derivates\.kicker\.de/image/fetch/(?:c_fill,g_face|c_lpad),h_290,w_290/"
        r"https://derivates\.kicker\.de/image/fetch/b_rgb:00000000,f_png,c_lpad,w_755,h_755,g_north/"
        r"https://mediadb\.kicker\.de/[0-9]{4}/fussball/spieler/xl/([0-9]+)_([0-9]+)_[0-9]+\.(?:png|jpg)", url
    )
    if match and name == f"player-{match[1]}-{match[2]}.webp":
        return url
    return None


def image_sources(data, needed):
    urls = {}
    for path in sorted((data / "club-profiles").glob("*.json")):
        for team, profile in json.loads(path.read_bytes())["teams"].items():
            club = profile.get("transfermarktClubId")
            if re.fullmatch(r"tm-k[0-9]+", team) and isinstance(club, int) and club > 0:
                urls[f"team-{int(team[4:])}.webp"] = f"https://img.a.transfermarkt.technology/wappen/head/{club}.png"

    # Prefer the newest available portrait of each player at each club.
    seasons = sorted((data / "seasons").glob("*.json"), key=lambda p: p.stem[-4:], reverse=True)
    for path in seasons:
        if not re.fullmatch(r"se-k[0-9]{8}", path.stem):
            continue
        try:
            _, raw = download(f"https://www.kicker-libero.de/api/sportsdata/v1/client_database/{path.name}")
            for player in json.loads(raw)["players"]:
                # Historic feeds may omit photo or use the current club in its URL.
                if not re.fullmatch(r"pl-k[0-9]+", player.get("id") or "") or not re.fullmatch(r"tm-k[0-9]+", player.get("teamId") or ""):
                    continue
                name = f"player-{int(player['id'][4:])}-{int(player['teamId'][4:])}.webp"
                if name in needed and name not in urls and (url := portrait(player, name)):
                    urls[name] = url
        except (OSError, HTTPException, ValueError, KeyError, TypeError, AttributeError) as error:
            print(f"::warning::Bilddaten für {path.stem} fehlen: {error}")
            if isinstance(error, HTTPError) and error.code in (403, 429):
                break
    return urls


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
    blocked = set()
    needed = {name for name in sources.values()
              if not (media / name).exists() or (media / name).stat().st_mtime < cutoff}
    urls = image_sources(dist / "data", needed) if needed and fetch_seconds else {}

    def refresh(name):
        target = media / name
        if name not in needed:
            return "frisch"
        data = None
        url = urls.get(name)
        if url and urlsplit(url).hostname not in blocked and time.monotonic() < deadline:
            try:
                data = image_bytes(url)
            except HTTPError as error:
                if error.code in (403, 429):
                    blocked.add(urlsplit(url).hostname)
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
        counts = Counter(pool.map(refresh, sorted(sources.values(), key=lambda name: name.startswith("player-"))))
    available = {name for name in sources.values() if (media / name).is_file()}
    print("Bilder:", dict(counts))
    for host in blocked:
        print(f"::warning::{host} meldet HTTP 403 oder 429. Weitere Abrufe dort gestoppt.")

    if not available:
        print("::warning::Keine Bilder verfügbar. Spielstände werden mit Kürzeln veröffentlicht.")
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
