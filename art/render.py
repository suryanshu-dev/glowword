# blender -b -P art/render.py -- disc-lit worm ...   (no names: everything)
import sys, os, math, random
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from kit import *
FONT = here + '/../node_modules/@fontsource/vollkorn/files/vollkorn-latin-900-normal.woff2'
AMBER = '#ffb531'

def wood(light, dark, rings=True, rough=.65, scale=1):
    m = mat(light, rough, .3, 60); t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); i = b.inputs
    co = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (.13, -.08, 0) if rings else (random.random() * 5, random.random() * 5, 0); mp.inputs['Scale'].default_value = (scale, scale, 0) if rings else (.35 * scale, 2.6 * scale, .35)
    w = t.nodes.new('ShaderNodeTexWave'); w.wave_type = 'RINGS' if rings else 'BANDS'
    if rings: w.rings_direction = 'Z'
    else: w.bands_direction = 'Y'
    w.inputs['Scale'].default_value = 3.4 if rings else 1.1; w.inputs['Distortion'].default_value = 6 if rings else 5; w.inputs['Detail'].default_value = 4; w.inputs['Detail Scale'].default_value = .55 if rings else 1.2
    r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = lin(dark); r.color_ramp.elements[1].color = lin(light); r.color_ramp.elements[1].position = .75
    t.links.new(co.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], w.inputs['Vector']); t.links.new(next(o for o in w.outputs if o.name in ('Fac', 'Factor')), r.inputs[0]); t.links.new(r.outputs[0], i['Base Color']); return m

def resin():
    m = mat('#8a3f06', .12, coat=1); t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); co = t.nodes.new('ShaderNodeTexCoord')
    ln = t.nodes.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = lin('#ffcf45'); r.color_ramp.elements[1].color = lin('#ee7d08'); r.color_ramp.elements[1].position = 1
    t.links.new(co.outputs['Object'], ln.inputs[0]); t.links.new(next(o for o in ln.outputs if o.name == 'Value'), r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .95; return m

def top(w, h, ortho, samples=96):
    fresh(w, h, samples, fill=.55, fill_colour=(.7, .85, 1), sun=2.6, sun_colour=(1, .88, .7), sun_dir=(48, 0, -40)); camera((0, 0, 20), (0, .0001, 0), ortho=ortho)

STATES = dict(empty=('#1d2a22', '#131d17'), typed=('#e2b67c', '#b98247'), dark=('#2c2620', '#15110e'), ring=('#5a3c22', '#3a2413'), lit=None)
def disc(state):
    def go():
        top(320, 320, 2.3); random.seed(3); N = 240; bark = mat('#3b2819' if state != 'empty' else '#1b241c', .95, 1, 18, vary=.5)
        wob = lambda a, z: 1 + .018 * math.sin(a * 7 + 1) + .014 * math.sin(a * 13) + .01 * math.sin(a * 29 + z * 9)
        lathe([(.9, -.2), (1.03, -.1), (1.06, .05), (1.02, .17), (.95, .2), (.9, .17), (.885, .1)], N, lambda j, k: 0, [bark], wob)
        face = resin() if state == 'lit' else wood(*STATES[state])
        z = {'empty': -.12, 'lit': .1}.get(state, .13); dome = .09 if state == 'lit' else .012
        lathe([(.93, z - .06)] + [(.92 * math.sin(a / 12 * math.pi / 2), z + dome * math.cos(a / 12 * math.pi / 2)) for a in range(12, -1, -1)][:-1] + [(.001, z + dome)], N, lambda j, k: 0, [face], lambda a, z: 1)
        if state == 'ring': tube([(.76 * math.cos(a / 120 * math.tau), .76 * math.sin(a / 120 * math.tau), .15) for a in range(120)], .055, resin_flat(), True)
    return go
def resin_flat(): return mat('#ffa51f', .2, coat=1, glow=.8)

def key(state, wide=False, tall=1.25):
    def go():
        W = 1.75 if wide else 1; top(round(200 * W), round(200 * tall), max(W, tall) * 1.0 + .001); random.seed(8 if wide else 5)
        m = resin() if state == 'lit' else wood(*{'plain': ('#a8743f', '#7d4f27'), 'dark': ('#2b241d', '#171310'), 'ring': ('#5a3c22', '#3a2413')}[state], rings=False, scale=1.6)
        edge = mat('#4a2e18' if state != 'dark' else '#120e0b', .9, .5, 20)
        box((0, -.02, -.12), (W * .93, tall * .93, .2), edge, .09); box((0, .015, .02), (W * .91, tall * .89, .2), m, .085)
        if state == 'ring':
            a, b, r = W * .36, tall * .355, .1; pts = []
            for cx, cy, s in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)):
                for q in range(9): g = (s + q / 8) * math.pi / 2; pts.append((cx * (a - r) + r * math.cos(g), .015 + cy * (b - r) + r * math.sin(g), .125))
            tube(pts, .032, resin_flat(), True)
    return go

