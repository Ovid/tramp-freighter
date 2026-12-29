"""Station 49, van Maanen's Star: a three-fingered claw that hangs on to a broken piece of a planet. One unit is 25 m. The rock is at -X."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(49)
st = Station(
    49,
    name="van Maanen's Star",
    unit_m=25,
    **ERIDANI,
    pitch=[0.15, 0.18],
    bay=5,
    tile=5,
    glow=2.8,
    fillLight=1.5,
    belt=dict(pole=[0.25, 0.93, 0.27], color="#c9a877", power=0.03, width=0.05),
    mats=dict(
        rock=dict(tileMix=0.7, relief=0.05),
        grow=dict(emit=0.22, tileMix=0.5),
        hull=dict(relief=0.035, double=True),
        steel=dict(double=True),
    ),
    nocast=["bay", "bundle a", "bundle b", "vein"],
    star=STARS["cool"],
    sun=[48, 4],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=-24, fill=0.80, cy=0.48),
        phone=dict(hang=0, lean=0, roll=-34, fill=0.70, cy=0.50),
    ),
)
P = ERIDANI_PAINT
# The rock: a jagged, broken piece, with veins of bright metal that run on from facet to facet
ROCK_AT = Vector((-5.6, 0, 0))
pts = []
for i in range(38):
    d = Vector((r_.gauss(0, 1), r_.gauss(0, 1), r_.gauss(0, 1))).normalized()
    k = r_.choice((5.0, 5.4, 6.0, 6.6))
    pts.append(Vector((d.x * k * 0.95, d.y * k * 0.92, d.z * k * 1.04)))
pts = [p for p in pts if p.x < 3.6] + [
    Vector((3.7, y, z)) for y, z in ((-2.6, -1.8), (2.4, -2.4), (0.4, 3.0), (-2.2, 1.9), (2.6, 1.4))
]
rock = st.part("rock", "rock", texel=0.42)
crag(rock, pts, hexc("#4a443d"), hexc("#7d766b"), 0.05, r_, sharp=20)
for i in range(5):  # broken blocks that jut out of it, so that it looks torn off and not cut
    d = pts[(i * 5) % len(pts)]
    b = [
        d * 0.80
        + Vector((r_.uniform(-1, 1), r_.uniform(-1, 1), r_.uniform(-1, 1))) * r_.uniform(0.9, 1.7)
        for _ in range(8)
    ]
    if max(p.x for p in b) < 3.9:
        crag(rock, b, hexc("#3f3a35"), hexc("#7d766b"), 0.04, r_, sharp=20)
st.put("rock", Matrix.Translation(ROCK_AT))
ve = st.part("vein", "grow", texel=0.25)
GOLD = [hexc(c) for c in ("#e9d9a8", "#d8c08a", "#efe8d2", "#c9a86a")]
planes = [
    (
        Vector((r_.gauss(0, 1), r_.gauss(0, 1), r_.gauss(0, 1))).normalized(),
        r_.uniform(-2.6, 2.6),
        r_.uniform(0, 6),
        r_.uniform(0.10, 0.26),
    )
    for _ in range(4)
]
planes += [
    (Vector((0.55, 0.1, -0.8)).normalized(), 0.8, 1.0, 0.34),
    (Vector((0.7, 0.2, 0.65)).normalized(), 1.0, 3.0, 0.24),
]
for f in list(rock.f):
    q = [Vector(rock.v[i]) for i in f]
    if len(q) != 3:  # the painted ridges are quads
        continue
    nn = (q[1] - q[0]).cross(q[2] - q[0]).normalized()
    for n, d, ph, w in planes:
        g = [
            n.dot(p) - d + 0.7 * math.sin(p.x * 0.8 + ph) + 0.5 * math.sin(p.z * 1.1 + ph * 2)
            for p in q
        ]
        cross = [
            q[i].lerp(q[(i + 1) % 3], g[i] / (g[i] - g[(i + 1) % 3]))
            for i in range(3)
            if g[i] * g[(i + 1) % 3] < 0
        ]
        if len(cross) != 2 or (cross[1] - cross[0]).length < 0.15:
            continue
        a, b = [p + nn * 0.03 for p in cross]
        s = nn.cross((b - a).normalized())
        k = lambda p: (
            w * (0.35 + 0.65 * abs(math.sin(p.x * 1.7 + p.z * 1.3 + ph)))
        )  # swells and pinches, the same on both sides of a ridge
        u, v = s * k(a) / 2, s * k(b) / 2
        ve.face([tuple(p) for p in (a - u, b - v, b + v, a + u)], vary(r_.choice(GOLD), 0.12, r_))
st.put("vein", Matrix.Translation(ROCK_AT))
# The platform: a square, open frame, alike on all four sides
X0, X1, H = 3.6, 5.6, 3.3
q = lambda x, k, h=H: Vector((x, h * (1, 1, -1, -1)[k % 4], h * (1, -1, -1, 1)[k % 4]))
for x in (X0, X1):
    for k in range(4):
        truss(st, q(x, k), q(x, k + 1), 0.60, 7, (1, 1, 0.98), t=0.12)
for k in range(4):
    truss(st, q(X0, k), q(X1, k), 0.60, 2, (1, 1, 0.98))
    rod(st, q(X0, k), q(X1, k + 1), 0.08, STEEL)
    truss(st, q(X1, k, H), q(X1, k, 0.55), 0.45, 5, (0.9, 0.9, 0.88))
    m = RX(90 * k)  # nets of rubble cover all four sides
    for i in range(5):
        for j in range(2):
            s = r_.uniform(1.15, 1.5)
            n = "bundle " + "ab"[(i + j + k) % 2]
            if n not in st.parts:
                bundle(
                    st.part(n, texel=0.6), r_, (hexc("#57514a"), hexc("#6b5a48"))[n == "bundle b"]
                )
            st.put(
                n,
                m
                @ T(
                    X0 + 0.5 + 1.1 * j, -2.5 + 1.25 * i + r_.uniform(-0.1, 0.1), H + 0.30 + s * 0.28
                )
                @ RX(r_.uniform(0, 360))
                @ RZ(r_.uniform(0, 360))
                @ S(s),
                tint=(r_.uniform(0.85, 1.3),) * 3,
                small=(i + j) % 2 == 1,
            )
cabin(st.part("cabin", texel=1.3), 2.0, 1.0, 0.85, hexc("#8f918a"), r_)
for k in range(4):  # cabins round the middle, each facing its own way
    m = RX(90 * k) @ T(X1 - 0.7, 0, 0.55)
    st.put("cabin", m)
    for s in (-1, 1):
        st.strip(m @ T(0, s * 0.505, 0.5) @ RZ(90 * s), 1.4, 0.2)
block(st, T(X1 - 0.7, 0, 0), (2.4, 1.1, 1.1), P[2])
# Three jointed fingers that dig into the rock
hz = st.part("hazard cuff", texel=1.0)
hz.plain = "scaled"  # or the first one's shadows would show on every copy
sq = lambda w, z: [(-w, -w, z), (w, -w, z), (w, w, z), (-w, w, z)]
hz.loft(
    [sq(0.5, (i - 2.5) * 0.2) for i in range(6)], lambda i, j: (HAZARD, HAZARD_DARK)[min(i, 4) % 2]
)
for n, a in enumerate((96, 216, 336)):
    u = Vector((0, math.cos(math.radians(a)), math.sin(math.radians(a))))
    root = Vector((X0 + 0.2, 0, 0)) + u * 2.7
    p = [
        root,
        Vector((1.9, 0, 0)) + u * 6.0,
        Vector((-2.4, 0, 0)) + u * 7.1,
        ROCK_AT + Vector((1.0, 0, 0)) + u * 4.7,
    ]
    machine_arm(st, p, 1.05, OCHRE)
    for i in (0, 1):
        m = aim(p[i], p[i + 1])
        L = (p[i + 1] - p[i]).length
        for t in (0.24, 0.80):
            k = 1.05 * (1 - 0.35 * i / 3) * (1 - 0.28 * t) * 1.12
            st.put("hazard cuff", m @ T(0, 0, t) @ S(k, k, 0.75 / L))
    d = (p[3] - p[2]).normalized()  # the claw's point
    c_ = st.part(f"point {n}", texel=0.6) if n == 0 else None
    if c_:
        c_.loft([chamfer(1, 1, 0, 0.25), chamfer(0.16, 0.16, 1, 0.25)], STEEL)
    st.put("point 0", aim(p[3] - d * 0.2, p[3] + d * 1.5) @ S(0.72, 0.72, 1))
    for i in (1, 2):
        st.lamp(facing(p[i] + u * (0.95, 0.83)[i - 1], u) @ S(0.26), tint=(1.95, 0.85, 0.2))
    if n == 0:  # one lamp moves slowly along a finger
        s0, s1 = [p[1].lerp(p[2], t) + u * 0.6 for t in (0.36, 0.66)]  # between the hazard cuffs
        st.group("drift lamp", 0, tuple(s0), slide=list(s1 - s0), period=60, start=0.1, back=True)
        st.lamp(S(0.30), "drift lamp", (1.95, 0.85, 0.2))
for k in range(4):
    st.lamp(Matrix.Translation(q(X0 - 0.35, k)) @ S(0.24), tint=(1.95, 0.85, 0.2))
    st.lamp(Matrix.Translation(q(X1 + 0.35, k)) @ S(0.20), tint=RED_LAMP)
# On the back, a tube that points straight away from the rock, with one ore barge
d = st.part("dock", texel=1.0)
round_dock(d, 0.60, 2.6, 18, P[1], P[0])
barge(st.part("barge", texel=1.0))
m = T(X1 + 0.1, 0, 0) @ RY(90)
st.put("dock", m)
shuttle(st, m @ T(0, 0, 2.55), "barge", 2.4)
for s in (-1, 1):
    st.lamp(m @ T(s * 0.62, 0, 2.5) @ S(0.18), tint=(1.95, 0.85, 0.2))
# A few chips hang near the claw, almost still
st.group("drift chips", 0, (0.6, 0, 0), slide=[-0.25, 0.1, 0.15], period=120, start=0.2, back=True)
ch = st.part("chip", "rock", texel=0.8)
crag(
    ch,
    [Vector((r_.uniform(-1, 1), r_.uniform(-0.7, 0.7), r_.uniform(-0.6, 0.6))) for _ in range(8)],
    hexc("#4f4941"),
    None,
    0,
    r_,
)
for i in range(9):
    st.put(
        "chip",
        T(r_.uniform(-1.2, 1.0), r_.uniform(-4, 4), r_.uniform(-4, 4))
        @ RX(r_.uniform(0, 360))
        @ RZ(r_.uniform(0, 360))
        @ S(r_.uniform(0.14, 0.36)),
        "drift chips",
        small=True,
    )
st.bake(ao=0.45, wear=0.45, grime=0.45).save()
