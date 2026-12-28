# Trims and shrinks art/out/*.png into src/art/*.webp. Run after render.py.
import os, subprocess
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); out = here + '/../src/art'; os.makedirs(out, exist_ok=True)
def save(im, name, q=86): im.save('/tmp/_g.png'); subprocess.run(['cwebp', '-quiet', '-q', str(q), '-alpha_q', '90', '/tmp/_g.png', '-o', f'{out}/{name}.webp'], check=True); os.remove('/tmp/_g.png')
def get(n): return Image.open(f'{here}/out/{n}.png').convert('RGBA')
def trim(im): return im.crop(im.getchannel('A').point(lambda v: 255 * (v > 6)).getbbox())
for s in ('empty', 'typed', 'dark', 'ring', 'lit'): save(trim(get(f'disc-{s}')).resize((220, 220)), f'disc-{s}')
for s in ('plain', 'dark', 'ring', 'lit', 'wide'): save(trim(get(f'key-{s}')), f'key-{s}')
save(trim(get('button')), 'button'); save(trim(get('panel')), 'panel', 80); t = trim(get('title')); save(t.resize((900, round(900 * t.height / t.width))), 'title', 90)
box = get('worm-off').getchannel('A').point(lambda v: 255 * (v > 6)).getbbox(); print('worm box', box)
for s in ('off', 'lit'): w = get(f'worm-{s}').crop(box); save(w.resize((600, round(600 * w.height / w.width))), f'worm-{s}')
f = np.asarray(get('forest').convert('RGB')).astype(float); h, w, _ = f.shape; x = np.linspace(-1, 1, w)[None, :, None]; y = np.linspace(0, 1, h)[:, None, None] # quieter behind the letters
f *= 1 - .5 * np.exp(-(x / .3) ** 4) * np.clip(1.25 - y * .5, 0, 1); f += np.random.default_rng(1).normal(0, 1.3, (h, w, 1)); save(Image.fromarray(np.clip(f, 0, 255).astype('uint8')), 'forest', 80)