def panel():
    top(900, 1000, 5); random.seed(2)
    for i in range(6): box((random.uniform(-.03, .03), 2.03 - i * .81, 0), (4.38, .785, .25), wood('#4d331d', '#2c1b0e', rings=False, scale=.8), .05)
    for x in (-1.95, 1.95):
        for i in range(6): ball((x, 2.03 - i * .81, .12), .05, mat('#8b8478', .35, metal=1), (1, 1, .5), 20)
def button():
    top(640, 200, 3.2); box((0, -.03, -.1), (3.06, .86, .2), mat('#4a2e18', .9, .5, 20), .12); box((0, .02, .03), (3.02, .8, .22), wood('#ffc65c', '#ee982b', rings=False), .1)

def worm(lit):
    def go():
        fresh(1060, 460, 128, fill=.45, fill_colour=(.6, .8, 1), sun=2.4, sun_dir=(50, 0, -35)); camera((0, -20, 1.6), (0, 0, .22), ortho=5.3)
        skin = mat('#7e9a4d', .5, .35, 26, coat=.3, sss=.2, vary=.2); rim = mat('#54682f', .6, .3, 26); shine = mat('#ff9d1c', .35, .3, 20, coat=.5, glow=.5)
        for i in range(5):
            x, z, r = -2.02 + i * .76, (.0, .1, .16, .12, .03)[i], (.42, .5, .54, .52, .5)[i]; ball((x, 0, z - .1), r, shine if lit else skin, (.93, 1, 1)); tube([(x + r * .82, r * .55 * math.cos(a / 40 * math.tau), z - .1 + r * .55 * math.sin(a / 40 * math.tau)) for a in range(40)], .05, rim, True)
            for y in (-.28,): cone((x, y - .1, z - .1 - r), .07, .1, .16, rim, 16)
        head = mat('#a9793f', .5, .25, 24, coat=.3, sss=.2); black, white = mat('#120c07', .08, coat=1), mat('#ffffff', .2, glow=.4)
        ball((1.85, 0, .22), .62, head)
        for dx in (.02, .42): ball((1.85 + dx, -.55 + dx * .12, .34), .115, black, (.85, .6, 1.1)); ball((1.85 + dx - .03, -.63 + dx * .12, .39), .034, white)
        for dx in (-.2,): ball((1.85 + dx, -.5 + abs(dx) * .3, .12), .085, mat('#d8694a', .8), (1, .4, .7))
        tube([(1.85 + .22 + .13 * math.cos(math.pi + a / 12 * math.pi), -.6, .2 + .1 * math.sin(math.pi + a / 12 * math.pi)) for a in range(13)], .02, black)
        for k in (-1, 1): p = [(1.85 + k * (.16 + t * .02), 0, .78 + t * .055 - (t / 9) ** 2 * .06) for t in range(8)]; tube(p, .028, rim); ball(p[-1], .075, shine if lit else head)
    return go

def title():
    fresh(1500, 420, 128, fill=.4, fill_colour=(.6, .8, 1), sun=2.2); camera((0, -12, .8), (0, 0, 0), ortho=7.3)
    words('Glowword', FONT, mat('#f79a1b', .25, .12, 30, coat=.6, glow=.45), None, 1.6, .12, .04)

