"""Shared kit for the station models: mesh tools, parts library, three surface tiles, baking, and packing.
Station scripts import this inside Blender. Run it alone to write the tiles:  blender -b -P kit.py -- tiles
The axle is Z here, and becomes Y in the viewer. Every part is stored once; put() only records where a copy goes."""

import bpy, bmesh, json, math, os, random, shutil, struct, subprocess, sys
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "..", "public", "stations")
TMP = os.path.join(HERE, "build")
for d in (DATA, TMP):
    os.makedirs(d, exist_ok=True)
CWEBP = shutil.which("cwebp") or "/opt/homebrew/bin/cwebp"
assert os.path.exists(CWEBP), "cwebp is missing: brew install webp"  # now, not after the bake
hexc = lambda h: tuple(
    (lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4)(
        int(h[i : i + 2], 16) / 255
    )
    for i in (1, 3, 5)
)
(
    CREAM,
    PALE,
    STEEL,
    NEAR_BLACK,
    RUST,
    ORANGE,
    OLIVE,
    STONE,
    SOOT,
    DARK,
    BRASS,
    FROST,
    MIRROR,
    ROCK,
) = map(
    hexc,
    (
        "#bfb39b",
        "#cec5af",
        "#8e9089",
        "#4b4d4b",
        "#a2653f",
        "#bc6f30",
        "#7b7a58",
        "#8a8270",
        "#26241f",
        "#3a3b39",
        "#a8843f",
        "#c9cdbd",
        "#a9aca6",
        "#6b6153",
    ),
)
RX = lambda d: Matrix.Rotation(math.radians(d), 4, "X")
RY = lambda d: Matrix.Rotation(math.radians(d), 4, "Y")
RZ = lambda d: Matrix.Rotation(math.radians(d), 4, "Z")
T = lambda *v: Matrix.Translation(v)
S = lambda x, y=None, z=None: Matrix.Diagonal((x, x if y is None else y, x if z is None else z, 1))


def vary(c, a=0.1, r=random):
    k = 1 + r.uniform(-a, a)
    return tuple(x * k for x in c)


def aim(p, q):
    """Matrix whose Z runs from p to q, for struts and pipes of unit length."""
    p, q = Vector(p), Vector(q)
    d = q - p
    return (
        Matrix.Translation(p) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4() @ S(1, 1, d.length)
    )


class Part:
    """A mesh stored once. Each face has a flat colour; painted faces also carry their own place in the texture."""

    def __init__(s, name, mat="hull", texel=1.0):
        s.name, s.mat, s.texel = name, mat, texel
        s.v = []
        s.f = []
        s.c = []
        s.uv = []
        s.n = None
        s.plain = False  # shared by many places, so it is baked by itself and not in the corner where its first copy happens to stand. "scaled" keeps that copy's scale, for a part whose own shape is a unit tall

    def face(s, pts, c, m=None, uv=None):
        i = len(s.v)
        s.v += [tuple(m @ Vector(p)) if m else tuple(p) for p in pts]
        s.f.append(list(range(i, i + len(pts))))
        s.c.append(c)
        s.uv.append(uv)
        return len(s.f) - 1

    def solid(s, first):
        """Turns a shell the right way out: a negative volume, measured from its own middle, means it is inside out."""
        vol = 0
        ids = {i for f in s.f[first:] for i in f}
        o = sum((Vector(s.v[i]) for i in ids), Vector()) / len(ids)
        for f in s.f[first:]:
            p = [Vector(s.v[i]) - o for i in f]
            vol += sum(p[0].dot(p[i].cross(p[i + 1])) for i in range(1, len(p) - 1))
        if vol < 0:
            s.f[first:] = [f[::-1] for f in s.f[first:]]

    def loft(s, rings, c, m=None, caps=(True, True), closed=True):
        """Skin through rings of equal length. c is a colour, or a function of (ring, side)."""
        n, first = len(rings[0]), len(s.f)
        col = c if callable(c) else lambda i, j: c
        for i, (a, b) in enumerate(zip(rings, rings[1:])):
            for j in range(n if closed else n - 1):
                k = (j + 1) % n
                s.face([a[j], a[k], b[k], b[j]], col(i, j), m)
        if caps[0]:
            s.face(rings[0][::-1], col(0, 0), m)
        if caps[1]:
            s.face(rings[-1], col(len(rings) - 1, 0), m)
        s.solid(first)

    def box(s, ctr, size, c, m=None, taper=1.0, bottom=True):
        x, y, z = ctr
        a, b, h = [v / 2 for v in size]
        q = lambda a, b, z: [
            (x - a, y - b, z),
            (x + a, y - b, z),
            (x + a, y + b, z),
            (x - a, y + b, z),
        ]
        first = len(s.f)
        s.loft([q(a, b, z - h), q(a * taper, b * taper, z + h)], c, m)
        if not bottom:
            k = first + 4
            s.f.pop(k)
            s.c.pop(k)
            s.uv.pop(k)

    def cyl(s, r0, r1, z0, z1, n, c, m=None, caps=(True, True), rot=0.0):
        ring = lambda r, z: [
            (r * math.cos(rot + math.tau * i / n), r * math.sin(rot + math.tau * i / n), z)
            for i in range(n)
        ]
        s.loft([ring(r0, z0), ring(r1, z1)], c, m, caps)

    def lathe(s, prof, n, a0=0.0, a1=360.0, m=None, down=False):
        """Skin turned round Z. prof is (r, z, colour of the band that ends here), walked up the outside, or down it."""
        P = lambda r, z, a: (r * math.cos(a), r * math.sin(a), z)
        for (r, z, _), (r2, z2, c) in zip(prof, prof[1:]):
            for i in range(n):
                a, b = [math.radians(a0 + (a1 - a0) * (i + k) / n) for k in (0, 1)]
                q = [P(r, z, a), P(r, z, b), P(r2, z2, b), P(r2, z2, a)]
                q = q[1:] if r == 0 else q[:3] if r2 == 0 else q
                s.face(q[::-1] if down else q, c, m)

    def tris(s):
        return sum(len(f) - 2 for f in s.f)


# ---------------------------------------------------------------- parts library (each draws into a Part the station names)
def rim_section(p, prof, deg, chords, col):
    """A slice of a wheel. X points out along the radius, so down is +X. prof is a closed loop of (radius, z)."""
    ring = lambda t: [(r * math.cos(t), r * math.sin(t), z) for r, z in prof]
    p.loft(
        [ring(math.radians(deg) * (i / chords - 0.5)) for i in range(chords + 1)],
        lambda i, j: col[j % len(col)],
        caps=(False, False),
    )


def chamfer_ring(w, h, c, x=0.0):
    return [
        (x, a * (w / 2 - (c if k else 0)), b * (h / 2 - (0 if k else c)))
        for a, b, ks in ((-1, -1, (0, 1)), (1, -1, (1, 0)), (1, 1, (0, 1)), (-1, 1, (1, 0)))
        for k in ks
    ]


def beam(p, x0, x1, w, h, c, col, m=None, w1=None, h1=None, caps=True):
    """A box along X with cut corners."""
    p.loft([chamfer_ring(w, h, c, x0), chamfer_ring(w1 or w, h1 or h, c, x1)], col, m, (caps, caps))


def girder_bay(p, w=1.0, t=0.09, c=STEEL, chord=None):
    """One bay of truss, a unit long on Z: four posts, a frame, and one diagonal on each side."""
    h = w / 2
    for a in range(4):
        m = RZ(90 * a)
        p.box((h, h, 0.5), (t, t, 1), chord or c, m)
        p.box((h, 0, t / 2), (t * 0.8, w - t, t * 0.8), c, m)
        p.cyl(t * 0.33, t * 0.33, 0, 1, 4, c, m @ aim((h, -h, 0), (h, h, 1)), caps=(False, False))


def band(p, r, w, h, n, c, a0=0.0, a1=360.0, free=False):
    """A flat hoop round a hull, standing h proud. Its inner side is left open unless free, which is for a hoop with no hull inside it."""
    prof = [(r, -w / 2, c), (r + h, -w / 2, c), (r + h, w / 2, c), (r, w / 2, c)]
    p.lathe(prof + prof[:1] * free, n, a0, a1)


def round_dock(p, r, h, n=20, ring=BRASS, col=STEEL):
    """A still collar on the axle, with a dark throat that a ship noses into."""
    p.lathe(
        [
            (r, 0, col),
            (r, h * 0.55, col),
            (r * 0.86, h * 0.72, col),
            (r * 0.86, h * 0.9, col),
            (r * 0.80, h, ring),
            (r * 0.58, h, ring),
            (r * 0.52, h * 0.82, SOOT),
            (0, h * 0.82, SOOT),
        ],
        n,
    )


def radiator(p, l, w, c=PALE):
    """Flat panels on a spine along X."""
    p.cyl(0.035, 0.035, 0, l, 6, STEEL, RY(90))
    n = 4
    for i in range(n):
        for s in (-1, 1):
            p.box(
                (l * (i + 0.58) / n, s * (w / 4 + 0.03), 0),
                (l / n * 0.9, w / 2 - 0.05, 0.018),
                vary(c, 0.06),
            )


def beacon_mast(p, h):
    p.cyl(0.05, 0.028, 0, h, 6, STEEL, caps=(False, False))
    p.box((0, 0, 0.04), (0.16, 0.16, 0.08), NEAR_BLACK)


def tug(p, c=OLIVE):
    """A working tug a unit long, nose at -Z: cabin, open frame, two strapped tanks, and one square engine. Nothing like the player's ship."""
    p.loft(
        [chamfer(0.16, 0.16, -0.5), chamfer(0.30, 0.30, -0.40), chamfer(0.30, 0.30, -0.14)],
        lambda i, j: vary(c, 0.12),
    )
    p.box((0, 0, 0.08), (0.12, 0.12, 0.46), NEAR_BLACK)
    for s in (-1, 1):
        p.cyl(0.095, 0.095, -0.12, 0.26, 8, STONE, T(s * 0.16, 0, 0))
        p.box((0, s * 0.13, 0.05), (0.2, 0.08, 0.28), RUST)
    p.box((0, 0, 0.34), (0.36, 0.30, 0.12), STEEL)
    p.cyl(0.07, 0.12, 0.40, 0.5, 8, SOOT)


def barge(p):
    """A freight barge a unit long, nose at -Z: four boxes on a spine."""
    p.box((0, 0, 0), (0.08, 0.08, 0.96), NEAR_BLACK)
    p.loft(
        [chamfer(0.12, 0.12, -0.5), chamfer(0.24, 0.24, -0.38), chamfer(0.24, 0.24, -0.30)], STEEL
    )
    for i, c in enumerate((RUST, OLIVE, STONE)):
        for s in (-1, 1):
            p.box((s * 0.10, 0, -0.16 + 0.2 * i), (0.17, 0.26, 0.18), vary(c))
    p.box((0, 0, 0.44), (0.26, 0.26, 0.10), STEEL)


