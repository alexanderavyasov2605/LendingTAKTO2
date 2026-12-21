"""Generate stable QR matrices. Run from repository root with ReportLab installed."""
import json
from pathlib import Path
from PIL import Image, ImageDraw
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel

root = Path(__file__).resolve().parents[1]
scenes = json.loads((root / "src/data/video-scenes.json").read_text(encoding="utf-8"))
output = {}
assets = root / "public/assets/video-qr"
assets.mkdir(parents=True, exist_ok=True)
for scene in scenes:
    qr = QRCode(None, QRErrorCorrectLevel.H)
    qr.addData(f"https://takto.uz/video/{scene['id']}")
    qr.make()
    output[scene["id"]] = ["".join("1" if module else "0" for module in row) for row in qr.modules]
    unit = 32
    side = (qr.moduleCount + 8) * unit
    image = Image.new("1", (side, side), 1)
    draw = ImageDraw.Draw(image)
    for y, row in enumerate(qr.modules):
        for x, module in enumerate(row):
            if module:
                left, top = (x + 4) * unit, (y + 4) * unit
                draw.rectangle((left, top, left + unit - 1, top + unit - 1), fill=0)
    image.save(assets / (scene["id"] + ".png"), dpi=(600, 600), optimize=True)
(root / "src/data/video-qr.json").write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
