"""Station 63, Groombridge 1618: a still ball of struts and lanterns inside one turning ring. One unit is 15 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(63)
st = Station(
    63,
    name="Groombridge 1618",
    unit_m=15,
    **OUTER,
    pitch=[0.16, 0.19],
    bay=5,
    tile=5,
    glow=2.6,
    mats=dict(
        hull=dict(relief=0.045, double=True), fabric=dict(double=True, tileMix=0.1, emit=0.12)
    ),
    nocast=["ring frame", "ribbon"],
    star=STARS["K"],
    sun=[46, 4],
    view=dict(
        desktop=dict(hang=42, lean=8, roll=30, fill=0.80, cy=0.47),
        phone=dict(hang=24, lean=8, roll=30, fill=0.70, cy=0.49),
    ),
)
W = "ring"
st.group(W, 1.8)
odd = [to(vary(c, 0.12, r_), CREAM) for c in SALVAGE]
rim(
    st,
    "ring",
    W,
    10.67,
    1.25,
    1.9,
    n=30,
    chords=2,
    tint=lambda i: odd[(i * 7 + i // 4) % len(odd)],
    keels=1,
    window=(0.28, 0.62),
    roof=0.5,
    roof_tint=lambda i: (0.42, 0.36, 0.22) if i % 6 == 0 else None,
)
st.parts["ring"].plain = True  # or the first one's shadows would show on every copy
# Four curved arms, two over the ball and two under it
arm = st.part("arm", texel=1.3)
pts = [
    (0.75 + 9.0 * math.sin(t) ** 0.9, 0, 0.35 + 7.0 * math.cos(t))
    for t in (math.pi / 2 * i / 9 for i in range(10))
]
# CREAM is the base that odd is worked out from
arc_tube(arm, pts, lambda u: 0.30 + 0.16 * (1 - math.sin(math.pi * u)), 6, CREAM)
for i in range(4):
    st.put("arm", RZ(90 * i) @ (RX(180) if i % 2 else Matrix()), W, odd[i * 2])
cuff = st.part("cuff", "steel", texel=1.0)
cuff.lathe(
    [(0.62, 6.95, STEEL), (1.05, 7.0, STEEL), (1.10, 7.65, NEAR_BLACK), (0.62, 7.72, STEEL)], 14
)
st.put("cuff", None, W)
st.put("cuff", RX(180), W)

# The ball: struts between the points of a sphere, thinned out from a football's pattern
b = bmesh.new()
bmesh.ops.create_icosphere(b, subdivisions=3, radius=6.0)
bmesh.ops.dissolve_degenerate(b, dist=0.01, edges=b.edges)
me = [(v.co.copy()) for v in b.verts]
b.free()
import itertools

phi = (1 + 5**0.5) / 2
ico = [
    Vector(v).normalized()
    for v in [(0, s, t * phi) for s in (-1, 1) for t in (-1, 1)]
    + [(s, t * phi, 0) for s in (-1, 1) for t in (-1, 1)]
    + [(t * phi, 0, s) for s in (-1, 1) for t in (-1, 1)]
]
F, verts, edges, tris = 3, {}, set(), []


def node(v):
    v = v.normalized() * 6.0
    k = tuple(round(x, 2) for x in v)
    verts.setdefault(k, v)
    return k


for a, b_, c in itertools.combinations(ico, 3):
    if max((a - b_).length, (b_ - c).length, (a - c).length) > 1.1:
        continue
    g = {
        (i, j): node(a * (F - i - j) + b_ * i + c * j)
        for i in range(F + 1)
        for j in range(F + 1 - i)
    }
    for i in range(F):
        for j in range(F - i):
            up = (g[i, j], g[i + 1, j], g[i, j + 1])
            tris.append(up)
            edges |= {frozenset(e) for e in itertools.combinations(up, 2)}
            if i + j < F - 1:
                tris.append((g[i + 1, j], g[i + 1, j + 1], g[i, j + 1]))
RUSTY = [hexc("#7d4d33"), hexc("#8f6242"), hexc("#6b5a48"), hexc("#94603a")]
for e in sorted(sorted(e) for e in edges):
    rod(st, verts[e[0]], verts[e[1]], 0.075, r_.choice(RUSTY))
gl = st.part("pane", "glass")
for t in tris:
    q = [verts[k] * 0.995 for k in t]
    if (q[1] - q[0]).cross(q[2] - q[0]).dot(q[0]) < 0:
        q = q[::-1]
    if r_.random() < 0.8:
        gl.face([tuple(v) for v in q], FROST)
st.put("pane", small=True)
# Hundreds of lanterns on the struts, pointing inward from every side. Half are out
edges = sorted(sorted(e) for e in edges)
for i in range(300):
    e = edges[i % len(edges)]
    p = verts[e[0]].lerp(verts[e[1]], r_.uniform(0.12, 0.88))
    on = i % 2 == 0
    st.lamp(
        facing(p * 0.975, -p) @ S(0.12, 0.12, 0.17),
        tint=(1.95, 0.98, 0.24) if on else (0.05, 0.04, 0.03),
        small=not on,
    )
hang = st.part(
    "chandelier", "steel", texel=0.6
)  # a hall's worth of old brass at the middle, with more lanterns on it
for i in range(3):
    band(hang, 1.0, 0.06, 0.06, 14, BRASS, free=True)
    k = 14 * 4 * 4
    m = (Matrix(), RX(90), RY(90))[i]
    hang.v[-k:] = [tuple(m @ Vector(v)) for v in hang.v[-k:]]
st.put("chandelier")
for i in range(14):
    v = ico[i % 12] if i < 12 else Vector((0, 0, 1 - 2 * (i % 2)))
    st.lamp(Matrix.Translation(v * 1.03) @ S(0.15), tint=(1.99, 1.05, 0.28))
rod(st, (0, 0, 1.05), (0, 0, 6.0), 0.03, BRASS)
rod(st, (0, 0, -6.0), (0, 0, -1.05), 0.03, BRASS)
# A long, faded ribbon in loose loops that hang nowhere
st.group("drift", 0, drift=9)
rb = st.part("ribbon", "fabric", texel=0.8)
path = [
    Vector(
        (
            (3.0 + 1.5 * math.sin(2.3 * t + 0.5)) * math.cos(1.25 * t),
            (3.0 + 1.5 * math.sin(2.3 * t + 0.5)) * math.sin(1.25 * t),
            2.6 * math.sin(1.7 * t) - 0.3,
        )
    )
    for t in (7.2 * i / 46 for i in range(47))
]
wide = [
    Vector((math.sin(0.9 * i), math.cos(0.7 * i), 1.4 + math.sin(0.4 * i))).normalized() * 0.21
    for i in range(47)
]
for i in range(46):
    rb.face(
        [
            tuple(path[i] - wide[i]),
            tuple(path[i + 1] - wide[i + 1]),
            tuple(path[i + 1] + wide[i + 1]),
            tuple(path[i] + wide[i]),
        ],
        hexc("#b4574a") if i % 9 < 7 else hexc("#c9a07c"),
    )
st.put("ribbon", None, "drift")
# Still poles: the dock with one battered boat, and the turret
pole = st.part("dock", texel=1.2)
pole.lathe(
    [
        (0.50, 5.9, STEEL),
        (0.50, 7.9, GRAY),
        (0.92, 8.05, STEEL),
        (0.92, 8.45, STONE),
        (0.78, 8.6, STEEL),
        (0.5, 8.6, NEAR_BLACK),
        (0.45, 8.45, SOOT),
        (0, 8.45, SOOT),
    ],
    16,
)
st.put("dock")
base = st.part("turret base", texel=0.7)
base.lathe(
    [
        (0.50, 5.9, STEEL),
        (0.50, 7.9, GRAY),
        (0.74, 8.0, STEEL),
        (0.74, 8.2, NEAR_BLACK),
        (0, 8.2, STEEL),
    ],
    14,
)
st.put("turret base", RX(180))
turret(st.part("turret", texel=0.7))
st.put("turret", RX(180) @ T(0, 0, 8.2) @ RZ(40) @ S(1.1))
boat(st.part("boat", texel=0.9), RUST, STONE)
shuttle(st, T(0, 0, 8.55), "boat", 1.5)
st.lamp(RZ(60) @ T(0.85, 0, 8.5) @ S(0.11), tint=BLUE_LAMP)
st.lamp(RZ(200) @ T(0.85, 0, 8.5) @ S(0.09), tint=(1.7, 0.9, 0.3))
patches(st, W, 9.6, 10.6, 0.97, 16, SALVAGE, r=r_, size=(0.3, 0.8))
st.bake(ao=0.5, wear=0.5, grime=0.5).save()