def chamfer(w, h, z, c=0.28):
    k = c * min(w, h)
    a, b = w / 2, h / 2
    return [
        (-a + k, -b, z),
        (a - k, -b, z),
        (a, -b + k, z),
        (a, b - k, z),
        (a - k, b, z),
        (-a + k, b, z),
        (-a, b - k, z),
        (-a, -b + k, z),
    ]


def lander(p, c=CREAM, c2=RUST):
    """A battered box on four legs, two units across and standing on z = 0."""
    p.loft(
        [
            chamfer(1.5, 1.25, 0.52),
            chamfer(1.8, 1.5, 0.75),
            chamfer(1.8, 1.5, 1.2),
            chamfer(1.3, 1.1, 1.55),
        ],
        lambda i, j: vary(c2 if (i == 1 and j % 4 == 1) else c, 0.12),
    )
    p.box((0.35, 0, 1.68), (0.55, 0.7, 0.28), vary(c), taper=0.8)
    p.box((-0.45, 0.1, 1.62), (0.4, 0.5, 0.16), STEEL)
    p.box((0.93, 0, 0.97), (0.08, 0.42, 0.44), STEEL)
    p.cyl(0.24, 0.38, 0.22, 0.55, 7, SOOT, caps=(True, False))
    p.box((-0.2, 0.79, 0.95), (0.6, 0.07, 0.34), OLIVE)
    p.box((0.1, -0.79, 1.0), (0.42, 0.07, 0.3), PALE)
    for a in range(4):
        m = RZ(90 * a + 45)
        foot = (1.32, 0, 0.05)
        for q in ((0.72, -0.22, 0.8), (0.72, 0.22, 0.8)):
            p.cyl(0.035, 0.035, 0, 1, 3, STEEL, m @ aim(q, foot), caps=(False, False))
        p.cyl(0.055, 0.055, 0, 1, 4, STEEL, m @ aim((0.78, 0, 1.05), foot), caps=(False, False))
        p.cyl(0.17, 0.13, 0, 0.06, 6, NEAR_BLACK, m @ T(*foot[:2], 0), caps=(False, True))


def dome(p, r, n=16, c=STONE, trim=STEEL):
    p.lathe(
        [(r * 1.06, 0, trim), (r * 1.06, r * 0.12, trim), (r, r * 0.14, trim)]
        + [(r * math.cos(a), r * (0.14 + 0.8 * math.sin(a)), c) for a in (0.35, 0.72, 1.12)]
        + [(r * 0.16, r * 0.97, trim), (0, r * 0.97, trim)],
        n,
    )


def dish(p, r, c=PALE):
    """A shallow bowl facing +Z on its own back frame."""
    prof = [(0, 0), (r * 0.45, r * 0.07), (r * 0.8, r * 0.22), (r, r * 0.36)]
    q = [(a, b, c) for a, b in prof]
    p.lathe([(a, b + 0.001, c) for a, b in prof], 14, down=True)
    p.lathe([(a, b - 0.03, STEEL) for a, b in prof], 14)
    for i in range(3):
        p.cyl(
            0.02,
            0.02,
            0,
            1,
            3,
            STEEL,
            aim(
                (r * 0.8 * math.cos(i * 2.094), r * 0.8 * math.sin(i * 2.094), r * 0.22),
                (0, 0, r * 0.85),
            ),
            caps=(False, False),
        )
    p.box((0, 0, r * 0.86), (0.12, 0.12, 0.14), NEAR_BLACK)
    p.cyl(0.16, 0.1, -0.3, 0, 8, STEEL)


def cabin(p, l, w, h, c, r=random, hatch=True):
    """An airtight module along X with cut edges, end frames, and a floor at z = 0."""
    q = lambda x, k: [
        (x, y, z + h / 2)
        for y, z in (
            (a * (w / 2 - i), b * (h / 2 - j))
            for a, b, i, j in [
                (-1, -1, 0, k),
                (-1, -1, k, 0),
                (1, -1, k, 0),
                (1, -1, 0, k),
                (1, 1, 0, k),
                (1, 1, k, 0),
                (-1, 1, k, 0),
                (-1, 1, 0, k),
            ]
        )
    ]
    k = 0.16 * h
    col = [vary(c, 0.1, r) for _ in range(8)]
    p.loft([q(-l / 2, k), q(l / 2, k)], lambda i, j: col[j])
    for x in (-l / 2, l / 2):
        p.box((x, 0, h / 2), (0.09, w * 0.9, h * 0.9), NEAR_BLACK)
    for x in (-l / 6, l / 6):  # ring frames, proud of the skin
        p.loft(
            [
                [(x + e, y * 1.03, (z - h / 2) * 1.03 + h / 2) for _, y, z in q(0, k)]
                for e in (-0.045, 0.045)
            ],
            STEEL,
        )
    if hatch:
        p.box((l / 2 + 0.05, 0, h * 0.46), (0.06, w * 0.34, h * 0.62), STEEL)
        p.box(
            (-l * 0.33, w / 2, h * 0.33), (l * 0.16, 0.07, h * 0.32), vary(STONE, 0.1, r)
        )  # below the window strips


def egg(length, width, cut_r, craters, rng, seed=1.0):
    """Radius of a smooth rock at height z and angle a, before the cut. Returns (function, z of the cut)."""
    from mathutils import noise

    half = width / 2
    k = math.sqrt(1 - (cut_r / half) ** 2)
    back = length / (1 + 0.72 * k)
    front = length - back
    semi = front / k
    pts = []
    for _ in range(craters):
        a = rng.uniform(0, math.tau)
        z = rng.uniform(-back * 0.93, front * 0.42)
        pts.append((a, z, rng.choice((1.6, 2.0, 2.4, 3.0)) * width / 13))

    def rad(z, a):
        h = back if z < 0 else semi
        r = half * math.sqrt(max(0, 1 - (z / h) ** 2))
        p = Vector((r * math.cos(a), r * math.sin(a), z))
        d = 0.34 * noise.noise(p * 0.28 + Vector((seed, 0, 0))) + 0.05 * noise.noise(p * 0.7)
        for ca, cz, cr in pts:
            hz = back if cz < 0 else semi
            q = half * math.sqrt(max(0, 1 - (cz / hz) ** 2))
            u = (p - Vector((q * math.cos(ca), q * math.sin(ca), cz))).length / cr
            d += cr * (
                0.06 * math.exp(-(((u - 1.05) / 0.30) ** 2))
                - (0.10 * (1 + math.cos(math.pi * u)) if u < 1 else 0)
            )
        return max(0, r + d * width / 13)

    def on(a, z):
        h = back if z < 0 else semi
        q = half * math.sqrt(max(0, 1 - (z / h) ** 2))
        return (q * math.cos(a), q * math.sin(a), z)

    small = [
        (
            on(rng.uniform(0, math.tau), rng.uniform(-back * 0.9, front * 0.5)),
            rng.uniform(0.35, 0.95) * width / 13,
        )
        for _ in range(craters * 3)
    ]
    rad.pits = [
        (on(a, z), cr) for a, z, cr in pts
    ] + small  # the small ones are only painted, for Station.pits
    return rad, -back, front


def stand(a, r, z):
    """Where something stands on the floor of a spinning drum or wheel: its Z points at the axle, its X along the axle."""
    return RZ(a) @ T(r, 0, z) @ RY(-90)


def arc_strip(p, r, z0, z1, a, chords, c=(1, 1, 1), inward=False, painted=None):
    """A curved panel round Z, a degrees wide and centred on X. painted=(u0, u1) shows that much of the station's picture, u along the axle."""
    P = lambda i, z: (
        r * math.cos(math.radians(a * (i / chords - 0.5))),
        r * math.sin(math.radians(a * (i / chords - 0.5))),
        z,
    )
    for i in range(chords):
        q = [P(i, z0), P(i + 1, z0), P(i + 1, z1), P(i, z1)]
        u = (
            [
                (painted[0], i / chords),
                (painted[0], (i + 1) / chords),
                (painted[1], (i + 1) / chords),
                (painted[1], i / chords),
            ]
            if painted
            else None
        )
        p.face(q[::-1] if inward else q, c, uv=u and (u[::-1] if inward else u))


def tree(p, h=1.0, n=5):
    """A round-topped tree, its foot at z = 0."""
    p.lathe(
        [
            (0.05 * h, 0, SOOT),
            (0.05 * h, 0.25 * h, SOOT),
            (0.30 * h, 0.30 * h, (0.030, 0.050, 0.018)),
            (0.33 * h, 0.55 * h, (0.045, 0.075, 0.025)),
            (0, h, (0.075, 0.115, 0.036)),
        ],
        n,
    )


def round_floor(y, r):
    """Where something stands y along the curved floor of a drum, level with the floor there. The axle is r above the origin, and parallel to X."""
    return T(0, 0, r) @ RX(math.degrees(y / r)) @ T(0, 0, -r)


def villa(p, r, c=hexc("#c8bfa8"), roof=hexc("#6d5a48")):
    """A country house 1.3 wide on Y and facing +X: a main block, two wings, hipped roofs, and a portico. Each block has its own level platform on a floor that curves round an axle r above."""
    for y, l, w, h in ((0, 0.52, 0.36, 0.22), (0.44, 0.40, 0.24, 0.15), (-0.44, 0.40, 0.24, 0.15)):
        m = round_floor(y, r)
        # the wings' platforms are shallower, because shared planes would bake dark blocks into the joints
        p.box((0, 0, 0.02), (0.82 if y else 0.86, l + 0.12, 0.10), STONE, m)
        p.box((0, 0, 0.07 + h / 2), (w, l, h), c, m)
        z = 0.07 + h
        a, b = w / 2 + 0.02, l / 2 + 0.02
        q = [(-a, -b, z), (a, -b, z), (a, b, z), (-a, b, z)]
        e = [(0, a - b, z + 0.10), (0, b - a, z + 0.10)]
        for f in (
            [q[0], q[1], e[0]],
            [q[1], q[2], e[1], e[0]],
            [q[2], q[3], e[1]],
            [q[3], q[0], e[0], e[1]],
        ):
            p.face(f, roof, m)
    p.box((0.23, 0, 0.27), (0.12, 0.24, 0.035), c)
    for y in (-0.10, -0.035, 0.035, 0.10):
        p.box((0.27, y, 0.16), (0.022, 0.022, 0.20), PALE)


