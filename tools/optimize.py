import glob, os
from PIL import Image
n = 0
for p in glob.glob('public/images/**/*.jpg', recursive=True):
    Image.open(p).convert('RGB').save(os.path.splitext(p)[0] + '.webp', 'WEBP', quality=80, method=6)
    n += 1
print('webp files:', n)