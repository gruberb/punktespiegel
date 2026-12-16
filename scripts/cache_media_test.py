import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.error import HTTPError

from PIL import Image

import cache_media as media


LOGO = media.SOURCE + "TeamLogo?teamId=2&width=200"
PHOTO = media.SOURCE + "PlayerLogo?playerId=42&width=290&teamId=2"


def picture(fmt="PNG", color="blue"):
    stream = io.BytesIO()
    Image.new("RGBA", (32, 32), color).save(stream, fmt)
    return "image/" + fmt.lower(), stream.getvalue()


class SourceTests(unittest.TestCase):
    def test_club_and_official_season_photo(self):
        with tempfile.TemporaryDirectory() as directory:
            data = Path(directory)
            (data / "seasons").mkdir()
            (data / "seasons/se-k00012026.json").touch()
            (data / "club-profiles").mkdir()
            (data / "club-profiles/0001.json").write_text(json.dumps({
                "teams": {"tm-k00000002": {"transfermarktClubId": 33}}
            }))
            url = "https://derivates.kicker.de/image/upload//c_thumb,g_face,h_290,w_290,z_0.55/v1/games/manager/2026/pl-k00000042.png"
            player = {"id": "pl-k00000042", "teamId": "tm-k00000002", "seasonImage": url}
            feed = json.dumps({"players": [player]})
            with patch.object(media, "download", return_value=("application/json", feed)):
                urls = media.image_sources(data, {media.filename(PHOTO)})
            self.assertEqual(urls["player-42-2.webp"], url)
            self.assertEqual(urls["team-2.webp"], "https://img.a.transfermarkt.technology/wappen/head/33.png")
            self.assertIsNone(media.portrait({**player, "id": "pl-k00000043"}, media.filename(PHOTO)))
            self.assertIsNone(media.portrait({**player, "seasonImage": "https://example.org/x.png"}, media.filename(PHOTO)))


class MediaTests(unittest.TestCase):
    def setUp(self):
        root = tempfile.TemporaryDirectory()
        self.addCleanup(root.cleanup)
        self.dist = Path(root.name)
        self.season = self.dist / "data/seasons/test.json"
        self.insights = self.dist / "data/insights/test.json"
        self.cache = self.dist / "media"
        for path in (self.season, self.insights):
            path.parent.mkdir(parents=True)
        self.build()
        sources = patch.object(media, "image_sources", return_value={
            media.filename(url): url for url in (LOGO, PHOTO, PHOTO[:-1] + "7")
        })
        sources.start()
        self.addCleanup(sources.stop)
        mock = patch.object(media, "download")
        self.download = mock.start()
        self.addCleanup(mock.stop)
        self.download.side_effect = lambda url: ("application/json", b"[]") if url.endswith("index.json") else picture()

    def build(self):
        self.season.write_text(json.dumps({
            "teams": [{"logoUrl": LOGO}],
            "players": [{"photoUrl": PHOTO}, {"photoUrl": PHOTO[:-1] + "7"}],
        }))
        self.insights.write_text(json.dumps({"rounds": [{"subjects": [
            {"imageUrl": PHOTO}, {"imageUrl": LOGO}, {"imageUrl": None},
        ]}]}))

    def test_localizes_once_per_club_and_reuses_fresh_files(self):
        media.cache_media(self.dist)
        self.assertEqual(self.download.call_count, 4)
        season = json.loads(self.season.read_text())
        self.assertEqual(season["teams"][0]["logoUrl"], "/media/team-2.webp")
        self.assertEqual([x["photoUrl"] for x in season["players"]],
                         ["/media/player-42-2.webp", "/media/player-42-7.webp"])
        subjects = json.loads(self.insights.read_text())["rounds"][0]["subjects"]
        self.assertEqual([s["imageUrl"] for s in subjects],
                         ["/media/player-42-2.webp", "/media/team-2.webp", None])
        with Image.open(self.cache / "team-2.webp") as image:
            self.assertEqual(image.format, "WEBP")
            image.load()
        self.build()
        self.download.reset_mock()
        media.cache_media(self.dist)
        self.download.assert_not_called()

    def test_refresh_replaces_only_valid_images(self):
        media.cache_media(self.dist)
        self.build()
        old = {path: path.read_bytes() for path in self.cache.glob("*.webp")}
        self.download.side_effect = [("text/html", b"blocked"), ("image/png", b"broken"), picture(color="red")]
        media.cache_media(self.dist, refresh_days=0, workers=1)
        self.assertEqual(sum(path.read_bytes() == data for path, data in old.items()), 2)
        self.assertNotIn(media.SOURCE, self.season.read_text())

    def test_denied_requests_stop_and_keep_prior_files(self):
        media.cache_media(self.dist)
        self.build()
        (self.cache / "player-42-7.webp").unlink()
        (self.cache / "index.json").write_text('["team-2.webp", "player-42-2.webp"]')
        self.download.reset_mock()
        self.download.side_effect = HTTPError(LOGO, 403, "blocked", {}, None)
        media.cache_media(self.dist, refresh_days=0, workers=1)
        self.download.assert_called_once_with(LOGO)
        self.assertEqual(json.loads(self.season.read_text())["players"][1]["photoUrl"], None)
        self.assertIn("/media/team-2.webp", self.insights.read_text())

    def test_eviction_restores_published_images_on_timeout(self):
        webp = picture("WEBP")
        self.download.side_effect = [("application/json", b'["team-2.webp"]'), TimeoutError(),
                                     webp, TimeoutError(), TimeoutError()]
        media.cache_media(self.dist, workers=1)
        self.assertEqual((self.cache / "team-2.webp").read_bytes(), webp[1])
        self.assertEqual(self.download.call_args_list[2].args, (media.PUBLISHED + "team-2.webp",))

    def test_unrecoverable_cache_aborts_publication(self):
        self.download.side_effect = [("application/json", b'["team-2.webp"]'), TimeoutError(), TimeoutError()]
        with self.assertRaises(TimeoutError):
            media.cache_media(self.dist, workers=1)
        self.assertIn(LOGO, self.season.read_text())

    def test_empty_first_run_publishes_scores_with_local_fallbacks(self):
        self.download.side_effect = [HTTPError(media.PUBLISHED, 404, "missing", {}, None),
                                     HTTPError(LOGO, 429, "retry later", {}, None)]
        media.cache_media(self.dist, workers=1)
        self.assertIsNone(json.loads(self.season.read_text())["teams"][0]["logoUrl"])
        self.assertIsNone(json.loads(self.season.read_text())["players"][0]["photoUrl"])
        self.assertNotIn(media.SOURCE, self.insights.read_text())
        self.assertEqual(json.loads((self.cache / "index.json").read_text()), [])

    def test_expired_budget_keeps_stale_files(self):
        media.cache_media(self.dist)
        self.build()
        self.download.reset_mock()
        media.cache_media(self.dist, refresh_days=0, fetch_seconds=0)
        self.download.assert_not_called()
        self.assertIn("/media/team-2.webp", self.season.read_text())

    def test_untrusted_addresses_are_never_fetched(self):
        for url in [LOGO + "&redirect=test", LOGO.replace("2&", "../&"), LOGO.replace("kicker.de", "example.org")]:
            self.assertIsNone(media.filename(url))
        self.assertIsNone(media.NoRedirect().redirect_request(None, None, 302, "", {}, LOGO))


if __name__ == "__main__":
    unittest.main()