def rock_skin(p, rad, back, front, inner, tris, c=ROCK):
    """A closed rock cut flat at z = front, thinned out so that its triangles sit where the shape bends."""
    b = bmesh.new()
    N, K = 144, 64
    rows = []
    for i in range(1, K + 1):
        z = (
            back * math.cos(math.pi / 2 * i / (K * 0.62))
            if i < K * 0.62
            else front * math.sin(math.pi / 2 * (i - K * 0.62) / (K * 0.38))
        )
        rows.append(
            [
                b.verts.new((rad(z, a) * math.cos(a), rad(z, a) * math.sin(a), z))
                for a in (math.tau * j / N for j in range(N))
            ]
        )
    rows.append(
        [
            b.verts.new(
                (inner * math.cos(math.tau * j / N), inner * math.sin(math.tau * j / N), front)
            )
            for j in range(N)
        ]
    )
    tip = b.verts.new((0, 0, back))
    for j in range(N):
        k = (j + 1) % N
        b.faces.new((tip, rows[0][k], rows[0][j]))
        for u, v in zip(rows, rows[1:]):
            b.faces.new((u[j], u[k], v[k], v[j]))
    me = bpy.data.meshes.new("rock")
    b.to_mesh(me)
    b.free()
    o = bpy.data.objects.new("rock", me)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    m = o.modifiers.new("d", "DECIMATE")
    m.ratio = tris / sum(len(f.vertices) - 2 for f in me.polygons)
    bpy.ops.object.modifier_apply(modifier="d")

    def pt(z, a):
        r = rad(z, a)
        return Vector((r * math.cos(a), r * math.sin(a), z))

    def normal(v):  # the true slope of the smooth rock, so a few triangles shade like many
        a = math.atan2(v.y, v.x)
        e = 0.28
        z = min(front - e, max(back * 0.985, v.z))
        n = (pt(z, a + e / 4) - pt(z, a - e / 4)).cross(
            pt(z + e, a) - pt(max(back * 0.999, z - e), a)
        )
        return n.normalized() if n.length > 1e-9 else Vector((0, 0, -1))

    p.n = []
    for f in o.data.polygons:
        co = [o.data.vertices[i].co for i in f.vertices]
        p.face(co, vary(c, 0.05))
        flat = f.normal.z > 0.97 and all(v.z > front - 0.02 for v in co)
        p.n += [Vector((0, 0, 1)) if flat else normal(v) for v in co]
    bpy.data.objects.remove(o)


def ground(p, height, r0, r1, sectors=48, rings=11, c=ROCK, radii=None):
    """Open country round a moon base out to its horizon. height(x, y) gives the hills. radii sets the rings by hand, for a crater."""
    radii = radii or [r0 * (r1 / r0) ** (i / rings) for i in range(rings + 1)]
    rings = len(radii) - 1
    P = lambda i, j: (
        lambda r, a: (r * math.cos(a), r * math.sin(a), height(r * math.cos(a), r * math.sin(a)))
    )(radii[i], math.tau * (j + 0.5 * (i % 2)) / sectors)
    for j in range(sectors):
        p.face([(0, 0, height(0, 0)), P(0, j), P(0, j + 1)], c)
        for i in range(rings):
            a, b, d, e = P(i, j), P(i, j + 1), P(i + 1, j), P(i + 1, j + 1)
            for f in ([a, d, e], [a, e, b]) if i % 2 else ([a, d, b], [b, d, e]):
                p.face(f, c)


def boulder(p, r, c=ROCK):
    """A lump about a unit across, half sunk in the ground."""
    ring = lambda k, z: [
        (
            k * r.uniform(0.8, 1.15) * math.cos(math.tau * i / 7),
            k * r.uniform(0.8, 1.15) * math.sin(math.tau * i / 7),
            z + r.uniform(-0.05, 0.05),
        )
        for i in range(7)
    ]
    p.loft([ring(0.52, -0.2), ring(0.50, 0.12), ring(0.27, 0.34)], c, caps=(False, True))


def catwalk(p, l=3.0, w=0.55):
    """A walkway along X with a rail on its outer side."""
    p.box((0, 0, 0), (l, w, 0.05), STEEL)
    for z in (0.24, 0.44):
        p.box((0, -w / 2, z), (l, 0.03, 0.03), OLIVE)
    for i in range(5):
        p.box((l * (i / 4 - 0.5) * 0.99, -w / 2, 0.24), (0.035, 0.035, 0.44), STEEL, bottom=False)


def capsule(p, r, l, n=12, c=STONE):
    """A round-ended tank lying along X."""
    p.lathe(
        [
            (0, -l / 2, c),
            (r * 0.7, -l / 2 + r * 0.25, c),
            (r, -l / 2 + r * 0.75, c),
            (r, -l * 0.12, c),
            (r * 1.05, -l * 0.12, STEEL),
            (r * 1.05, l * 0.12, STEEL),
            (r, l * 0.12, c),
            (r, l / 2 - r * 0.75, c),
            (r * 0.7, l / 2 - r * 0.25, c),
            (0, l / 2, c),
        ],
        n,
        m=RY(90),
    )


def sign_frame(p, w, h):
    """The dark box behind a glowing panel, hung from an arm above it. The panel sits in front of it, at y = -0.13."""
    p.box((0, 0, 0), (w + 0.22, 0.22, h + 0.22), NEAR_BLACK)
    p.box((0, 0.02, h / 2 + 0.30), (w * 0.8, 0.16, 0.14), STEEL)
    for x in (-w * 0.32, w * 0.32):
        p.box((x, 0.02, h / 2 + 0.18), (0.09, 0.09, 0.2), STEEL)
    for x in (-w / 4, w / 4):
        p.box((x, 0.15, 0), (0.12, 0.10, h * 0.8), STEEL)


def panel(p):
    """A flat picture one unit square facing -Y, for signs."""
    p.face(
        [(-0.5, 0, -0.5), (0.5, 0, -0.5), (0.5, 0, 0.5), (-0.5, 0, 0.5)],
        (1, 1, 1),
        uv=[(0, 0), (1, 0), (1, 1), (0, 1)],
    )


# ---------------------------------------------------------------- wheels and struts, for the stations after the pilots
MID = (0.27, 0.27, 0.27)
OCHRE, GLOW_GREEN, GRAY = hexc("#b08a4a"), hexc("#7f9355"), hexc("#77756c")
HAZARD, HAZARD_DARK = hexc("#c79a32"), hexc("#1f1f1b")


def to(c, base=MID, k=1.0):
    """The tint that turns a part painted in base into the colour c."""
    return tuple(min(1.99, k * v / b) for v, b in zip(c, base))


def rod(st, a, b, r, c=STEEL, group="still", small=False):
    """A round strut or cable from a to b. All of a station's rods are copies of one, so they cost almost no download."""
    if "rod" not in st.parts:
        p = st.part("rod", "steel", texel=0.3)
        p.cyl(1, 1, 0, 1, 5, MID, caps=(False, False))
        p.plain = True
    st.put("rod", aim(a, b) @ S(r, r, 1), group, to(c), small)


def block(st, m, size, c=STEEL, group="still", small=False, mat="hull"):
    """A plain box, size along each axis of m. All of a station's blocks are copies of one."""
    n = "block" if mat == "hull" else "block " + mat
    if n not in st.parts:
        p = st.part(n, mat, texel=0.5)
        p.box((0, 0, 0), (1, 1, 1), MID)
        p.plain = True
    st.put(n, m @ S(*size), group, to(c), small)


def truss(st, a, b, w, n, c=(1, 1, 1), group="still", small=False, t=None):
    """A square girder of n bays from a to b. All of a station's girders are copies of one bay, so only the first call can set its thickness, t."""
    if "bay" not in st.parts:
        p = st.part("bay", "steel", texel=0.8)
        p.thick = t or 0.09
        p.plain = "scaled"
        girder_bay(p, 1.0, p.thick, STEEL)
    assert t in (None, getattr(st.parts["bay"], "thick", None)), (
        f"a girder asks for a thickness of {t}, but the first one has set another"
    )
    m = aim(a, b)
    for i in range(n):
        st.put("bay", m @ S(w, w, 1 / n) @ T(0, 0, i), group, c, small)


def rim(
    st,
    name,
    group,
    floor,
    height,
    depth,
    n=36,
    chords=2,
    paint=(CREAM, PALE, STEEL, NEAR_BLACK),
    window=(0.30, 0.64),
    tint=lambda i: (1, 1, 1),
    have=lambda i: True,
    lit=lambda i: True,
    flange=True,
    keels=2,
    keel_depth=None,
    roof=None,
    roof_mat="frost",
    roof_tint=lambda i: (0.62, 0.60, 0.50),
    decks=0.62,
    mat="hull",
    texel=1.5,
):
    """A wheel's rim in n sections: a solid, ribbed floor on the outside, a sunken window band in each flat side, and a roof that faces the hub.
    window gives the band's lower and upper edge as shares of the height, or None. have and lit say which sections exist, and which show light."""
    deg = 360 / n
    d = depth / 2
    ro, ri = floor + 0.05 * height, floor - height
    k = 0.28 * min(height, d)
    h = [(ro - k, d)]
    body, trim, steel, dark = paint
    cols = [body]
    if window:
        b0, b1 = floor - window[0] * height, floor - window[1] * height
        rec, e = 0.13 * d, 0.03 * height
        h += [(b0 + e, d), (b0, d - rec), (b1, d - rec), (b1 - e, d)]
        cols += [trim, steel, dark, steel]
    h += [(ri + k, d), (ri, d - k)]
    cols += [trim, body]
    prof = [(ro, -(d - k)), (ro, d - k)] + h + [(r, -z) for r, z in h[::-1]]
    col = [body] + cols + [body] + cols[1:][::-1] + [body]
    rim_section(st.part(name, mat, texel=texel), prof, deg, chords, col)
    if flange:
        g = [(ro + 0.03 * height, z) for z in (-(d - k), d - k)]
        side = [(ro - k, d * 1.03), (ri + k, d * 1.03), (ri - 0.03 * height, d - k)]
        rim_section(
            st.part(name + " frame", mat, texel=0.6),
            g + side + [(r, -z) for r, z in side[::-1]],
            deg * 0.07,
            1,
            [trim],
        )
    if keels:
        p = st.part(name + " keel", mat, texel=0.4)
        p.box(
            (ro + 0.02 * height, 0, 0),
            (0.09 * height, 0.09 * height, 2 * (d - k)),
            steel,
            bottom=False,
        )
    if roof:
        w = 2 * math.pi * ri / n * 0.86
        p = st.part(name + " roof", roof_mat, texel=0.6)
        # with two chords the rim bends under the middle of the pane, and rises past a flat pane's ends
        rise = w / 2 * math.tan(math.pi / (2 * n)) if chords == 2 else 0
        p.box(
            (ri - 0.01 * height - rise / 2, 0, 0),
            (0.07 * height + rise, w, roof * 2 * (d - k)),
            (0.8, 0.8, 0.8),
        )
    for i in range(n):
        if not have(i):
            continue
        m = RZ(deg * i)
        st.put(name, m, group, tint(i))
        if flange:
            st.put(name + " frame", m @ RZ(deg / 2), group, tint(i))
        for j in range(keels):
            st.put(name + " keel", m @ RZ(deg * ((j + 0.5) / keels - 0.5)), group, small=True)
        if roof and roof_tint(i):
            st.put(name + " roof", m, group, roof_tint(i))
        if window and lit(i):
            r = (b0 + b1) / 2
            for j in range(chords):
                a = m @ RZ(deg * ((j + 0.5) / chords - 0.5))
                for s in (1, -1):
                    st.strip(
                        a
                        @ T(r * math.cos(math.radians(deg / chords / 2)), 0, s * (d - rec * 0.82))
                        @ RY(-90 * s)
                        @ RX(90 - 90 * s),
                        2 * r * math.sin(math.radians(deg / chords / 2)) * 0.98,
                        (b0 - b1) * decks,
                        group,
                    )
    return dict(ro=ro, ri=ri, d=d)


