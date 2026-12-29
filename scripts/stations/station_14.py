"""Station 14, Lacaille 9352: the ribs of an unfinished ship, floating in a six-sided cage. One unit is 35 m, and the cage lies along X."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(14)
st = Station(
    14,
    name="Lacaille 9352",
    unit_m=35,
    **ERIDANI,
    pitch=[0.13, 0.15],
    bay=5,
    tile=5,
    glow=2.8,
    fillLight=1.7,
    breathe=[7, 0.75],
    mats=dict(
        hull=dict(relief=0.035, double=True),
        steel=dict(double=True),
        grow=dict(emit=3.0, tileMix=0),
    ),
    nocast=["bay", "plate", "cabin", "limb", "knuckle"],
    star=STARS["M"],
    sun=[48, 4],
    view=dict(
        desktop=dict(hang=0, lean=0, roll=-52, fill=0.80, cy=0.48),
        phone=dict(hang=0, lean=0, roll=-60, fill=0.70, cy=0.48),
    ),
)
P = ERIDANI_PAINT
R, X0, X1 = 4.1, -10.0, 10.0
C = lambda x, k, r=R: Vector(
    (x, r * math.cos(math.radians(60 * k + 30)), r * math.sin(math.radians(60 * k + 30)))
)
XS = [X0 + 20 * i / 6 for i in range(7)]
for k in range(6):  # six long girders, with hazard stripes on the corners of the open end
    truss(st, C(X0, k), C(X1, k), 0.62, 9, (1.0, 1.0, 0.98), t=0.12)
fb = st.part("cage bar", texel=1.4)
fb.box((0, 0, 0.5), (0.24, 0.24, 1), P[1], bottom=False)
hb = st.part("hazard bar", texel=1.4)
sq = lambda w, z: [(-w, -w, z), (w, -w, z), (w, w, z), (-w, w, z)]
hb.loft([sq(0.17, i / 10) for i in range(11)], lambda i, j: (HAZARD, HAZARD_DARK)[min(i, 9) % 2])
for n, x in enumerate(XS):
    for k in range(6):
        a, b = C(x, k), C(x, k + 1)
        if n in (0, 6):
            st.put("hazard bar", aim(a.lerp(b, 0.03), a.lerp(b, 0.28)))
            st.put("hazard bar", aim(a.lerp(b, 0.72), a.lerp(b, 0.97)))
            st.put("cage bar", aim(a.lerp(b, 0.28), a.lerp(b, 0.72)) @ S(1.3, 1.3, 1))
        else:
            st.put("cage bar", aim(a, b))
        if n < 6 and (n + k) % 2 == 0:
            rod(st, a, C(XS[n + 1], k + 1), 0.055, STEEL, small=True)
# The unfinished ship: a keel, a crown beam, and ribs in three sizes, like a whale
rb = st.part("rib", texel=1.2)
N = 14
RED = hexc("#9c5a3c")
for i in range(N):
    a0, a1 = [math.radians(-90 + 48 + 264 * (i + e) / N) for e in (0, 1)]
    w = 0.10
    sec_ = lambda a, w0: [
        (x, r * math.cos(a), r * math.sin(a))
        for x, r in ((-w, 1.0), (w, 1.0), (w, 1.0 - w0), (-w, 1.0 - w0))
    ]
    th = lambda i: 0.17 - 0.07 * abs(i / N - 0.5) * 2
    rb.loft(
        [sec_(a0, th(i)), sec_(a1, th(i + 1))],
        lambda q, j: (PALE, RED, PALE, RED)[j % 4],
        caps=(i == 0, i == N - 1),
    )
XR = [-5.6 + 1.02 * i for i in range(12)]
size = lambda x: 3.0 * math.sin(math.pi * min(1, max(0.0, (x + 7.2) / 14.2)) ** 0.85) ** 0.85
for i, x in enumerate(XR):
    s = size(x)
    st.put(
        "rib",
        T(x, 0, 0) @ RX(12) @ S(1.25, s, s * 1.06),
        tint=(1.6, 1.5, 1.4) if i % 4 else (1.7, 1.0, 0.7),
    )
TILT = RX(12)
for a, w in (
    (90, 0.24),
    (45, 0.07),
    (135, 0.07),
    (0, 0.07),
    (180, 0.07),
    (-30, 0.07),
    (210, 0.07),
):  # crown and stringers
    for x0, x1 in zip(XR, XR[1:]):
        if w < 0.1 and r_.random() < 0.22:
            continue
        q = lambda x: (
            TILT
            @ Vector(
                (
                    x,
                    0.99 * size(x) * math.cos(math.radians(a)),
                    1.05 * size(x) * math.sin(math.radians(a)),
                )
            )
        )
        rod(st, q(x0), q(x1), w, STEEL if w < 0.1 else PALE)
for a in (-42, 222):  # the split keel
    q = lambda x: (
        TILT
        @ Vector(
            (
                x,
                0.95 * size(x) * math.cos(math.radians(a)),
                1.02 * size(x) * math.sin(math.radians(a)),
            )
        )
    )
    for x0, x1 in zip(XR, XR[1:]):
        rod(st, q(x0), q(x1), 0.13, PALE)
nose = TILT @ Vector((6.9, 0, -0.2))
for a in range(0, 360, 60):
    x = XR[-1]
    rod(
        st,
        TILT
        @ Vector(
            (x, 0.95 * size(x) * math.cos(math.radians(a)), size(x) * math.sin(math.radians(a)))
        ),
        nose,
        0.09,
        PALE,
    )
for k in range(6):  # clamps reach in from all six sides
    x = (-4.1, 2.0, -1.0, 4.6, -2.6, 3.4)[k]
    s = size(x) * 1.02
    foot = min(XS, key=lambda v: abs(v - x - 0.9))  # on a bar of the cage
    root = C(foot, k).lerp(C(foot, k + 1), 0.5)
    out = Vector((0, root.y, root.z)).normalized()
    machine_arm(
        st,
        [
            root,
            Vector(((x + foot) / 2, 0, 0)) + out * (s + 0.45),
            Vector((x, 0, 0)) + out * (s + 0.12),
        ],
        0.42,
        OCHRE,
    )
# Hull plates strapped flat to the girders all the way round, some still in primer
pl = st.part("plate", texel=1.5)
arch = [(y, 0.10 * (1 - 4 * y * y)) for y in (-0.5, -0.17, 0.17, 0.5)]
pl.loft(
    [[(-0.5, y, z), (0.5, y, z), (0.5, y, z + 0.05), (-0.5, y, z + 0.05)] for y, z in arch], MID
)
for i in range(22):
    k, n = i % 6, r_.randrange(6)
    if k == 2:  # the side toward the camera stays open, to show the ribs
        continue
    a, b = C(XS[n] + r_.uniform(0.9, 2.4), k), C(0, k + 1)
    b.x = a.x
    t = r_.choice((0.18, 0.82))
    if i in (13, 21):  # or they would run through plates 1 and 9
        t = 1 - t
    m = a.lerp(b, t)
    out = Vector((0, a.y + b.y, a.z + b.z)).normalized()
    c = r_.choice((hexc("#9c4f33"), hexc("#9c4f33"), GRAY, STONE, PALE))
    st.put(
        "plate",
        Matrix.Translation(m + out * 0.30)
        @ RX(60 * k + 60 - 90)
        @ S(r_.uniform(1.3, 2.2), r_.uniform(1.0, 1.5), 1),
        tint=to(vary(c, 0.1, r_)),
        small=i % 2 == 1,
    )
# Cabins and lamps, fixed to all sides alike, and facing every way
cabin(st.part("cabin", texel=1.3), 1.9, 0.9, 0.72, hexc("#8f918a"), r_)
for i, (x, k) in enumerate(
    ((-8.2, 0), (-6.4, 2), (-8.0, 4), (7.8, 1), (6.2, 3), (8.2, 5), (0.2, 0), (-0.6, 3))
):
    a = C(x, k)
    out = Vector((0, a.y, a.z)).normalized()
    m = Matrix.Translation(a + out * 0.30) @ RX(60 * k + 30 - 90)
    st.put("cabin", m)
    for s in (-1, 1):
        st.strip(m @ T(0, s * 0.455, 0.42) @ RZ(90 * s), 1.2, 0.17)
for i in range(18):
    k, x = i % 6, XS[1 + (i + 2 * (i // 6)) % 5]
    a = C(x, k)
    st.lamp(
        Matrix.Translation(a * 0.90 + Vector((a.x * 0.1, 0, 0))) @ S(0.20), tint=(1.95, 0.85, 0.2)
    )
# One welding arc, just clear of a rib, where no girder or plate hides it from the opening view, and high among them, with a few straight sparks
at = TILT @ Vector(
    (
        XR[5] + 0.30,
        0.93 * size(XR[5]) * math.cos(math.radians(110)),
        0.98 * size(XR[5]) * math.sin(math.radians(110)),
    )
)
arc = st.part("arc", "grow", texel=0.4)
arc.lathe(
    [
        (0, -0.13, (0.62, 0.80, 1.0)),
        (0.11, -0.06, (0.62, 0.80, 1.0)),
        (0.11, 0.06, (0.62, 0.80, 1.0)),
        (0, 0.13, (0.62, 0.80, 1.0)),
    ],
    7,
)
st.put("arc", Matrix.Translation(at) @ S(1.6))
for i in range(7):
    d = Vector((r_.gauss(0, 1), r_.gauss(0, 1), r_.gauss(0, 1))).normalized()
    st.put(
        "arc",
        aim(at + d * r_.uniform(0.35, 0.7), at + d * r_.uniform(0.8, 1.2)) @ S(0.09, 0.09, 1),
        small=True,
    )
machine_arm(
    st,
    [C(XR[5] + 1.3, 1), at + Vector((0.3, 1.2, 0.9)), at + Vector((0.09, 0.36, 0.27))],
    0.30,
    STEEL,
)
# One arm rides along a girder, between two bars of the cage. It carries a plate a short way, and stops
st.group("drift plate", 0, (5.7, 0, 0), slide=[-1.7, 0, 0], period=90, start=0.2, back=True)
st.put("plate", T(0, -2.4, 2.0) @ RX(40) @ S(1.5, 1.2, 1), "drift plate", to(hexc("#9c4f33")), True)
machine_arm(
    st,
    [C(0, 2, R - 0.35), (0.9, -2.7, 3.1), (0.1, -2.45, 2.15)],
    0.34,
    STEEL,
    "drift plate",
    True,
)
for k in (4, 5):  # loops of loose cable, on girders that no moving arm rides
    cb = st.part(f"cable {k}", "steel", texel=0.4)
    q = [
        C(8.5 - 0.9 * i, k) * 1.0
        + Vector(
            (
                0,
                0.5 * math.sin(i * 1.3) - C(0, k).y * 0.16,
                0.7 * math.cos(i * 1.7) - C(0, k).z * 0.16,
            )
        )
        for i in range(9)
    ]
    arc_tube(cb, q, 0.05, 4, SOOT)
    st.put(f"cable {k}", small=True)
# At the open end, two short tubes stick out from the cage's corners
d = st.part("dock", texel=1.0)
round_dock(d, 0.50, 1.6, 16, P[1], P[0])
barge(st.part("barge", texel=0.9))
tug(st.part("tug", texel=0.9), OCHRE)
for k, ship, s in ((1, "tug", 1.7), (3, "barge", 1.7)):
    m = Matrix.Translation(C(X1, k, R + 0.15)) @ RY(90)
    st.put("dock", m)
    shuttle(st, m @ T(0, 0, 1.55), ship, s)
    st.lamp(m @ T(0.42, 0.42, 1.5) @ S(0.16), tint=(1.95, 0.85, 0.2))
for k in (0, 2, 4, 5):
    st.lamp(Matrix.Translation(C(X1 + 0.25, k)) @ S(0.20), tint=RED_LAMP)
st.bake(ao=0.35, wear=0.45, wear_col=(0.5, 0.5, 0.47), grime=0.45).save()
