"""Station 75, Altair: old fuel tanks standing like organ pipes on the inside of a wheel. One unit is 15 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(75)
st = Station(
    75,
    name="Altair",
    unit_m=15,
    **OUTER,
    pitch=[0.17, 0.20],
    bay=5,
    tile=5,
    glow=3.0,
    fillLight=0.8,
    mats=dict(hull=dict(relief=0.045), tank=dict(relief=0.03)),
    nocast=["ring frame", "ring keel", "seal", "tank hoop"],
    star=dict(**STARS["A"], flat=0.8),
    sun=[50, 4],
    view=dict(
        desktop=dict(hang=44, lean=0, roll=-36, fill=0.80, cy=0.47),
        phone=dict(hang=34, lean=0, roll=-36, fill=0.70, cy=0.49),
    ),
)
W = "ring"
st.group(W, 2)
PL = hexc("#9d947c")
rim(
    st,
    "ring",
    W,
    10.0,
    0.95,
    3.0,
    n=36,
    chords=1,
    paint=(PL, hexc("#aea58c"), STEEL, NEAR_BLACK),
    window=(0.30, 0.66),
    tint=lambda i: (
        to(vary(r_.choice(SALVAGE), 0.12, r_), PL)
        if (i * 5) % 7 < 3
        else (0.95 + 0.05 * (i % 3),) * 3
    ),
    keels=1,
)
for n in ("ring", "ring frame", "ring keel"):
    st.parts[n].plain = True  # or the first one's shadows would show on every copy
# Twenty-eight tanks: one shell in seven heights, graded from short to tall and back again, in two matching groups
R0 = 0.50
body = st.part("tank", "tank", texel=1.8)
body.plain = "scaled"  # or the first one's shadows would show on every copy
body.cyl(R0, R0, 0, 1, 12, MID, caps=(False, False))
dome_ = st.part("tank end", "tank", texel=1.2)
dome_.lathe(
    [
        (R0, 0, MID),
        (R0 * 0.88, R0 * 0.42, MID),
        (R0 * 0.55, R0 * 0.72, MID),
        (0.13, R0 * 0.84, MID),
        (0.13, R0 * 1.08, NEAR_BLACK),
        (0, R0 * 1.08, NEAR_BLACK),
    ],
    12,
)
hoop = st.part("tank hoop", "tank", texel=0.7)
band(hoop, R0, 0.11, 0.045, 12, MID)
seal = st.part("seal", "steel", texel=0.6)
seal.lathe([(R0 * 1.5, -0.06, STEEL), (R0 * 1.45, 0.07, NEAR_BLACK), (R0 * 1.0, 0.13, STEEL)], 12)
H = [0.82, 1.15, 1.52, 1.93, 2.34, 2.75, 3.07]
FADE = [
    hexc(c) for c in ("#7f7d57", "#a68a50", "#8c5a45", "#83857e", "#a99c7e", "#6c7466", "#94683f")
]
for g in (0, 180):
    for k in range(14):
        h = H[k] if k < 7 else H[13 - k]
        a = g + (k - 6.5) * 7.6
        c = to(vary(FADE[(k * 3 + (2 if g else 0)) % 7], 0.12, r_))
        w = min(
            1, 0.125 * (9.04 - h)
        )  # the tops crowd together toward the hub, so tall tanks are thin
        m = stand(a, 9.04, 0) @ S(w, w, 1)
        st.put("tank", m @ S(1, 1, h), W, c)
        st.put("tank end", m @ T(0, 0, h), W, tuple(v * 0.93 for v in c))
        for j in range(max(1, round(h / 1.25))):
            st.put(
                "tank hoop",
                m @ T(0, 0, h * (j + 0.6) / max(1, round(h / 1.25))),
                W,
                to(r_.choice((STEEL, FADE[(k + j) % 7]))),
            )
        st.put("seal", m, W, small=True)
        if (k + (g > 0)) % 3 == 0:  # an odd plate, rewelded
            block(
                st,
                m @ RZ(r_.uniform(0, 360)) @ T(R0 * 0.97, 0, h * r_.uniform(0.3, 0.7)),
                (0.07, 0.36, r_.uniform(0.3, 0.6)),
                vary(r_.choice(FADE), 0.15, r_),
                W,
                True,
            )
        if k % 2 == 0:
            for s in (-1, 1):
                st.lamp(stand(a + 3.8, 8.98, s * 0.78) @ S(0.12), W, (1.75, 0.92, 0.26), True)
sp = st.part("spoke", texel=1.5)
spoke(sp, 0.95, 9.05, 0.42, 0.46, c=PL, trim=STEEL, rings=6, foot=2.0, flare=0.08)
for i in range(2):
    st.put("spoke", RZ(180 * i + 90), W)
    spoke_windows(st, RZ(180 * i + 90), 2.2, 8.0, 0.42, 0.46, 5, W)
hub(st, "hub", W, 1.15, 0.85, n=6, paint=(PL, STONE, STEEL, NEAR_BLACK), sides=3)
for i in range(14):  # plant on the bare parts of the roof
    a = r_.choice((90, 270)) + r_.uniform(-32, 32)
    if abs(a % 180 - 90) > 6:
        block(
            st,
            stand(a, 8.93, r_.uniform(-0.8, 0.8)),
            (r_.uniform(0.3, 0.8), r_.uniform(0.3, 0.9), r_.uniform(0.25, 0.5)),
            r_.choice(SALVAGE),
            W,
            True,
        )
patches(st, W, 9.2, 9.95, 1.51, 14, SALVAGE, r=r_, size=(0.3, 0.7))
# Still: a small collar with one tug, and the turret behind the hub
d = st.part("dock", texel=1.2)
d.lathe(
    [
        (0.50, 0.75, STEEL),
        (0.50, 1.3, GRAY),
        (0.88, 1.45, STEEL),
        (0.88, 1.8, PL),
        (0.76, 1.92, STEEL),
        (0.42, 1.92, NEAR_BLACK),
        (0.38, 1.75, SOOT),
        (0, 1.75, SOOT),
    ],
    16,
)
st.put("dock")
b = st.part("turret base", texel=0.8)
b.lathe(
    [
        (0.50, 0.75, STEEL),
        (0.50, 1.35, GRAY),
        (0.72, 1.45, STEEL),
        (0.72, 1.65, NEAR_BLACK),
        (0, 1.65, STEEL),
    ],
    14,
)
st.put("turret base", RX(180))
turret(st.part("turret", texel=0.7))
st.put("turret", RX(180) @ T(0, 0, 1.65) @ RZ(70) @ S(1.15))
tug(st.part("tug", texel=0.8), OLIVE)
shuttle(st, T(0, 0, 1.85), "tug", 2.0, small=True)
st.lamp(RZ(35) @ T(0.80, 0, 1.96) @ S(0.13), tint=BLUE_LAMP)
st.lamp(RZ(215) @ T(0.80, 0, 1.96) @ S(0.10), tint=(1.7, 0.9, 0.3))
st.bake(ao=0.5, wear=0.55, grime=0.55).save()