def forest():
    s = fresh(2200, 1300, 96, fill=.7, fill_colour=(.2, .42, .45), sun=2.6, sun_colour=(.55, .8, 1), sun_dir=(-55, 0, 25)); s.render.film_transparent = False; camera((0, -16, 2.7), (0, 0, 2.3), lens=36)
    from mathutils import noise
    random.seed(11); fog = ['#12201c', '#1a3430', '#25504a', '#336861']
    back = mat('#2c5d57', 1); b = next(n for n in back.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); t = back.node_tree # glowing mist, darker towards the top
    co = t.nodes.new('ShaderNodeTexCoord'); se = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB'); t.links.new(co.outputs['Generated'], se.inputs[0]); t.links.new(se.outputs['Z'], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1; b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    r.color_ramp.elements[0].color = lin('#2f6660'); r.color_ramp.elements[1].color = lin('#0b1b1c'); r.color_ramp.elements[0].position = .12; r.color_ramp.elements[1].position = .75
    mesh([(-40, 24, -4), (40, 24, -4), (40, 24, 24), (-40, 24, 24)], [(0, 1, 2, 3)], back).visible_shadow = False
    def trunk(x, y, r, m):
        a, b, ln = random.random() * 9, random.uniform(-.05, .05), 16
        o = lathe([(r * (1 + .9 * math.exp(-z * 1.6)) * (1 - z * .02), z - .6) for z in [i * .25 for i in range(ln * 4)]], 64, lambda j, k: 0, [m], lambda g, z: 1 + .08 * noise.noise((math.cos(g) * 2 + a, math.sin(g) * 2, z * .35)) + .06 * math.sin(g * 9 + noise.noise((a, z * .4, 0)) * 3)); o.location = (x, y, 0); o.rotation_euler = (0, b, random.random() * 6)
        for i in range(random.randint(2, 4)):
            z = random.uniform(4, 9); k = random.choice((-1, 1)); bend = random.uniform(.3, 1); p = [(x + b * z + k * (r * .6 + q * .32), y - .1, z + q * .16 + .05 * q * q * bend) for q in range(9)]; tube(p, r * .16, m)
    far, mid, near = [mat(c, .95, .8, 7, vary=.35) for c in ('#2b5a54', '#24443d', '#3a3428')]
    for _ in range(22): trunk(random.choice((-1, 1)) * random.uniform(3, 19), random.uniform(12, 20), random.uniform(.22, .42), far)
    for x in (-10.5, -8.2, -6.6, 6.2, 8.5, 11): trunk(x + random.uniform(-.4, .4), random.uniform(4, 8), random.uniform(.35, .6), mid)
    for x, y, r in ((-6.6, -3, .75), (7.1, -3.6, .85), (-8.6, -5, .8)): trunk(x, y, r, near)
    def g(x, y): return .55 * noise.noise((x * .22, y * .22, 1)) + .12 * noise.noise((x * 1.3, y * 1.3, 4)) + .05 * noise.noise((x * 5, y * 5, 2)) + .035 * abs(x) - .45
    nx, ny = 420, 260; vs = []
    for j in range(ny):
        for i in range(nx): x = (i / nx * 2 - 1) * 22; y = -11 + j / ny * 33; vs.append((x, y, g(x, y)))
    mesh(vs, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], mat('#2f4d26', 1, 1, 9, vary=.4))
    leaf = [mat(c, .7, .2, 20) for c in ('#3f7040', '#2d5636', '#5a8545')]
    vs, fs = [], [] # grass, one mesh
    for _ in range(20000):
        x, y = random.uniform(-13, 13), random.uniform(-9.5, 6); q, w, a, z = random.uniform(.12, .42), .018, random.random() * 6, g(x, y); n = len(vs); dx, dy = math.cos(a) * w, math.sin(a) * w; bx, by = random.gauss(0, .1), random.gauss(0, .1)
        vs += [(x - dx, y - dy, z), (x + dx, y + dy, z), (x + bx * .4 + dx * .6, y + by * .4, z + q * .6), (x + bx * .4 - dx * .6, y + by * .4, z + q * .6), (x + bx, y + by, z + q)]; fs += [(n, n + 1, n + 2, n + 3), (n + 3, n + 2, n + 4)]
    mesh(vs, fs, leaf[0])
    def fern(x, y, s):
        z = g(x, y); m = random.choice(leaf); vs, fs = [], []
        for f in range(11):
            a = f / 11 * math.tau + random.random() * .3; L = s * random.uniform(.8, 1.2)
            for i in range(2, 17):
                t = i / 17; R = L * t; up = L * (1.15 * t - 1.05 * t * t); w = L * .26 * math.sin(math.pi * min(1, t * 1.02)) ** .7
                for k in (-1, 1): n = len(vs); ca, sa = math.cos(a), math.sin(a); vs += [(x + ca * R, y + sa * R, z + up), (x + ca * (R + .05 * L) - sa * k * w * .5, y + sa * (R + .05 * L) + ca * k * w * .5, z + up + .02), (x + ca * (R + .06 * L) - sa * k * w, y + sa * (R + .06 * L) + ca * k * w, z + up - .06 * L), (x + ca * (R + .045 * L), y + sa * (R + .045 * L), z + up)]; fs.append((n, n + 1, n + 2, n + 3))
        mesh(vs, fs, m)
    for x, y, q in ((-5.2, -5.5, 1.15), (-4, -3.6, .8), (5.2, -5.2, 1.2), (3.9, -3, .8), (-7.2, -6.5, 1.3), (7.4, -6.6, 1.2), (-2.6, -1, .6), (2.4, 0, .6), (-9, -2, 1), (9.4, -2, 1), (0, 1.5, .5)): fern(x, y, q)
    stem, cap, dot = mat('#efdcc0', .7, .2, 20, glow=.05), mat('#c23b22', .35, .1, 20, coat=.5), mat('#fff1d8', .8)
    def shroom(x, y, s):
        z = g(x, y) - .03; cone((x, y, z + .22 * s), .1 * s, .065 * s, .5 * s, stem, 24); o = lathe([(.001, .3), (.2, .29), (.31, .27), (.33, .3), (.3, .41), (.2, .52), (.09, .57), (.001, .58)], 40, lambda j, k: 1 if j < 2 else 0, [cap, stem]); o.scale = (s,) * 3; o.location = (x, y, z + .13 * s)
        for _ in range(9): a, q = random.random() * math.tau, random.uniform(.05, .27); ball((x + q * s * math.cos(a), y + q * s * math.sin(a), z + (.13 + .58 - 1.9 * q * q) * s), .035 * s, dot, (1, 1, .6), 12)
        l = bpy.data.lights.new('p', 'POINT'); l.energy = 16 * s; l.color = (1, .62, .22); l.shadow_soft_size = .1; o = bpy.data.objects.new('p', l); o.location = (x, y - .5 * s, z + .35 * s); bpy.context.scene.collection.objects.link(o)
    for x, y, q in ((-4.6, -4.6, 1.5), (-3.8, -5.1, .9), (4.2, -4.9, 1.1), (5, -4.4, 1.7), (-6.6, -5.6, 1), (6.5, -5.4, .9), (-1.5, -3.4, .7), (1.9, -2.6, .7), (-2.2, .8, .7), (3.4, 1.6, .8)): shroom(x, y, q)
    log = mat('#4b3a26', .95, 1, 8, vary=.4); tube([(-4.6 + i * .3, -4.2 + i * .05, g(-4.6 + i * .3, -4.2) + .22) for i in range(8)], .3, log)

jobs = {**{f'disc-{s}': disc(s) for s in STATES}, **{f'key-{s}': key(s) for s in ('plain', 'dark', 'ring', 'lit')}, 'key-wide': key('plain', True, 1.25), 'panel': panel, 'button': button, 'worm-off': worm(False), 'worm-lit': worm(True), 'title': title, 'forest': forest}
for name in sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else jobs: jobs[name](); shoot(f'{here}/out/{name}.png'); print('DONE', name, flush=True)
