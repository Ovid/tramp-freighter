"""Station 56, G158-27: 48 frosted tanks in a square scaffold, one of them burst. One unit is 20 m. The burst corner is at (+X, -Y, +Z)."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(56)
st = Station(
    56,
    name="G158-27",
    unit_m=20,
    **{**OUTER, "dark": 0.6},
    pitch=[0.17, 0.2],
    bay=5,
    tile=5,
    glow=2.6,
    fillLight=1.6,
    breathe=[8, 0.9],
    mats=dict(
        hull=dict(relief=0.035, double=True),
        tank=dict(tileMix=0.35),
        grow=dict(emit=2.4, tileMix=0),
        steel=dict(double=True),
    ),
    nocast=["bay", "rod", "drop", "cabin"],
    nofit=[
        "bay",
        "cabin",
        "dock",
        "turret",
        "tug",
        "lamp",
        "strip",
    ],  # the boom may run out of the frame
    star=STARS["M"],
    sun=[44, -2],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=-50, el=11, fill=0.60, cy=0.48),
        phone=dict(hang=0, lean=0, roll=-48, el=9, fill=0.56, cy=0.50),
    ),
)
G, R = 3.0, 1.28
NX, NY, NZ = 4, 4, 3
at = lambda i, j, k: Vector(((i - 1.5) * G, (j - 1.5) * G, (k - 1) * G))
FROST, WHITE = hexc("#cfd6d6"), hexc("#e6eaea")
ta = st.part("tank", "tank", texel=1.3)
prof = [(R * math.sin(math.radians(a)), -R * math.cos(math.radians(a))) for a in (0.01, 38, 74)]
prof += [(R + 0.05, -0.08), (R + 0.05, 0.08)] + [(r, -z) for r, z in prof[::-1]]
ta.lathe(
    [(r, z, hexc("#a9a08c") if i == 3 else (FROST, WHITE)[i % 2]) for i, (r, z) in enumerate(prof)],
    10,
)
ta.plain = True
ta.cyl(0.24, 0.20, 0, 0.16, 6, hexc("#8d9088"), T(0, 0, R - 0.03), (False, True))
for i in range(NX):
    for j in range(NY):
        for k in range(NZ):
            if (i, j, k) == (3, 0, 2):
                continue
            t = r_.uniform(0.88, 1.06)
            st.put(
                "tank",
                Matrix.Translation(at(i, j, k)) @ RX(90 * r_.randrange(4)) @ RZ(r_.uniform(0, 30)),
                tint=(t, t, t * r_.uniform(0.98, 1.03)),
            )
            if i == 3 or j == 0:  # a blue lamp on each valve that shows
                n = Vector((1, 0, 0)) if i == 3 else Vector((0, -1, 0))
                st.lamp(
                    facing(at(i, j, k) + n * (R + 0.06) + Vector((0, 0, 0.0)), n) @ S(0.17),
                    tint=BLUE_LAMP,
                )
# The burst tank: a scorched bowl, and torn plates that curl outward
B = at(3, 0, 2)
OUT = Vector((1, -1, 0.9)).normalized()
bm_ = facing(B, OUT)
CH, SO, EDGE = hexc("#2f2a27"), hexc("#171514"), hexc("#b0683c")
bo = st.part("burst", texel=1.1)
bo.lathe(
    [
        (R * math.sin(math.radians(a)), -R * math.cos(math.radians(a)), CH)
        for a in (0.01, 25, 50, 75, 88)
    ],
    14,
)
bo.lathe(
    [
        (
            0.96 * R * math.sin(math.radians(a)),
            -0.96 * R * math.cos(math.radians(a)),
            hexc("#5a3626") if a < 40 else SO,
        )
        for a in (88, 75, 50, 25, 0.01)
    ],
    14,
)
for i in range(9):
    a = 40 * i + r_.uniform(-7, 7)
    L, w = r_.uniform(1.5, 2.7), r_.uniform(0.38, 0.50)
    curl = r_.uniform(75, 150)
    rows = []
    x, z, d = R * 0.99, 0.0, r_.uniform(70, 88)
    for s in range(5):
        k = w * (1 - (s / 4) ** 2 * r_.uniform(0.75, 1.0))
        rows.append([(x, -k, z), (x, k, z)])
        d -= curl / 4
        x += math.cos(math.radians(d)) * L / 4
        z += math.sin(math.radians(d)) * L / 4
    for s in range(4):
        (p0, p1), (p2, p3) = rows[s], rows[s + 1]
        c = (CH, CH, vary(hexc("#4b3c33"), 0.1, r_), EDGE)[s]
        bo.face([p0, p1, p3, p2], c, RZ(a))
        lift = lambda q: (q[0] - 0.045, q[1] * 0.97, q[2] - 0.02)
        bo.face([lift(p2), lift(p3), lift(p1), lift(p0)], (SO, SO, CH, EDGE)[s], RZ(a))
st.put("burst", bm_)
# The scaffold, in worn primer colours. It is torn away round the burst corner
PRIMER = [hexc(c) for c in ("#a4522f", "#8c4a30", "#b0803a", "#6f7466", "#9a5a3a", "#7c4430")]
X, Y, Z = [(-n / 2 * G, n / 2 * G) for n in (NX, NY, NZ)]
gx = [X[0] + G * i for i in range(NX + 1)]
gz = [Z[0] + G * i for i in range(NZ + 1)]
near = lambda p: p.x > G * 1.2 and p.y < -G * 1.2 and p.z > G * 0.6
beam_ = st.part("scaffold", "steel", texel=0.9)
beam_.box((0, 0, 0.5), (0.20, 0.20, 1), MID, bottom=False)


def pole(a, b, small=False):
    a, b = Vector(a), Vector(b)
    if near(a.lerp(b, 0.5)):
        return
    st.put("scaffold", aim(a, b), tint=to(vary(r_.choice(PRIMER), 0.12, r_)), small=small)


for i in range(5):
    for j in range(5):
        for k in range(3):
            pole((gx[i], gx[j], gz[k]), (gx[i], gx[j], gz[k + 1]), 0 < i < 4 and 0 < j < 4)
for i in range(5):
    for k in range(4):
        hid = 0 < i < 4 and 0 < k < 3
        for n in range(4):
            pole((gx[n], gx[i], gz[k]), (gx[n + 1], gx[i], gz[k]), hid)
            pole((gx[i], gx[n], gz[k]), (gx[i], gx[n + 1], gz[k]), hid)
C0 = Vector((X[1], Y[0], Z[1]))
for a, d in (
    (C0 - Vector((G, 0, 0)), Vector((0.75, -0.35, 0.35))),
    (C0 + Vector((0, G, 0)), Vector((0.35, -0.75, 0.25))),
    (C0 - Vector((0, 0, G)), Vector((0.3, -0.35, 0.8))),
):  # torn, bent ends
    st.put("scaffold", aim(a, a + d * 1.2), tint=to(CH))
    st.put(
        "scaffold", aim(a + d * 1.2, a + d * 1.2 + Vector((d.y, d.x * -1, d.z)) * 0.9), tint=to(CH)
    )
for k in range(3):  # flat braces on the outside
    for n in range(4):
        if (k + n) % 2 == 0:
            rod(st, (gx[n], Y[0], gz[k]), (gx[n + 1], Y[0], gz[k + 1]), 0.05, RUST) if not (
                n == 3 and k == 2
            ) else None
            rod(st, (X[1], gx[n], gz[k]), (X[1], gx[n + 1], gz[k + 1]), 0.05, RUST) if not (
                n == 0 and k == 2
            ) else None
# The crawl tunnel bends twice on its way through, and leaves by a long, caged boom
CABIN = hexc("#847d6a")
cabin(st.part("cabin", texel=1.3), 2.4, 0.75, 0.75, CABIN, r_)
path = [
    Vector((X[0] - 0.6, 0, gz[1])),
    Vector((0, 0, gz[1])),
    Vector((0, 0, gz[2])),
    Vector((X[1] + 15.0, 0, gz[2])),
]
path = [Vector((-G, p.x, p.z)) for p in path]
for a, b in zip(path, path[1:]):
    n = max(1, round((b - a).length / 2.4))
    if b.y > X[1] + 1:
        n = 9
    for i in range(n):
        p = a.lerp(b, (i + 0.5) / n)
        L = (b - a).length / n
        m = facing(p, b - a) @ RY(-90) @ RX(-90) @ S(L / 2.4 * 0.98, 1, 1) @ T(0, 0, -0.37)
        st.put("cabin", m, tint=to(vary(r_.choice((OLIVE, RUST, STONE, OLIVE)), 0.1, r_), CABIN))
        if b.y > X[1] + 1 and i in (4, 7):
            st.strip(m @ T(0, -0.38, 0.42) @ RZ(-90), 0.9, 0.17)
for i in range(9):  # the cage round the boom
    truss(
        st,
        (-G, X[1] + 1.65 * i, gz[2]),
        (-G, X[1] + 1.65 * (i + 1), gz[2]),
        1.5,
        1,
        (0.95, 0.75, 0.6),
        t=0.10,
    )
block(
    st, T(-G, X[1] + 14.93, gz[2]), (1.65, 0.2, 1.65), RUST
)  # closes the cage, and holds the dock
end = Vector((-G, X[1] + 15.0, gz[2]))
m = facing(end, (0, 1, 0))
d = st.part("dock", texel=1.0)
round_dock(d, 0.72, 0.8, 18, hexc("#8a7a5c"), RUST)
st.put("dock", m)
st.lamp(m @ T(0.70, 0.35, 0.85) @ S(0.26), tint=(1.95, 0.95, 0.25))
turret(st.part("turret", texel=0.7))
st.put("turret", T(end.x, end.y - 1.0, end.z + 0.80) @ S(1.1))
tug(st.part("tug", texel=0.8), RUST)
shuttle(st, m @ T(0, 0, 0.8), "tug", 1.9)
# One valve lamp fades slowly. Drops and scraps hang near the burst tank, and hardly drift
v = st.part("valve", "grow", texel=0.4)
v.box((0, 0, 0), (0.34, 0.34, 0.34), (0.55, 0.78, 1.0))
st.put("valve", Matrix.Translation(at(2, 0, 2) + Vector((0, -R - 0.12, 0))))
st.group(
    "drift drops",
    0,
    tuple(B + OUT * 2.6),
    slide=[0.3, -0.25, 0.2],
    period=140,
    start=0.2,
    back=True,
)
dr = st.part("drop", "tank", texel=0.4)
dr.lathe([(0.001, -1, WHITE), (0.8, -0.6, WHITE), (0.8, 0.6, WHITE), (0.001, 1, WHITE)], 6)
for i in range(16):
    m = T(*[r_.gauss(0, 0.95) for _ in range(3)])
    if i % 3:
        st.put("drop", m @ S(r_.uniform(0.05, 0.13)), "drift drops", (0.75, 0.9, 1.05), True)
    else:
        block(
            st,
            m @ RX(r_.uniform(0, 360)) @ RY(r_.uniform(0, 360)),
            (r_.uniform(0.2, 0.5), r_.uniform(0.15, 0.35), 0.03),
            CH,
            "drift drops",
            True,
        )
st.bake(ao=0.5, wear=0.6, grime=0.5).save()
