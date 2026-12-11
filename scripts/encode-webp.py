import sys
from PIL import Image, ImageOps
src,dst,w=sys.argv[1:]
with Image.open(src) as im:
    im=ImageOps.exif_transpose(im).convert("RGB")
    im.thumbnail((int(w), 10000), Image.Resampling.LANCZOS)
    im.save(dst,"WEBP",quality=78,method=6)