def spoke(
    p, r0, r1, w, h, foot=1.7, c=CREAM, trim=STEEL, rings=4, lane=None, dark=NEAR_BLACK, flare=0.12
):
    """A lift shaft along X with cut corners, wide feet at both ends, and ring frames. lane paints two of its corners."""
    l = r1 - r0
    a, b = r0 + l * flare, r1 - l * flare
    k = 0.2 * min(w, h)
    beam(p, r0, a, w * foot, h * foot, k, trim, w1=w, h1=h, caps=False)
    beam(p, a, b, w, h, k, (lambda i, j: lane if lane and j in (1, 5) else c), caps=False)
    beam(p, b, r1, w, h, k, trim, w1=w * foot, h1=h * foot, caps=False)
    for i in range(rings):
        x = a + (b - a) * (i + 0.5) / rings
        beam(p, x - 0.05 * w, x + 0.05 * w, w * 1.1, h * 1.1, k, trim)
    for s in (-1, 1):
        p.box(((a + b) / 2, 0, s * h * 0.51), (b - a, w * 0.16, h * 0.06), dark)


def spoke_windows(st, m, r0, r1, w, h, n, group, share=0.55, tall=0.10):
    """Short rows of windows across a spoke, one row to a deck, on its two broad sides."""
    for i in range(n):
        x = r0 + (r1 - r0) * (i + 0.5) / n
        for s in (1, -1):
            st.strip(
                m @ T(x, s * (w / 2 + 0.004), 0) @ RZ(90 * s) @ RX(-90 * s), h * share, tall, group
            )


def hub(
    st,
    name,
    group,
    r,
    d,
    n=6,
    paint=(CREAM, PALE, STEEL, NEAR_BLACK),
    window=True,
    mat="hull",
    sides=6,
    bore=0.45,
):
    """A round, stepped hub, stored as one of n wedges. r is its radius, and d half its depth."""
    body, trim, steel, dark = paint
    p = st.part(name, mat, texel=1.3)
    half = [
        (r * bore, d, steel),
        (r * (bore + 0.12), d, steel),
        (r * (bore + 0.14), d * 0.92, steel),
        (r * (bore + 0.30), d * 0.88, body),
        (r * (bore + 0.32), d * 0.74, steel),
        (r * 0.92, d * 0.70, trim),
        (r, d * 0.50, body),
        (r * 1.02, d * 0.24, body),
        (r * 0.975, d * 0.22, dark),
    ]
    back = [(q, -z, c) for (q, z, _), c in zip(half[::-1], [dark] + [c for *_, c in half[:0:-1]])]
    p.lathe(half + back, sides, -180 / n, 180 / n, down=True)
    for s in (-1, 1):
        p.box((r * (bore + 0.42), 0, s * d * 0.74), (r * 0.12, r * 0.18, d * 0.12), steel)
    for i in range(n):
        st.put(name, RZ(360 / n * i), group)
        if window:
            for j in range(3):
                for s in (1, -1):
                    st.strip(
                        RZ(360 / n * (i + (j - 1) / 3))
                        @ T(r * (bore + 0.22) * math.cos(math.pi / n / sides), 0, s * d * 0.905)
                        @ RY(-90 * s)
                        @ RX(90 - 90 * s),
                        r * (bore + 0.22) * math.tau / n / 3 * 0.75,
                        r * 0.055,
                        group,
                    )


def turret(p, c=OLIVE):
    """A small gun mount a unit across, standing on z = 0 and pointing along X."""
    p.cyl(0.42, 0.36, 0, 0.22, 8, NEAR_BLACK, caps=(False, True))
    p.loft([chamfer(0.62, 0.56, 0.22), chamfer(0.5, 0.42, 0.62)], lambda i, j: vary(c, 0.12))
    for y in (-0.11, 0.11):
        p.cyl(0.05, 0.04, 0, 0.72, 6, SOOT, T(0.2, y, 0.42) @ RY(80))
    p.box((-0.3, 0, 0.4), (0.2, 0.3, 0.26), STEEL)


def boat(p, c=OCHRE, c2=STEEL):
    """A small, boxy boat a unit long, nose at -Z: a cabin, a hold, and a square engine."""
    p.loft(
        [chamfer(0.20, 0.18, -0.5), chamfer(0.40, 0.34, -0.36), chamfer(0.40, 0.34, -0.12)],
        lambda i, j: vary(c, 0.12),
    )
    p.box((0, 0, 0.10), (0.46, 0.38, 0.38), vary(c2, 0.1))
    p.box((0, 0.21, 0.10), (0.30, 0.06, 0.28), RUST)
    p.box((0, 0, 0.33), (0.30, 0.26, 0.08), NEAR_BLACK)
    p.cyl(0.08, 0.13, 0.37, 0.5, 7, SOOT)


def shuttle(st, at, ship, size, collar=0.02, small=False):
    """Puts a ship nose in at a port: at has the port's face at its origin, and Z pointing out."""
    st.put(ship, at @ T(0, 0, size / 2 + collar) @ S(size), small=small)


def arc_tube(p, pts, r, n, c, m=None, caps=(False, False)):
    """A round pipe through a list of points, for curved arms, hoses, and ribbons of cable."""
    pts = [Vector(q) for q in pts]
    rings, side = [], None
    for i, q in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        if side is None:
            side = d.orthogonal().normalized()
        side = (side - d * side.dot(d)).normalized()
        up = d.cross(side)
        k = r(i / (len(pts) - 1)) if callable(r) else r
        rings.append(
            [
                tuple(q + (side * math.cos(math.tau * j / n) + up * math.sin(math.tau * j / n)) * k)
                for j in range(n)
            ]
        )
    p.loft(rings, c, m, caps)


def ragged(p, m, w, l, c, r, teeth=7, thick=0.0):
    """A torn plate in the XY plane of m: w wide on X, running along Y to a ragged edge about l away. Its material must be double."""
    x = [w * (i / teeth - 0.5) for i in range(teeth + 1)]
    y = [l * r.uniform(0.35, 1.25) for _ in x]
    bend = [r.uniform(-0.10, 0.10) * l for _ in x]
    for i in range(teeth):
        p.face(
            [
                (x[i], 0, 0),
                (x[i + 1], 0, 0),
                (x[i + 1], y[i + 1], bend[i + 1]),
                (x[i], y[i], bend[i]),
            ],
            vary(c, 0.15, r),
            m,
        )
        if thick:
            p.face(
                [
                    (x[i], 0, thick),
                    (x[i + 1], 0, thick),
                    (x[i + 1], y[i + 1] * 0.9, bend[i + 1] + thick),
                    (x[i], y[i] * 0.9, bend[i] + thick),
                ],
                c,
                m,
            )


STARS = dict(
    G=dict(disc="#fff1d8", light="#ffe9c4", power=1.0),
    F=dict(disc="#f8f7ff", light="#f2f3ff", power=1.15),
    A=dict(disc="#cad7ff", light="#a9c4ff", power=1.2, size=0.9),
    K=dict(disc="#ffd9a0", light="#ffbe72", power=0.9),
    M=dict(disc="#ffa050", light="#ff9650", power=0.8, spots=1),
    late=dict(disc="#ff8438", light="#ff7e3a", power=0.55, spots=1),  # M6.5 and later
    white=dict(disc="#f4f7ff", light="#e4ebff", power=1.0, size=0.12),
    cool=dict(disc="#fff6e6", light="#fff0d9", power=1.0, size=0.12),
    brown=dict(disc="#7a3040", light="#8a3a4c", power=0.2, size=2.2, bands=1),
)
# Lamp colour, the share of windows that are dark, and four paints: body, trim, structure, recess
SOL = dict(lamp="#ffe2b0", dark=0.12)
CENTAURI = dict(lamp="#c9d68a", dark=0.12)
SIRIUS = dict(lamp="#f2b34a", dark=0.12)
ERIDANI = dict(lamp="#f08a35", dark=0.12)
OUTER = dict(lamp="#c98a3c", dark=0.75)
CENTAURI_PAINT = (hexc("#b89a66"), hexc("#cdbb92"), STEEL, NEAR_BLACK)
ERIDANI_PAINT = (hexc("#85877f"), hexc("#9a9b93"), hexc("#6a6c68"), hexc("#3b3c3a"))
SIRIUS_PAINT = (DARK, hexc("#4a4a46"), STEEL, SOOT)
SALVAGE = [
    hexc(c)
    for c in (
        "#7b7a58",
        "#a2653f",
        "#8a8270",
        "#b08a4a",
        "#77756c",
        "#bfb39b",
        "#5f6b66",
        "#8d5a44",
    )
]
BLUE_LAMP = (1.1, 1.55, 1.75)  # the pale-blue fuel lamp of the Outer Reach
RED_LAMP = (1.9, 0.16, 0.1)


def patches(
    st, group, r0, r1, d, n, colors, size=(0.35, 0.8), thick=0.03, small=True, r=random, flat=1
):
    """Repair plates on the flat sides of a rim, standing a little proud: n of them, between the radii r0 and r1, at the height d."""
    for _ in range(n):
        s = r.choice((-1, 1))
        w = min(r1 - r0, r.uniform(*size))
        block(
            st,
            RZ(r.uniform(0, 360)) @ T(r.uniform(r0 + w / 2, r1 - w / 2), 0, s * d),
            (w, r.uniform(*size), thick),
            vary(r.choice(colors), 0.1, r),
            group,
            small,
        )


def hazard_beam(p, r0, r1, w, h, n, m=None):
    """A stretch of beam along X, painted in n hazard stripes."""
    k = 0.2 * min(w, h)
    x = [r0 + (r1 - r0) * i / n for i in range(n + 1)]
    p.loft(
        [chamfer_ring(w, h, k, v) for v in x],
        lambda i, j: (HAZARD, HAZARD_DARK)[min(i, n - 1) % 2],
        m,
        (False, False),
    )


def sun_dir(st, frame="desktop"):
    """Where the star is, in the station's own axes, for mirrors, shields, and radiators."""
    v = st.meta["view"][frame]
    h, l = math.radians(v["hang"]), math.radians(v["lean"])
    q = Vector((0, 1, 0)).rotation_difference(
        Vector((math.sin(h) * math.sin(l), math.cos(h), math.sin(h) * math.cos(l)))
    )
    q = q @ Vector((0, 1, 0)).rotation_difference(Vector((0, 1, 0)))
    from mathutils import Quaternion

    q = q @ Quaternion((0, 1, 0), math.radians(v["roll"]))
    az, up = (math.radians(a) for a in st.meta["sun"])
    x, y, z = q.inverted() @ Vector(
        (math.sin(az) * math.cos(up), math.sin(up), math.cos(az) * math.cos(up))
    )
    return Vector((x, -z, y))


