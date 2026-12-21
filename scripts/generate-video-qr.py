"""Generate stable QR matrices. Run from repository root with ReportLab installed."""
import json
from pathlib import Path
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel

root = Path(__file__).resolve().parents[1]
scenes = json.loads((root / "src/data/video-scenes.json").read_text(encoding="utf-8"))
output = {}
for scene in scenes:
    qr = QRCode(None, QRErrorCorrectLevel.H)
    qr.addData(f"https://takto.uz/video/{scene['id']}")
    qr.make()
    output[scene["id"]] = ["".join("1" if module else "0" for module in row) for row in qr.modules]
(root / "src/data/video-qr.json").write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
