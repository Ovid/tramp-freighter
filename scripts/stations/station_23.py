"""Station 23, Struve 2398: two sliced blocks on one long girder, one lit and the other almost dark. One unit is 25 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(23)
st = Station(
    23,
    name="Struve 2398",
    unit_m=25,
    **SOL,
    pitch=[0.15, 0.17],
    bay=7,
    tile=5.5,
    glow=2.6,
    mats=dict(hull=dict(relief=0.035, double=True)),
    nocast=["lift"],
    star=STARS["M"],
    companion=[66, 1.5, "#ffa860", 17],
    sun=[44, 4],
    view=dict(
        desktop=dict(hang=48, lean=8, roll=-24, fill=0.85, cy=0.48),
        phone=dict(hang=30, lean=0, roll=-22, fill=0.84, cy=0.47),
    ),
)
W = "beam"
st.group(W, 1.9)
CR = hexc("#c4b89f")
X0, X1, N = 6.45, 10.15, 4
STEP = (X1 - X0) / N
D = 4.3
s_ = st.part("slice", texel=2.6)
sec = lambda x, w: [(x, y, z) for _, y, z in chamfer_ring(w, w, 0.22)]
s_.loft(
    [sec(0.10, D - 0.24), sec(0.18, D), sec(STEP - 0.10, D), sec(STEP, D - 0.20)],
    lambda i, j: (PALE if j % 2 else CR) if i == 1 else STEEL,
)
s_.loft([sec(-0.03, D - 0.62), sec(0.12, D - 0.62)], NEAR_BLACK, caps=(False, False))
for a in range(4):  # sunken window band on each side, and buttresses at its ends
    m = RX(90 * a)
    s_.box((0.53, 0, D / 2 + 0.004), (0.34, D * 0.84, 0.02), NEAR_BLACK, m)
    for y in (-D * 0.44, D * 0.44):
        s_.box((0.51, y, D / 2 + 0.03), (0.80, 0.16, 0.10), STEEL, m)
DARKSIDE = 1
for b in range(2):
    m = RZ(180 * b)
    for k in range(
        N
    )[
        ::-1
    ]:  # the outermost first: the first copy is the one that is shaded, and its floor is the only one in the open
        t = (
            (1.0 + 0.04 * (k % 2),) * 3
            if b != DARKSIDE
            else [(0.74, 0.74, 0.74), (0.62, 0.64, 0.66), (0.80, 0.77, 0.70), (0.60, 0.60, 0.60)][k]
        )
        st.put("slice", m @ T(X0 + STEP * k, 0, 0), W, t)
        deck_row(
            st,
            m,
            X0 + STEP * k + 0.53,
            D + 0.03,
            D + 0.03,
            0.27,
            W,
            share=0.82,
            lit=lambda q, k=k, b=b: b != DARKSIDE or (k, q) in ((1, 0), (2, 3)),
        )
    for _ in range(22 if b == DARKSIDE else 5):
        k, a = r_.randrange(N), r_.randrange(4)
        at = (
            m
            @ T(X0 + STEP * k + r_.choice((0.24, 0.80)), 0, 0)
            @ RX(90 * a)
            @ T(0, r_.uniform(-1.6, 1.6), D / 2 + 0.01)
        )
        block(
            st,
            at,
            (0.17, r_.uniform(0.4, 1.1), 0.05),
            vary(r_.choice((GRAY, STEEL, hexc("#6d5a4a"))) if b == DARKSIDE else PALE, 0.1, r_),
            W,
            True,
        )
    # the outermost face is the floor, and it is blank but for its ribs
    for y in (-1.3, 0, 1.3):
        block(st, m @ T(X1 + 0.02, y, 0), (0.10, 0.18, D * 0.86), STEEL, W)
    block(st, m @ T(X0 - 0.01, 0, 0), (0.10, D * 0.90, D * 0.90), (hexc("#8c8a80"), CR)[b == 0], W)
    for q in range(4):  # roof plant on the inner face
        block(
            st,
            m @ T(X0 - 0.02, (q % 2 - 0.5) * 2.7 + r_.uniform(-0.2, 0.2), (q // 2 - 0.5) * 2.5),
            (r_.uniform(0.35, 0.8), r_.uniform(0.6, 1.0), r_.uniform(0.6, 1.0)),
            r_.choice((STEEL, GRAY, CR)),
            W,
            True,
        )
    truss(st, m @ Vector((1.35, 0, 0)), m @ Vector((X0, 0, 0)), 1.25, 5, (1, 0.98, 0.94), W, t=0.11)
    rod(st, m @ Vector((1.3, 0, 0)), m @ Vector((X0, 0, 0)), 0.20, GRAY, W)
    for a in (45, 135, 225, 315):  # stays that spread the load at the block
        c = Vector((0, 1.7 * math.cos(math.radians(a)), 1.7 * math.sin(math.radians(a))))
        rod(
            st,
            m @ (Vector((X0, 0, 0)) + c),
            m @ (Vector((X0 - 1.6, 0, 0)) + c * 0.36),
            0.09,
            STEEL,
            W,
        )
    for s in (-1, 1):
        st.lamp(
            m @ T(X1 - 0.1, 0, s * (D / 2 + 0.08)) @ S(0.16),
            W,
            RED_LAMP if b == DARKSIDE else (1.9, 1.5, 0.9),
        )
# Two lift cars run in opposite directions, to keep the balance
car = st.part("lift", texel=0.8)
car.loft([chamfer_ring(0.62, 0.42, 0.08, x) for x in (-0.55, 0.55)], OCHRE)
for x in (-0.3, 0.3):
    car.box((x, 0, -0.26), (0.2, 0.7, 0.14), NEAR_BLACK)
for b in range(2):
    g = f"lift {b}"
    st.group(g, 1.9, slide=[(1, -1)[b] * 3.4, 0, 0], period=70, start=0.2, back=True)
    st.put("lift", RZ(180 * b) @ T(2.1, 0, 0.90), g, small=True)
    st.strip(RZ(180 * b) @ T(2.1, 0, 1.12) @ RY(-90), 0.4, 0.16, g, small=True)
hub(st, "hub", W, 1.75, 1.0, n=6, paint=(CR, PALE, STEEL, NEAR_BLACK), sides=4, bore=0.40)
d = st.part("dock", texel=1.3)
d.lathe(
    [
        (0.66, 0.9, STEEL),
        (0.66, 1.7, CR),
        (1.0, 1.85, STEEL),
        (1.0, 2.25, PALE),
        (0.88, 2.4, STEEL),
        (0.52, 2.4, BRASS),
        (0.46, 2.22, SOOT),
        (0, 2.22, SOOT),
    ],
    18,
)
st.put("dock")
st.put("dock", RX(180))
barge(st.part("barge", texel=0.9))
shuttle(st, T(0, 0, 2.35), "barge", 1.25, small=True)
for i in range(4):
    for s in (0, 180):
        st.lamp(RX(s) @ RZ(90 * i + 45) @ T(0.94, 0, 2.42) @ S(0.11), tint=(1.9, 1.5, 0.9))
st.bake(ao=0.45, wear=0.5, grime=0.4).save()