def facing(at, n, spin=0):
    """A matrix at a point whose Z looks along n."""
    return (
        Matrix.Translation(Vector(at))
        @ Vector(n).to_track_quat("Z", "Y").to_matrix().to_4x4()
        @ RZ(spin)
    )


def disc_wedge(
    p, rings, deg, cols, thick, gap=0.04, dish=lambda r: 0.0, tip=0.6, back=None, r=random, skip=()
):
    """One wedge of a great round plate made of flat panels, facing +Z. rings gives (inner radius, outer radius, panels across), and skip the (ring, panel) pairs that are missing."""
    for k, (r0, r1, n) in enumerate(rings):
        for i in range(n):
            if (k, i) in skip:
                continue
            a = math.radians(deg * ((i + 0.5) / n - 0.5))
            half = math.radians(deg / n) / 2
            q = []
            for rr, s in ((r0 + gap, -1), (r1 - gap, -1), (r1 - gap, 1), (r0 + gap, 1)):
                t = a + s * (half - gap / max(rr, 0.5))
                q.append(Vector((rr * math.cos(t), rr * math.sin(t), dish(rr))))
            mid = sum(q, Vector()) / 4
            e = Matrix.Rotation(math.radians(r.uniform(-tip, tip)), 4, "X") @ Matrix.Rotation(
                math.radians(r.uniform(-tip, tip)), 4, "Y"
            )
            q = [mid + e @ (v - mid) for v in q]
            c = vary(r.choice(cols), 0.08, r)
            b = vary(r.choice(back), 0.10, r) if back else c
            p.loft(
                [[tuple(v - Vector((0, 0, thick))) for v in q], [tuple(v) for v in q]],
                lambda i, j, c=c, b=b: c if i else b,
            )


def deck_row(st, m, x, w, d, tall, group, share=0.84, lit=lambda k: True, tint=(1, 1, 1)):
    """One deck's windows round a block on the end of an arm that runs along X: w is the block's size on Y, and d on Z."""
    for k, s in enumerate((1, -1)):
        if lit(k):
            at = m @ T(x, 0, s * (d / 2 + 0.006)) @ RY(-90 * s) @ RX(90 - 90 * s)
            st.strip(at, w * share, tall, group, tint=tint)
        if lit(k + 2):
            at = m @ T(x, s * (w / 2 + 0.006), 0) @ RZ(90 * s) @ RX(-90 * s)
            st.strip(at, d * share, tall, group, tint=tint)


def net(p, rad, back, front, lines=8, hoops=5, w=0.09, lift=0.07, c=STEEL, steps=14):
    """Flat steel straps drawn over a rock made by egg(). Its material must be double."""
    P = lambda z, a: Vector(((rad(z, a) + lift) * math.cos(a), (rad(z, a) + lift) * math.sin(a), z))
    z = lambda t: (back if t < 0 else front) * math.sin(t * math.pi / 2)

    def strap(pts, side):
        for i in range(len(pts) - 1):
            a, b = pts[i], pts[i + 1]
            u, v = [side(q) * w / 2 for q in (a, b)]
            p.face([tuple(a - u), tuple(a + u), tuple(b + v), tuple(b - v)], c)

    for i in range(lines):
        a = math.tau * (i + 0.5) / lines
        pts = [P(z(-0.93 + 1.9 * j / steps), a) for j in range(steps + 1)]
        strap(pts, lambda q: Vector((-q.y, q.x, 0)).normalized())
    for i in range(hoops):
        h = z(-0.75 + 1.5 * i / (hoops - 1))
        pts = [P(h, math.tau * j / 24) for j in range(25)]
        strap(pts, lambda q: Vector((0, 0, 1)))


def machine_arm(st, pts, w, c=OCHRE, group="still", small=False, hand=None):
    """A jointed arm through a list of points: tapered limbs with a heavy knuckle at every joint. The last point is its hand.
    hand names a group for the last limb and its fingers, so that they can move while the rest stays."""
    if "limb" not in st.parts:
        p = st.part("limb", texel=0.9)
        p.plain = "scaled"
        p.loft([chamfer(1.0, 1.0, 0, 0.25), chamfer(0.72, 0.72, 1, 0.25)], MID)
        for s in (-1, 1):
            p.box((s * 0.44, 0, 0.45), (0.10, 0.34, 0.66), tuple(v * 0.45 for v in MID))
        k = st.part("knuckle", texel=0.8)
        k.plain = "scaled"
        k.cyl(0.85, 0.85, -0.75, 0.75, 10, tuple(v * 0.8 for v in MID), RX(90))
        k.cyl(0.45, 0.45, -0.92, 0.92, 8, tuple(v * 0.4 for v in MID), RX(90))
    pts = [Vector(p) for p in pts]
    n = len(pts) - 1
    own = T(*(-v for v in st.groups[hand]["at"])) if hand else Matrix()
    for i in range(n):
        k = w * (1 - 0.35 * i / n)
        limb = aim(pts[i], pts[i + 1]) @ S(k, k, 1)
        if hand and i == n - 1:
            st.put("limb", own @ limb, hand, to(c), small)
        else:
            st.put("limb", limb, group, to(c), small)
        d = pts[min(i + 1, n)] - pts[i]
        st.put("knuckle", facing(pts[i], d) @ S(k), group, to(STEEL), small)
    m = facing(pts[-1], pts[-1] - pts[-2])
    for a in (0, 120, 240):  # three fingers
        block(
            st,
            own @ m @ RZ(a) @ T(w * 0.30, 0, w * 0.30) @ RY(-14),
            (w * 0.16, w * 0.24, w * 0.75),
            STEEL,
            hand or group,
            small,
        )


def drum_gore(p, prof, deg, chords):
    """One gore of a drum or a bell: prof is a list of (radius, z, colour), walked so that the outside faces out."""
    p.lathe(prof, chords, -deg / 2, deg / 2)


def crag(p, pts, c, edge=None, w=0.06, r=random, sharp=18):
    """A rock with broad, flat facets: the tightest skin round a set of points. edge paints a thin line of light along each sharp ridge.
    Returns the facets, as (middle, normal), for things that stand on it."""
    b = bmesh.new()
    for q in pts:
        b.verts.new(q)
    out = bmesh.ops.convex_hull(b, input=list(b.verts))
    for v in {
        e for e in out["geom_interior"] + out["geom_unused"] if isinstance(e, bmesh.types.BMVert)
    }:
        b.verts.remove(v)
    b.normal_update()
    bmesh.ops.recalc_face_normals(b, faces=list(b.faces))
    facets = []
    for f in b.faces:
        p.face([tuple(v.co) for v in f.verts], vary(c, 0.12, r))
        facets.append((f.calc_center_median(), f.normal.copy()))
    if edge:
        for e in b.edges:
            if len(e.link_faces) != 2 or math.degrees(e.calc_face_angle(0)) < sharp:
                continue
            u, v = [x.co for x in e.verts]
            for f in e.link_faces:
                t = f.normal.cross((v - u).normalized())
                if t.dot(f.calc_center_median() - u) < 0:
                    t = -t
                o = f.normal * 0.012
                i, j = [
                    t * w * r.uniform(0.15, 1.3) for _ in "uv"
                ]  # uneven, or it looks like a wire frame
                q = [u + o, v + o, v + j + o, u + i + o]
                if (q[1] - q[0]).cross(q[2] - q[0]).dot(f.normal) < 0:
                    q = q[::-1]
                p.face([tuple(x) for x in q], vary(edge, 0.25, r))
    b.free()
    return facets


def bundle(p, r, c=ROCK):
    """A bag of rubble or scrap about a unit across, held in a tight net."""
    pts = [(r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1)) for _ in range(14)]
    pts = [Vector(q).normalized() * r.uniform(0.38, 0.52) for q in pts]
    crag(p, pts, c, hexc("#a8a493"), 0.035, r, sharp=5)


def plain(seed=3.0, flat=12, hills=5.6):
    """The height of open moon country: level in the middle, and hills on the horizon that stay below the sun."""
    from mathutils import noise

    def height(x, y):
        r = math.hypot(x, y)
        far = min(1, max(0, (r - 26) / 90))
        h = 0.22 * noise.noise(Vector((x, y, 0)) * 0.14) * min(1, max(0, (r - flat) / 10)) - 0.05
        big = max(0, noise.fractal(Vector((x, y, seed)) * 0.021, 1.0, 2.0, 4) + 0.22)
        return h + far * (1.2 + hills * big) * (r / 120) ** 0.5

    return height


def as_drawn(st):
    """Finds the ground under a place, as (point, normal). A height function is no use for small things, because between its corners the drawn ground is flat."""
    g = st.parts["ground"]
    tree = BVHTree.FromPolygons(g.v, g.f)
    return lambda x, y: tree.ray_cast(Vector((x, y, 500)), Vector((0, 0, -1)))[:2]


def boulders(st, n, near, far, keep=lambda x, y: True, r=random, big=0.6, every=2):
    """Loose rocks on the ground, wherever keep says there is room for one. Step 5 drops one in every so many, and 1 drops them all."""
    if "rock" not in st.parts:
        p = st.part("rock", "rock", texel=0.4)
        p.plain = "scaled"
        boulder(p, r)
    drawn = as_drawn(st)
    while n:
        a, d = r.uniform(0, math.tau), near + (far - near) * r.random() ** 1.3
        x, y = d * math.cos(a), d * math.sin(a)
        s = r.uniform(0.2 * big, big) * (1 if r.random() < 0.8 else 1.8)
        n -= 1
        if keep(x, y):
            m = facing(*drawn(x, y)) @ RZ(r.uniform(0, 360)) @ RX(r.uniform(-14, 14))
            st.put(
                "rock",
                m @ S(s, s * r.uniform(0.6, 1.2), s * r.uniform(0.6, 1.1)),
                small=n % every == 0,
            )


def landing_pad(st, x, y, z=0.0, r=2.0, lamp=(1.8, 1.0, 0.35), n=6):
    """A round, scorched pad, with lamps on short posts round it."""
    if "pad" not in st.parts:
        p = st.part("pad", "dust", texel=1.2)
        c = [hexc(h) for h in ("#8f8570", "#857b68", "#7d7362", "#4a4238")]
        p.lathe(
            [
                (1.12, -0.15, ROCK),
                (1.04, 0.03, c[0]),
                (0.78, 0.035, c[1]),
                (0.40, 0.035, SOOT),
                (0.18, 0.04, c[3]),
                (0, 0.04, c[2]),
            ],
            20,
        )
    st.put("pad", T(x, y, z) @ S(r, r, 1))
    for i in range(n):
        a = math.tau * (i + 0.5) / n
        q = Vector((x + r * 1.05 * math.cos(a), y + r * 1.05 * math.sin(a), z))
        rod(st, q, q + Vector((0, 0, 0.3)), 0.03, STEEL)
        st.lamp(Matrix.Translation(q + Vector((0, 0, 0.34))) @ S(0.10), tint=lamp)


