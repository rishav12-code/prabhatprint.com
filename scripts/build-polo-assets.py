"""Build transparent polo mockups from the generated product photos.

Run with: python3 scripts/build-polo-assets.py
Requires Pillow and opencv-python-headless (build-time tooling only).
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "public" / "images"

for side in ("front", "back"):
    src = ROOT / f"polo-{side}.jpg"
    image = cv2.imread(str(src))
    h, w = image.shape[:2]
    # Hand-guided silhouette gives GrabCut a clean safe region; it still detects real
    # garment edges and shadows instead of clipping the shirt into a geometric shape.
    if side == "front":
        coords = [(0.42,.085),(.58,.085),(.67,.12),(.83,.165),(.95,.335),(.99,.465),(.78,.50),(.755,.43),(.765,.75),(.78,.9),(.71,.93),(.25,.93),(.23,.85),(.235,.43),(.21,.50),(.01,.465),(.05,.335),(.17,.165),(.34,.12)]
    else:
        coords = [(0.42,.105),(.58,.105),(.70,.14),(.83,.18),(.96,.345),(.98,.48),(.78,.51),(.755,.43),(.77,.78),(.79,.89),(.71,.925),(.25,.925),(.22,.82),(.235,.43),(.21,.51),(.02,.48),(.04,.345),(.17,.18),(.30,.14)]
    polygon = np.array([[(round(x*w), round(y*h)) for x,y in coords]], np.int32)
    mask = np.full((h,w), cv2.GC_BGD, np.uint8)
    cv2.fillPoly(mask, polygon, cv2.GC_PR_FGD)
    # Definite fabric in the torso prevents white shirt from being confused with light background.
    cv2.rectangle(mask, (round(.36*w),round(.32*h)),(round(.64*w),round(.79*h)), cv2.GC_FGD, -1)
    cv2.grabCut(image,mask,None,np.zeros((1,65),np.float64),np.zeros((1,65),np.float64),8,cv2.GC_INIT_WITH_MASK)
    foreground=np.uint8(np.where((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD),255,0))
    count, labels, stats, _=cv2.connectedComponentsWithStats(foreground)
    largest=1+np.argmax(stats[1:,cv2.CC_STAT_AREA]) if count>1 else 0
    foreground=np.uint8(labels==largest)*255
    foreground=cv2.morphologyEx(foreground,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8))
    # A button or stitch must not become a transparent hole in a recoloured polo.
    inverse=255-foreground
    holes, hole_labels, hole_stats, _=cv2.connectedComponentsWithStats(inverse)
    for component in range(1,holes):
        x,y,ww,hh,area=hole_stats[component]
        if x>0 and y>0 and x+ww<w and y+hh<h and area<1500:
            foreground[hole_labels==component]=255
    alpha=cv2.GaussianBlur(foreground,(5,5),.9)
    rgba=cv2.cvtColor(image,cv2.COLOR_BGR2RGBA)
    rgba[:,:,3]=alpha
    # Preserve a consistent square crop for front and back studio alignment.
    crop=rgba[round(.04*h):round(.95*h),round(.02*w):round(.98*w)]
    square=max(crop.shape[:2]); canvas=np.zeros((square,square,4),np.uint8)
    x=(square-crop.shape[1])//2; y=(square-crop.shape[0])//2
    canvas[y:y+crop.shape[0],x:x+crop.shape[1]]=crop
    output=Image.fromarray(canvas,"RGBA").resize((900,900),Image.Resampling.LANCZOS)
    dst=ROOT / f"polo-{side}-cut.png"
    output.save(dst,optimize=True)
    print(side,"foreground pixels",int(foreground.sum()/255),"output",dst, dst.stat().st_size,"bytes")
