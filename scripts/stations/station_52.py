"""Station 52, LP 731-58: one fat ring of patched fabric under a net of ropes. One unit is 15 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(52)
st = Station(
    52,
    name="LP 731-58",
    unit_m=15,
    **CENTAURI,
    pitch=[0.1, 0.1],
    bay=6,
    tile=5,
    glow=2,
    mats=dict(
        fabric=dict(tileMix=0.18, relief=0.02, double=True), grow=dict(emit=0.42, tileMix=0.2)
    ),
    nocast=["net", "patch"],
    fillLight=1.5,
    star=STARS["late"],
    sun=[48, 4],
    view=dict(
        desktop=dict(hang=38, lean=0, roll=28, fill=0.80, cy=0.47),
        phone=dict(hang=26, lean=0, roll=28, fill=0.80, cy=0.48),
    ),
)
W = "ring"
st.group(W, 1.5)
CLOTH, WARM = hexc("#c9b894"), hexc("#bfa470")
MID_R, TUBE = 8.75, 2.12


def tube_r(
    t, b
):  # t runs along a section from rope to rope, and b round the tube, where 0 is outward
    puff = 1 - 0.075 * abs(2 * t - 1) ** 2.4
    return TUBE * puff * (1 + 0.045 * max(0, math.cos(b)))


def at(t, b, lift=0.0):
    a, r = math.radians(15 * (t - 0.5)), tube_r(t, b) + lift
    x = MID_R + r * math.cos(b)
    return Vector((x * math.cos(a), x * math.sin(a), r * math.sin(b)))


N = 16


def cloth(p, col):
    p.loft(
        [[tuple(at(i / 4, math.tau * j / N)) for j in range(N)] for i in range(5)],
        col,
        caps=(False, False),
    )


cloth(st.part("cloth", "fabric", texel=1.6), CLOTH)
cloth(st.part("lampshade", "grow", texel=1.2), (0.60, 0.70, 0.24))
for n in ("cloth", "lampshade"):
    st.parts[n].plain = True  # or the first one's shadows would show on every copy
# The net: a hoop between sections, ropes along the ring, and the diagonals that tie them
net = st.part("net", "fabric", texel=0.6)
rope = hexc("#6e5c42")


def line(a, b_, w=0.035, n=3):
    pts = [(a[0] + (b_[0] - a[0]) * k / n, a[1] + (b_[1] - a[1]) * k / n) for k in range(n + 1)]
    v = [at(t, b, 0.02) for t, b in pts]
    q = [at(t, b, 0.05) for t, b in pts]
    for i in range(n):
        d = (v[i + 1] - v[i]).normalized()
        o = d.cross((q[i] - v[i]).normalized()) * w
        net.face([tuple(v[i] + o), tuple(v[i + 1] + o), tuple(q[i + 1]), tuple(q[i])], rope)
        net.face([tuple(q[i]), tuple(q[i + 1]), tuple(v[i + 1] - o), tuple(v[i] - o)], rope)


for j in range(8):
    b = math.tau * j / 8
    line((0, b), (1, b), n=4)
    line((0, b), (1, b + math.tau / 8), 0.024, 4)
hoop = [
    [tuple(at(0.5 + e, math.tau * j / N, h) - (at(0.5, 0) - at(0, 0)) * 0) for j in range(N)]
    for e, h in ((-0.018, -0.02), (0, 0.07), (0.018, -0.02))
]
hp = st.part("hoop", "fabric", texel=0.6)
hr = lambda b, lift: TUBE * 0.925 * (1 + 0.045 * max(0, math.cos(b))) + lift
hp.loft(
    [
        [
            (lambda x: (x * math.cos(e), x * math.sin(e), hr(b, h) * math.sin(b)))(
                MID_R + hr(b, h) * math.cos(b)
            )
            for b in (math.tau * j / N for j in range(N))
        ]
        for e, h in ((-0.009, -0.03), (0, 0.09), (0.009, -0.03))
    ],
    rope,
    caps=(False, False),
)
GREEN = {1, 2, 3, 13, 14, 15}
fade = [(1, 1, 1), (0.94, 0.86, 0.70), (1.06, 1.03, 0.98), (0.90, 0.84, 0.74), (1.02, 0.95, 0.82)]
for i in range(24):
    st.put(
        "lampshade" if i in GREEN else "cloth",
        RZ(15 * i),
        W,
        (0.95 + 0.08 * (i % 3),) * 3 if i in GREEN else fade[(i * 7) % 5],
    )
    st.put("net", RZ(15 * i), W)
    st.put("hoop", RZ(15 * i + 7.5), W)
# Hundreds of patches, each sewn on by somebody
pt = st.part("patch", "fabric", texel=0.6)
pt.box((0, 0, 0.03), (1, 1, 0.06), MID, taper=0.94, bottom=False)
pt.plain = True
cols = [
    hexc(c)
    for c in (
        "#d8caa8",
        "#a98f5e",
        "#c2a77a",
        "#8f8a6c",
        "#b98a5c",
        "#d2c39c",
        "#9a7750",
        "#b5b39a",
        "#7d8060",
    )
]
count = 0
while count < 330:
    i, t, b = r_.randrange(24), r_.uniform(0.12, 0.88), r_.uniform(0, math.tau)
    if i in GREEN and count % 7:
        continue
    p0, e = at(t, b, -0.012), 0.02
    n = (at(t, b + e) - at(t, b)).cross(at(t + e, b) - at(t, b)).normalized()
    out = Vector(
        (
            math.cos(b) * math.cos(math.radians(15 * (t - 0.5))),
            math.cos(b) * math.sin(math.radians(15 * (t - 0.5))),
            math.sin(b),
        )
    )
    n = out if n.length < 0.5 else (n if n.dot(out) > 0 else -n)
    w, l = r_.uniform(0.28, 0.62), r_.uniform(0.28, 0.62)
    st.put(
        "patch",
        RZ(15 * i) @ facing(p0, n, r_.choice((0, 0, 90, 8, -6))) @ S(w, l, 1),
        W,
        to(vary(r_.choice(cols), 0.1, r_), k=0.95),
    )
    count += 1
# Four thin cables to a very small hub
for i in range(4):
    for s in (-1, 1):
        rod(
            st,
            RZ(90 * i + 7.5) @ Vector((0.55, 0, 0.45 * s)),
            RZ(90 * i + 7.5) @ Vector((6.72, 0, 0.35 * s)),
            0.045,
            PALE,
            W,
        )
    block(st, RZ(90 * i + 7.5) @ T(6.70, 0, 0), (0.16, 0.5, 1.1), STEEL, W)
hub(st, "hub", W, 0.85, 0.72, n=4, paint=CENTAURI_PAINT, sides=4, window=False)
d = st.part("dock", texel=1.0)
round_dock(d, 0.46, 0.9, 16, PALE, OCHRE)
st.put("dock", T(0, 0, 0.55))
st.put("dock", RX(180) @ T(0, 0, 0.55) @ S(1, 1, 0.5))
boat(st.part("boat", texel=1.0), CREAM, OLIVE)
shuttle(st, T(0, 0, 1.35), "boat", 1.3, small=True)
for i in range(4):
    st.lamp(RZ(90 * i + 50) @ T(0.42, 0, 1.36) @ S(0.075), tint=(1.8, 1.2, 0.5))
    st.lamp(RZ(90 * i + 7.5) @ T(6.58, 0, 0.62) @ S(0.10), W, (1.6, 1.1, 0.35))
st.lamp(RX(180) @ T(0, 0, 1.05) @ S(0.09), tint=RED_LAMP)
st.bake(ao=0.7, wear=0.15, grime=0.35).save()
