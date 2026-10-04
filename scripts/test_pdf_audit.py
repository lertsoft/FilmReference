"""Behavioral regressions for content identity and safe acquisition, without network."""
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("audit", Path(__file__).with_name("audit-datasheets.py"))
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)
manifest = json.loads(audit.MANIFEST.read_text())
portra = next(d for d in manifest["documents"] if d["id"] == "kodak_portra_400")


class AuditTests(unittest.TestCase):
    def test_same_page_count_different_speed_is_rejected_by_content(self):
        wrong = (audit.ROOT / "static/datasheets/kodak_portra_160.pdf").read_bytes()
        with self.assertRaisesRegex(ValueError, "Wrong PDF identity"):
            audit.inspect_pdf(wrong, portra)

    def test_html_disguised_as_pdf_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "not a PDF"):
            audit.inspect_pdf(b"<html>Temporarily unavailable</html>")

    def test_public_copy_requires_reviewed_bytes(self):
        data = (audit.ROOT / portra["repositoryPath"]).read_bytes()
        doc = {**portra, "publicPath": "/research-assets/documents/portra.pdf"}
        with tempfile.TemporaryDirectory() as directory, patch.object(audit, "ROOT", Path(directory)):
            canonical = audit.ROOT / doc["repositoryPath"]
            canonical.parent.mkdir(parents=True)
            canonical.write_bytes(data)
            public = audit.ROOT / ("static" + doc["publicPath"])
            public.parent.mkdir(parents=True)
            public.write_bytes(data)
            self.assertFalse(audit.verify({"documents": [doc]})["errors"])
            public.write_bytes(b"%PDF-replaced copy")
            result = audit.verify({"documents": [doc]})
            self.assertTrue(any("public PDF checksum" in error for error in result["errors"]))
            self.assertEqual(canonical.read_bytes(), data)

    def test_extensionless_film_download_is_discovered_without_camera_manuals(self):
        parser = audit.DocumentLinks()
        parser.feed("""<a href='/get/film' onclick="track('purple-film-guide.pdf')">Film</a>
                       <a href='/get/camera' onclick="track('camera-manual.pdf')">Camera</a>""")
        self.assertEqual(parser.links, {"/get/film"})

    def test_restore_refuses_changed_source_and_preserves_existing_file(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(audit, "ROOT", Path(directory)):
            with patch.object(audit, "fetch", return_value=(b"%PDF-new incorrect sheet", {})):
                self.assertTrue(audit.restore({"documents": [portra]})["errors"])
                self.assertFalse((audit.ROOT / portra["repositoryPath"]).exists())
            path = audit.ROOT / portra["repositoryPath"]
            path.parent.mkdir(parents=True)
            path.write_bytes(b"local work in progress")
            with patch.object(audit, "fetch") as fetch:
                result = audit.restore({"documents": [portra]})
                self.assertTrue(result["errors"])
                fetch.assert_not_called()
                self.assertEqual(path.read_bytes(), b"local work in progress")

    def test_restore_downloads_reviewed_bytes_once(self):
        data = (audit.ROOT / portra["repositoryPath"]).read_bytes()
        with tempfile.TemporaryDirectory() as directory, patch.object(audit, "ROOT", Path(directory)):
            with patch.object(audit, "fetch", return_value=(data, {})) as fetch:
                first = audit.restore({"documents": [portra]})
                second = audit.restore({"documents": [portra]})
                self.assertEqual(first["restored"], [portra["id"]])
                self.assertEqual(second["alreadyPresent"], [portra["id"]])
                self.assertFalse(first["errors"])
                self.assertEqual(fetch.call_count, 1)


if __name__ == "__main__":
    unittest.main()