def tunnel(st, a, b, r=0.42, c=DARK, small=False):
    """A half-buried passage between two buildings."""
    if "tunnel" not in st.parts:
        p = st.part("tunnel", texel=0.8)
        p.plain = "scaled"
        arc = [(math.cos(t), math.sin(t)) for t in [math.pi * i / 6 for i in range(7)]]
        p.loft(
            [[(x, y, z) for x, y in arc] for z in (0, 1)], MID, closed=False, caps=(False, False)
        )
        for z in (0.24, 0.5, 0.76):
            p.loft(
                [[(1.07 * x, 1.07 * y, z + d) for x, y in arc] for d in (-0.02, 0.02)],
                tuple(v * 0.7 for v in MID),
                closed=False,
                caps=(False, False),
            )
    a, b = Vector((*a, -0.06)), Vector((*b, -0.06))  # plain() lies 0.05 below 0
    d = b - a
    m = Matrix.Translation(a) @ RZ(math.degrees(math.atan2(d.y, d.x))) @ RY(90) @ RZ(90)
    st.put("tunnel", m @ S(r, r, d.length), tint=to(c), small=small)


def bank(st, x, y, r, h=0.3, c="#7a6f5c", small=False):
    """Dust pushed up against the foot of a round building."""
    if "bank" not in st.parts:
        p = st.part("bank", "dust", texel=1.0)
        p.plain = "scaled"
        p.lathe([(1.28, -0.6, MID), (1.10, 0.62, MID), (0.98, 1.0, MID)], 14)
    st.put("bank", T(x, y, 0) @ RZ(37 * x) @ S(r, r, h), tint=to(hexc(c)), small=small)


