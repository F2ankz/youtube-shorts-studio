from pathlib import Path
from PIL import Image

PROJ = Path(__file__).resolve().parent
QA = PROJ / "episodes" / "ep01_qa"
THUMB = PROJ / "output" / "ep01_ww1_wrong_turn_thumb.jpg"


def main():
    # Crop Thai text regions ONLY for visual QA inspection (no text drawing in Pillow!)
    if THUMB.exists():
        im = Image.open(THUMB)
        im.crop((40, 120, 1040, 430)).save(QA / "zoom_thumb_header.png")

    for name in ["qa_s1_hook.png", "qa_s4_cutaway.png", "qa_s6_treaty.png", "qa_s7_versailles.png"]:
        p = QA / name
        if p.exists():
            im = Image.open(p)
            # Crop subtitle zone (y: 1260..1520) and header zone (y: 140..540)
            im.crop((60, 1250, 1020, 1520)).save(QA / f"zoom_sub_{name}")
            im.crop((60, 150, 1020, 560)).save(QA / f"zoom_top_{name}")
            print("Cropped QA zooms for", name)


if __name__ == "__main__":
    main()
