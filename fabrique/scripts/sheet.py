import sys; from PIL import Image
pre, out, *ts = sys.argv[1:]
im = Image.new('RGB', (270 * len(ts), 480))
for i, t in enumerate(ts): im.paste(Image.open(f'{pre}_{t}.jpg').resize((270, 480)), (i * 270, 0))
im.save(out)