# ---------------------------------------------------------------- painted land, seen from above
def landscape(w, h, seed, fields=0.0, town=0.0, path=(0.62, 0.54, 0.38), zoom=1.0):
    """Lawns, woods, a winding river or paths, and patchwork fields. It repeats at every edge. Returns the picture and where the woods are."""
    rng = np.random.default_rng(seed)
    N = lambda f, g=0.55: fnoise(w, max(2, f * zoom), g, rng, h)
    Y, X = np.mgrid[0:h, 0:w]
    mix = lambda a, b, k: a * (1 - k[..., None]) + np.array(b) * k[..., None]
    base = np.ones((h, w, 3)) * hexc("#65734a")
    base = mix(base, hexc("#7f7d50"), step(N(9), -0.2, 1.6))
    base = mix(base, hexc("#4d5c3a"), step(N(14), 0.2, 1.4))
    if fields:  # crops: a crooked patchwork in greens and golds
        warp = 5 * N(8)
        gx, gy = X + warp + 5 * N(7), Y + warp
        row = np.floor(gy / (h / 8)).astype(int) % 8
        cut = rng.uniform(18, 46, (8, 64)).cumsum(1)
        cut *= w / cut[:, -1:]
        col = np.array(
            [
                hexc(c)
                for c in (
                    "#75865a",
                    "#a68f56",
                    "#5a6c42",
                    "#b09a62",
                    "#7f8a56",
                    "#8a7848",
                    "#64764a",
                )
            ]
        )
        cell = np.zeros((h, w), int)
        edge = np.zeros((h, w))
        for r in range(8):
            x = gx % w
            i = np.searchsorted(cut[r], x)
            m = row == r
            i = np.minimum(i, 63)
            cell[m] = (rng.permutation(np.arange(64) * 7 % 7 + rng.integers(0, 7, 64)))[i[m]] % 7
            d = np.minimum(abs(cut[r][i] - x), (gy % (h / 8)))
            edge[m] = d[m]
        k = step(N(4), -0.9, -0.3) * fields
        f = col[cell] * (0.86 + 0.28 * (np.sin((gx if fields else X) * 1.6) > 0) * 0.4)[..., None]
        base = base * (1 - k[..., None]) + f * k[..., None]
        base = mix(base, hexc("#4c5a34"), k * (1 - step(edge, 0.4, 1.5)))
    wn = 0.8 * N(7, 0.6) + 0.5 * N(30, 0.6)
    woods = step(wn, 0.45, 0.75) * (1 - 0.0 * wn)
    base = mix(base, (0.030, 0.052, 0.020), woods * 0.92)
    base *= (1 + 0.16 * woods * N(90, 0.7))[..., None]
    line = lambda f, t: 1 - step(abs(N(f, 0.42)), t * 0.45, t)
    base = mix(base, hexc("#46605c"), line(3, 0.055) if fields else line(3, 0.0))
    road = line(5, 0.045) * (1 - 0.7 * woods)
    base = mix(base, path, road * 0.85)
    if town:
        t = step(N(6), 1.0, 1.5) * town
        b = (rng.random((h // 2, w // 2)) > 0.45).repeat(2, 0).repeat(2, 1)[:h, :w]
        base = mix(base, hexc("#b9a57c"), t * b)
        base = mix(base, hexc("#6a5a48"), t * ~b * 0.8)
    v = np.clip(base * (1 + 0.05 * N(60, 0.7))[..., None], 0, 1)
    return np.where(
        v < 0.0031308, v * 12.92, 1.055 * np.maximum(v, 1e-6) ** (1 / 2.4) - 0.055
    ), woods


# ---------------------------------------------------------------- tiles
def fnoise(n, f0, gain, rng, h=None):
    """Noise n wide and h tall that repeats exactly at the edges, centred on 0 with a spread of 1."""
    h = h or n
    k = np.hypot(np.fft.fftfreq(n, 1 / n)[None], (np.fft.fftfreq(h, 1 / h) * n / h)[:, None])
    k[0, 0] = 1
    a = np.where(k < f0 * 0.5, 0, (np.maximum(k, f0) / f0) ** (np.log2(gain) - 1))
    v = np.fft.ifft2(np.fft.fft2(rng.standard_normal((h, n))) * a).real
    return (v - v.mean()) / v.std()


step = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1)


def pits(n, count, rng, lo, hi, power=2.6):
    """Craters of many sizes on a repeating square, as height."""
    h = np.zeros((n, n))
    g = np.arange(n)
    for _ in range(count):
        x, y = rng.uniform(0, n, 2)
        r = min(hi, lo * rng.random() ** (-1 / power))
        w = int(r * 1.7) + 1
        ix = np.arange(int(x) - w, int(x) + w + 1)
        iy = np.arange(int(y) - w, int(y) + w + 1)
        d = np.hypot(ix[None] - x, iy[:, None] - y) / r
        h[np.ix_(iy % n, ix % n)] += (r / hi) ** 0.6 * np.where(d < 1, 0.9 * (d * d - 1), 0) + (
            r / hi
        ) ** 0.6 * 0.45 * np.exp(-(((d - 1.02) / 0.2) ** 2))
    return h


def hull_tile(n=1024, cells=16, seed=11):
    """Large, irregular plates. They interlock on a coarse grid with no seam running right across, so it never reads as bricks."""
    rng = np.random.default_rng(seed)
    own = -np.ones((cells, cells), int)
    rects = []
    sizes = [
        (5, 4),
        (4, 5),
        (6, 3),
        (3, 5),
        (4, 3),
        (5, 2),
        (3, 3),
        (2, 4),
        (3, 2),
        (2, 2),
        (1, 3),
        (2, 1),
        (1, 1),
    ]
    for y in range(cells):
        for x in range(cells):
            if own[y, x] >= 0:
                continue
            fits = [
                (w, h)
                for w, h in sizes
                if all(
                    own[(y + j) % cells, (x + i) % cells] < 0 for i in range(w) for j in range(h)
                )
            ]
            p = np.array([(w * h) ** 1.25 for w, h in fits])
            w, h = fits[rng.choice(len(fits), p=p / p.sum())]
            for i in range(w):
                for j in range(h):
                    own[(y + j) % cells, (x + i) % cells] = len(rects)
            rects.append((x, y, w, h))
    u = n // cells
    v = np.ones((n, n, 3))
    Y, X = np.mgrid[0:n, 0:n]
    for x, y, w, h in rects:
        W, H = w * u, h * u
        ix = (np.arange(W) + x * u) % n
        iy = (np.arange(H) + y * u) % n
        gx, gy = np.meshgrid(np.arange(W) + 0.5, np.arange(H) + 0.5)
        edge = np.minimum.reduce([gx, W - gx, gy, H - gy])
        k = rng.uniform(0.80, 1.0)
        c = np.array([1, 1, 1]) * k * (1 + rng.uniform(-0.004, 0.022) * np.array([1, 0, -1]))
        if rng.random() < 0.05:
            c = np.array([0.84, 0.77, 0.68])  # an old primer panel
        q = np.repeat((1 + 0.05 * (gy / H - 0.5) * rng.choice([-1, 1]))[..., None], 3, 2) * c
        q *= (1 - 0.10 * np.exp(-edge / 9))[..., None]  # grime creeping in from the seam
        kind = rng.random()
        if min(w, h) >= 2 and kind < 0.30:  # an access hatch
            hx, hy = rng.uniform(0.25, 0.6, 2)
            a, b = u * 0.42, u * 0.30
            d = np.maximum(abs(gx - W * hx) / a, abs(gy - H * hy) / b)
            q *= np.where(abs(d - 1) < 0.055, 0.72, np.where(d < 1, 1.05, 1))[..., None]
        elif min(w, h) >= 2 and kind < 0.48:  # louvres
            d = (abs(gx - W / 2) < u * 0.7) & (abs(gy - H / 2) < u * 0.42)
            q *= np.where(d & (gy % 11 < 4), 0.70, 1)[..., None]
        elif max(w, h) >= 4 and kind < 0.75:  # a stiffener down the middle
            d = abs(gy - H * 0.5) if w > h else abs(gx - W * 0.5)
            q *= np.where(d < 1.6, 0.84, np.where(d < 4, 1.05, 1))[..., None]
        deep = rng.uniform(0.42, 0.74)
        s = step(edge, 0.8, 2.4)
        q *= (deep + (1 - deep) * s)[..., None]
        q *= np.where((edge > 2.4) & (edge < 4.4), 1.045, 1)[..., None]
        v[np.ix_(iy, ix)] = q
    tone = fnoise(n, 3, 0.55, rng)
    v *= (1 + 0.055 * tone)[..., None]
    stain = step(fnoise(n, 5, 0.66, rng), 1.0, 2.6)
    v *= 1 - stain[..., None] * np.array([0.12, 0.17, 0.22])
    v *= (1 + 0.16 * np.clip(pits(n, 420, rng, 1.6, 9), -1, 0.5))[..., None]
    return np.clip(v, 0, 1)


def rock_tile(n=1024, seed=5):
    rng = np.random.default_rng(seed)
    h = (
        0.22 * fnoise(n, 6, 0.62, rng)
        + 1.5 * pits(n, 520, rng, 7, 78, 2.0)
        - 0.16 * abs(fnoise(n, 7, 0.55, rng))
    )
    h = (h - h.mean()) / h.std()
    v = 0.76 + 0.085 * h
    warm = fnoise(n, 4, 0.5, rng)[..., None] * np.array([0.008, 0.001, -0.009])
    return np.clip(v[..., None] + warm, 0.2, 1)


def dust_tile(n=1024, seed=9):
    rng = np.random.default_rng(seed)
    h = (
        0.35 * fnoise(n, 6, 0.55, rng)
        + 0.16 * fnoise(n, 60, 0.6, rng)
        + 1.5 * pits(n, 420, rng, 5, 46, 2.1)
    )
    X = rng.integers(0, n, 1500)
    Y = rng.integers(0, n, 1500)  # gravel
    for x, y, r in zip(X, Y, 1.3 + 2.6 * rng.random(1500) ** 3):
        i = np.arange(-6, 7)
        d = np.hypot(i[None], i[:, None])
        h[np.ix_((y + i) % n, (x + i) % n)] += 1.8 * np.clip(1 - d / r, 0, 1)
    h = (h - h.mean()) / h.std()
    return np.clip((0.80 + 0.07 * h)[..., None] * np.array([1.01, 1, 0.985]), 0.2, 1)


def save_webp(px, name, q):
    """px is rows from the top, already in display values from 0 to 1. Writes to TMP, and returns the path and the size."""
    ppm = os.path.join(TMP, name + ".ppm")
    a = np.clip(px * 255 + 0.5, 0, 255).astype(np.uint8)
    with open(ppm, "wb") as f:
        f.write(b"P6\n%d %d\n255\n" % (a.shape[1], a.shape[0]) + a.tobytes())
    out = os.path.join(TMP, name + ".webp")
    subprocess.run(
        [CWEBP, "-quiet", "-q", str(q), "-m", "6", "-sharp_yuv", ppm, "-o", out], check=True
    )
    return out, os.path.getsize(out)


def tiles():
    for name, fn in (("hull", hull_tile), ("rock", rock_tile), ("dust", dust_tile)):
        px = fn()
        q = 80
        while (made := save_webp(px, "tile_" + name, q))[1] > 48000:
            q -= 4  # at most 48 KB each, as the guide asks
        out, size = made
        os.replace(out, os.path.join(DATA, os.path.basename(out)))
        print(f"TILE {name}: {size} bytes at quality {q}")


# ---------------------------------------------------------------- a station: parts, placements, baking, and packing
# Every option that the kit or the viewer reads
OPTIONS = set(
    "name unit_m ground lamp dark pitch bay tile glow fillLight shadowR nofit nocast noshadow mats star companion sun"
    " view pools breathe polar near swing sway belt air axis back".split()
)


class Station:
    def __init__(s, id, seed=None, **meta):
        unknown = [k for k in meta if k not in OPTIONS]
        assert not unknown, f"there is no such option: {', '.join(unknown)}"
        bpy.ops.wm.read_factory_settings(use_empty=True)
        random.seed(id if seed is None else seed)
        s.id = id
        s.meta = meta
        s.parts = {}
        s.rows = {}
        s.groups = {"still": dict(at=(0, 0, 0), rpm=0)}
        s.paint = None

    def part(s, name, mat="hull", texel=1.0):
        s.parts[name] = Part(name, mat, texel)
        s.rows[name] = []
        return s.parts[name]

    def group(s, name, rpm, at=(0, 0, 0), **k):
        s.groups[name] = dict(at=at, rpm=rpm, **k)

    def put(s, part, m=None, group="still", tint=(1, 1, 1), small=False):
        """small marks clutter that step 5 of the guide's list drops."""
        assert group in s.groups, f"{part}: there is no group called {group}"
        assert max(tint) * 128 < 255.5, (
            f"{part}: a tint of {max(tint)} is over 1.99, the most a byte can hold"
        )
        assert m is None or m.determinant() > 0, (
            f"{part}: a mirrored copy is inside out, and is lit from the wrong side"
        )
        s.rows[part].append((m or Matrix(), group, tint, small))

    def strip(s, m, l, h, group="still", small=False, tint=(1, 1, 1)):
        """Lit windows on a flat band l long and h tall. m puts its centre on the wall: X out of the wall, Y along the deck, Z toward the ceiling."""
        if "strip" not in s.parts:
            p = s.part("strip", "window")
            p.face([(0, -0.5, -0.5), (0, 0.5, -0.5), (0, 0.5, 0.5), (0, -0.5, 0.5)], (1, 1, 1))
        if s.groups[group]["rpm"]:
            up, at = m.to_3x3().col[2], m.translation
            assert up.x * at.x + up.y * at.y < 1e-6, (
                "a window strip's ceiling points away from the axle"
            )
            out = m.to_3x3().col[0]
            assert out.x * at.x + out.y * at.y < 0.5 * at.to_2d().length, (
                "a window strip faces outward, in the floor"
            )
        s.put("strip", m @ S(1, l, h), group, tint, small)

    def lamp(s, m, group="still", tint=(1, 1, 1), small=False, beacon=False):
        """A glowing box. The viewer makes a beacon pulse, and keeps every other lamp steady, whatever its colour."""
        n = "beacon" if beacon else "lamp"
        if n not in s.parts:
            s.part(n, "lamp").box((0, 0, 0), (1, 1, 1), (1, 1, 1))
        s.put(n, m, group, tint, small)

    def paint_strip(s, px):
        """A painted picture (rows from the top) kept in the bottom of the station's texture. Faces use uv from 0 to 1 inside it."""
        s.paint = px

    def bake(
        s,
        size=1024,
        ao=0.55,
        wear=0.55,
        wear_col=(0.72, 0.66, 0.53),
        grime=0.35,
        quality=74,
        floor=None,
    ):
        for n, rows in s.rows.items():
            assert rows, n + " is never placed"
        mats = {p.mat for p in s.parts.values()}
        for k, have in (
            ("nocast", s.parts),
            ("nofit", s.parts),
            ("noshadow", s.parts),
            ("mats", mats),
        ):
            unknown = [n for n in s.meta.get(k, ()) if n not in have]
            assert not unknown, f"{k} names what this station doesn't have: {', '.join(unknown)}"
        sc = bpy.context.scene
        baked = [
            p
            for p in s.parts.values()
            if p.mat not in ("window", "lamp", "glass", "land", "sign", "haze")
        ]
        s.uv = {}
        for p in s.parts.values():
            me = bpy.data.meshes.new(p.name)
            me.from_pydata(p.v, [], p.f)
            p.me = me
            at = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
            for poly in me.polygons:
                for l in poly.loop_indices:
                    at.data[l].color = (*p.c[poly.index], 1)
        objs = []
        clear = 500  # where the next plain part goes, well away from the station and from the one before it
        for p in s.parts.values():
            for i, (m, g, *_) in enumerate(s.rows[p.name]):
                if p.mat in ("window", "glass", "lamp", "sign", "haze"):
                    continue
                first = p in baked and i == 0
                slides = "slide" in s.groups[g]
                if slides and not first:
                    continue  # it would leave its shade on the ground when it moves off
                o = bpy.data.objects.new(p.name, p.me.copy() if first else p.me)
                o.matrix_world = Matrix.Translation(s.groups[g]["at"]) @ m
                if first and (p.plain or slides):
                    k = Vector((1, 1, 1)) if p.plain is True else m.to_scale()
                    xs = [v[0] * k.x for v in p.v]
                    o.matrix_world = T(clear - min(xs), 0, 0) @ S(*k)
                    clear += max(xs) - min(xs) + 9
                sc.collection.objects.link(o)
                if first:
                    objs.append(o)
        if floor is not None:
            bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, floor))
        bpy.context.view_layer.update()
        s.covered()
        s.printed(ao)
        bpy.ops.object.select_all(action="DESELECT")
        own = []
        for o in objs:
            n = len(o.data.polygons)
            b = bmesh.new()
            b.from_mesh(o.data)
            bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5)
            b.to_mesh(o.data)
            b.free()
            assert n == len(o.data.polygons), (
                f"{o.name}: welding removed {n - len(o.data.polygons)} faces, so two of them share the same corners"
            )
            o.data.transform(o.matrix_world)
            o.matrix_world = Matrix()
            o.select_set(True)
            own += [o.name.split(".")[0]] * len(o.data.polygons)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        body = bpy.context.view_layer.objects.active
        me = body.data
        me.uv_layers.new(name="bake")
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=0.002)
        bpy.ops.object.mode_set(mode="OBJECT")
        uv = me.uv_layers["bake"].data
        for poly in me.polygons:
            for l in poly.loop_indices:
                uv[l].uv = uv[l].uv * s.parts[own[poly.index]].texel
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.uv.select_all(action="SELECT")
        bpy.ops.uv.pack_islands(margin=0.003, rotate=True)
        bpy.ops.object.mode_set(mode="OBJECT")
        ph = 0 if s.paint is None else s.paint.shape[0]
        keep = 1 - ph / size
        uv = me.uv_layers["bake"].data
        for l in uv:
            l.uv = (l.uv[0], ph / size + l.uv[1] * keep)
        # shading: colour, broad tone, grime in corners, and pale worn edges
        mat = bpy.data.materials.new("paint")
        mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        me.materials.clear()
        me.materials.append(mat)

        def node(t, out=0, **k):
            n = nt.nodes.new("ShaderNode" + t)
            for a, v in k.items():
                if a[0] == "_":
                    i = n.inputs[a[1:].replace("_", " ")]
                    if hasattr(v, "links"):
                        nt.links.new(v, i)
                    else:
                        i.default_value = v
                else:
                    setattr(n, a, v)
            return n.outputs[out]

        def ramp(v, a, b, c0, c1):
            r = nt.nodes.new("ShaderNodeValToRGB")
            e = r.color_ramp.elements
            e[0].position, e[1].position = a, b
            e[0].color = (*c0, 1)
            e[1].color = (*c1, 1)
            nt.links.new(v, r.inputs[0])
            return r.outputs[0]

        def mix(a, b, f, mode="MIX"):
            m = nt.nodes.new("ShaderNodeMixRGB")
            m.blend_type = mode
            for i, v in enumerate((f, a, b)):
                if hasattr(v, "links"):
                    nt.links.new(v, m.inputs[i])
                else:
                    m.inputs[i].default_value = v if i == 0 else (*v, 1)
            return m.outputs[0]

        co = node("TexCoord", 3)
        noise = lambda sc_, d=6, r=0.6: node(
            "TexNoise", _Vector=co, _Scale=sc_, _Detail=d, _Roughness=r
        )
        W, B = (1, 1, 1), (0, 0, 0)
        x = mix(
            node("VertexColor", layer_name="Col"),
            ramp(noise(0.9), 0.3, 0.7, (0.80, 0.79, 0.76), (1.08, 1.06, 1.03)),
            1.0,
            "MULTIPLY",
        )
        for at, cr in getattr(
            s, "pits", ()
        ):  # each crater: a dark floor, a pale rim, and a ragged edge
            d = nt.nodes.new("ShaderNodeVectorMath")
            d.operation = "DISTANCE"
            nt.links.new(co, d.inputs[0])
            d.inputs[1].default_value = at
            j = nt.nodes.new("ShaderNodeMath")
            j.operation = "MULTIPLY_ADD"
            nt.links.new(noise(1.3), j.inputs[0])
            j.inputs[1].default_value = 0.5 * cr
            nt.links.new(d.outputs["Value"], j.inputs[2])
            k = nt.nodes.new("ShaderNodeMath")
            k.operation = "DIVIDE"
            nt.links.new(j.outputs[0], k.inputs[0])
            k.inputs[1].default_value = cr * 2
            r = nt.nodes.new("ShaderNodeValToRGB")
            e = r.color_ramp.elements
            e[0].position, e[1].position = 0.30, 0.82
            e[0].color = (0.48, 0.46, 0.45, 1)
            e[1].color = (1, 1, 1, 1)
            q = e.new(0.58)
            q.color = (1.38, 1.34, 1.28, 1)
            nt.links.new(k.outputs[0], r.inputs[0])
            x = mix(x, r.outputs[0], 1.0, "MULTIPLY")
        occ = node("AmbientOcclusion", 1, samples=24, _Distance=ao)
        x = mix(
            x,
            (0.10, 0.085, 0.06),
            mix(
                B,
                mix(ramp(occ, 0.35, 0.9, W, B), ramp(noise(3), 0.35, 0.65, B, W), 1.0, "MULTIPLY"),
                grime,
            ),
        )
        dot = nt.nodes.new("ShaderNodeVectorMath")
        dot.operation = "DOT_PRODUCT"
        nt.links.new(node("Bevel", samples=8, _Radius=0.03 * ao / 0.55), dot.inputs[0])
        nt.links.new(node("NewGeometry", 1), dot.inputs[1])
        x = mix(
            x,
            wear_col,
            mix(
                B,
                mix(
                    ramp(dot.outputs["Value"], 0.80, 0.97, W, B),
                    ramp(noise(5), 0.35, 0.6, B, W),
                    1.0,
                    "MULTIPLY",
                ),
                wear,
            ),
        )
        x = mix(x, ramp(occ, 0.1, 0.95, (0.16, 0.16, 0.155), W), 1.0, "MULTIPLY")
        em = nt.nodes.new("ShaderNodeEmission")
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        nt.links.new(x, em.inputs[0])
        nt.links.new(em.outputs[0], out.inputs[0])
        sc.render.engine = "CYCLES"
        sc.cycles.samples = 32
        sc.view_settings.view_transform = "Standard"
        try:
            pr = bpy.context.preferences.addons["cycles"].preferences
            pr.compute_device_type = "METAL"
            pr.get_devices()
            [setattr(d, "use", True) for d in pr.devices]
            sc.cycles.device = "GPU"
        except Exception as e:
            print("Baking on the CPU:", e)
        big = size * 2
        img = bpy.data.images.new("atlas", big, big, float_buffer=True)
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = img
        nt.nodes.active = t
        bpy.ops.object.select_all(action="DESELECT")
        body.select_set(True)
        bpy.context.view_layer.objects.active = body
        done = bpy.ops.object.bake(type="EMIT", margin=12)
        assert "FINISHED" in done, "the bake was stopped, so its texture is not finished"
        px = np.empty(big * big * 4, np.float32)
        img.pixels.foreach_get(px)
        px = px.reshape(big, big, 4)[::-1, :, :3]
        px = px.reshape(size, 2, size, 2, 3).mean((1, 3))
        px = np.clip(px, 0, 1)
        px = np.where(px < 0.0031308, px * 12.92, 1.055 * np.maximum(px, 1e-6) ** (1 / 2.4) - 0.055)
        if ph:
            px[-ph:] = s.paint
        s.tex = save_webp(px, f"station_{s.id}", quality)  # save() moves it into place
        # hand each part its own texture coordinates, in the part's own corner order
        rows = {}
        [
            rows.setdefault(n, []).append([tuple(uv[l].uv) for l in poly.loop_indices])
            for n, poly in zip(own, me.polygons)
        ]
        s.uv = rows
        s.ph = ph / size
        return s

    def covered(s):
        """Prints how many window strips are mostly hidden: by something close in front, such as the wall they sit on, or by being inside something."""
        dg = bpy.context.evaluated_depsgraph_get()
        rows = s.rows.get("strip", [])
        bad = 0
        for m, g, *_ in rows:
            w = Matrix.Translation(s.groups[g]["at"]) @ m
            out, tall = w.to_3x3().col[0].normalized(), w.to_3x3().col[2].length
            hits = []
            for i in range(-4, 5):
                for j in (-1, 0, 1):
                    p = w @ Vector((0, i / 10, j / 3)) + out * 1e-4
                    hit, at, normal, *_ = bpy.context.scene.ray_cast(dg, p, out)
                    # meeting the back of a face means that the ray began inside something
                    hits.append(hit and ((at - p).length < tall * 0.6 or normal.dot(out) > 0))
            bad += sum(hits) > len(hits) / 2
        print(f"STATION {s.id}: {bad} of {len(rows)} window strips are mostly covered")

    def printed(s, ao):
        """Names each part whose first copy stands in much deeper shade than its other copies do. The bake would print that shade on all of them, and the cure is plain."""
        vs, fs, places = [], [], {}
        for p in s.parts.values():
            if p.mat in ("window", "glass", "lamp", "sign", "haze"):
                continue
            # as in bake(): what slides leaves no shade behind
            places[p.name] = [
                Matrix.Translation(s.groups[g]["at"]) @ m
                for m, g, *_ in s.rows[p.name]
                if "slide" not in s.groups[g]
            ]
            for w in places[p.name]:
                o = len(vs)
                vs += [w @ Vector(v) for v in p.v]
                fs += [[o + i for i in f] for f in p.f]
        tree = BVHTree.FromPolygons(vs, fs)
        r = random.Random(1)  # its own, so that no station's own rolls change

        def shade(w, at, n):
            """How open a spot on a part is, from 0 to 1, in the copy placed by w."""
            at, n = w @ at, (w.to_3x3().inverted().transposed() @ n).normalized()
            free = 0
            for _ in range(16):
                d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() + n
                free += tree.ray_cast(at + n * 1e-3, d.normalized(), ao)[0] is None
            return free / 16

        for p in s.parts.values():
            rows = places.get(p.name, [])
            alone = p.plain or "slide" in s.groups[s.rows[p.name][0][1]]
            if alone or p.mat == "land" or len(rows) < 2:
                continue
            others = rows[1 :: max(1, len(rows) // 6)][:7]
            spots = []
            for f in p.f:
                q = [Vector(p.v[i]) for i in f]
                for i in range(1, len(q) - 1):
                    n = (q[i] - q[0]).cross(q[i + 1] - q[0])
                    if n.length > 1e-9:
                        spots.append((q[0], q[i], q[i + 1], n))
            dark = 0
            for a, b, c, n in r.choices(spots, [q[3].length for q in spots], k=120):
                u, v = sorted((r.random(), r.random()))
                at, n = a * u + b * (v - u) + c * (1 - v), n.normalized()
                rest = sorted(shade(w, at, n) for w in others)
                dark += rest[-1 - len(rest) // 4] - shade(rows[0], at, n) > 0.35
            # A quarter of its area. A smaller print can still show, so look at the pictures too
            if dark >= 30:
                print(
                    f"STATION {s.id}: every {p.name} wears the shade of the first one, on {round(dark / 1.2)}% of its area"
                )

    def save(s):
        blob = bytearray()
        head = dict(
            id=s.id,
            **s.meta,
            groups=[
                dict(
                    name=n,
                    at=[round(g["at"][0], 4), round(g["at"][2], 4), round(-g["at"][1], 4)],
                    **{k: v for k, v in g.items() if k not in ("at", "slide")},
                    **(
                        {"slide": [g["slide"][0], g["slide"][2], -g["slide"][1]]}
                        if "slide" in g
                        else {}
                    ),
                )
                for n, g in s.groups.items()
            ],
            parts=[],
        )
        C = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))
        gi = list(s.groups)

        def add(a):
            while len(blob) % 4:
                blob.append(0)
            o = len(blob)
            blob.extend(np.asarray(a).tobytes())
            return o

        stored = drawn = 0
        for p in s.parts.values():
            rows = s.rows[p.name]
            k = max(abs(c) for v in p.v for c in v)
            seen = {}
            vs = []
            idx = []
            fuv = s.uv.get(p.name)
            for i, f in enumerate(p.f):
                uv = (
                    p.uv[i]
                    and [(u, v * (s.ph if p.mat == "land" else 1)) for u, v in p.uv[i]]
                    or (fuv[i] if fuv else [(0, 0)] * len(f))
                )
                q = []
                for vi, (u, v) in zip(f, uv):
                    x, y, z = p.v[vi]
                    key = (
                        round(x / k * 32767),
                        round(z / k * 32767),
                        round(-y / k * 32767),
                        round(min(1, max(0, u)) * 65535),
                        round((1 - min(1, max(0, v))) * 65535),
                    ) + (
                        tuple(round(q * 127) for q in (p.n[vi].x, p.n[vi].z, -p.n[vi].y))
                        if p.n
                        else ()
                    )
                    if key not in seen:
                        seen[key] = len(vs)
                        vs.append(key)
                    q.append(seen[key])
                for j in range(1, len(q) - 1):
                    idx += [q[0], q[j], q[j + 1]]
            a = np.array(vs)
            at = []
            tint = []
            for m, g, c, small in rows:
                t, r, sc_ = (C @ m @ C.inverted()).decompose()
                at += [*t, *r[1:], r[0], *sc_]
                tint += [min(255, round(x * 128)) for x in c] + [
                    gi.index(g) | (128 if small else 0)
                ]
            head["parts"].append(
                dict(
                    name=p.name,
                    mat=p.mat,
                    k=round(k, 6),
                    nv=len(vs),
                    ni=len(idx),
                    n=len(rows),
                    pos=add(a[:, :3].astype("<i2")),
                    uv=add(a[:, 3:5].astype("<u2")) if fuv or p.uv[0] else -1,
                    idx=add(np.array(idx, "<u2")),
                    at=add(np.array(at, "<f4")),
                    tint=add(np.array(tint, "u1")),
                    **(dict(nor=add(a[:, 5:].astype("i1"))) if p.n else {}),
                )
            )
            stored += len(idx) // 3
            drawn += len(idx) // 3 * len(rows)
        j = json.dumps(head, separators=(",", ":")).encode()
        j += b" " * (-len(j) % 4)
        f = os.path.join(TMP, f"station_{s.id}.bin")
        with open(f, "wb") as o:
            o.write(struct.pack("<I", len(j)) + j + blob)
        picture, size = s.tex
        # both at the end, so that a failed build never leaves a new texture beside an old model
        for made in (picture, f):
            os.replace(made, os.path.join(DATA, os.path.basename(made)))
        print(
            f"STATION {s.id}: model {4 + len(j) + len(blob)} bytes, texture {size} bytes, {stored} triangles stored, {drawn} placed, {sum(map(len, s.rows.values()))} copies of {len(s.parts)} parts"
        )
        print(
            "  parts:",
            ", ".join(f"{p.name} {p.tris()}x{len(s.rows[p.name])}" for p in s.parts.values()),
        )


if __name__ == "__main__" and "tiles" in sys.argv:
    tiles()
