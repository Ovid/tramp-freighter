"""Station 16, L 789-6: three fat drums on three arms, one of them shabby. One unit is 20 m."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

r_ = random.Random(16)
st = Station(
    16,
    name="L 789-6",
    unit_m=20,
    **SOL,
    pitch=[0.14, 0.17],
    bay=6,
    tile=6,
    glow=2.5,
    mats=dict(hull=dict(relief=0.035, double=True)),
    star=dict(**STARS["M"]) | dict(size=0.7),
    companion=[[46.6, 3.2, "#ffc080", 20], [66, 1.5, "#ff9a58", 14]],
    sun=[44, 4],
    view=dict(
        desktop=dict(hang=52, lean=0, roll=-64, fill=0.80, cy=0.48),
        phone=dict(hang=22, lean=0, roll=-124, fill=0.66, cy=0.47),
    ),
)
W = "drums"
st.group(W, 2)
CR = hexc("#c4b89f")
R, L0, L1 = 2.7, 5.35, 9.5
# A sixth of a drum. Its axis is the arm, and Z runs outward to the lowest floor, which has no windows
p = st.part("drum", texel=2.6)
p.plain = "scaled"  # or the first one's shadows would show on every copy
B = [L0 + 1.15, L0 + 2.45]  # the two sunken bands
prof = [
    (0.75, L0 - 0.25, STEEL),
    (1.25, L0 - 0.20, STEEL),
    (1.35, L0 + 0.02, STEEL),
    (2.25, L0 + 0.06, PALE),
    (R - 0.05, L0 + 0.30, STEEL),
    (R, L0 + 0.36, CR),
]
for z in B:
    prof += [
        (R, z - 0.30, CR),
        (R + 0.06, z - 0.27, PALE),
        (R + 0.06, z - 0.20, PALE),
        (R - 0.10, z - 0.19, STEEL),
        (R - 0.10, z + 0.19, NEAR_BLACK),
        (R + 0.06, z + 0.20, STEEL),
        (R + 0.06, z + 0.27, PALE),
        (R, z + 0.30, PALE),
    ]
prof += [
    (R, L1 - 0.50, CR),
    (R + 0.09, L1 - 0.46, STEEL),
    (R + 0.09, L1 - 0.12, STEEL),
    (R - 0.14, L1, STEEL),
    (R * 0.62, L1, CR),
    (R * 0.60, L1 - 0.07, NEAR_BLACK),
    (R * 0.56, L1 - 0.07, NEAR_BLACK),
    (R * 0.54, L1, STEEL),
    (0, L1, PALE),
]
p.lathe(prof, 4, -30, 30)
for a in (-22.5, 7.5):
    p.box((R + 0.03, 0, (B[1] + L1) / 2 - 0.1), (0.10, 0.16, L1 - B[1] - 0.75), STEEL, RZ(a))
    p.box((1.8, 0, L1 + 0.02), (1.5, 0.12, 0.07), STEEL, RZ(a))
sp = st.part("arm", texel=2.0)
spoke(sp, 1.7, 5.3, 1.25, 1.15, foot=1.5, c=CR, trim=STEEL, rings=4, lane=ORANGE)
OUT = RY(90)
SHABBY = 0
for i in range(3):
    m = RZ(120 * i) @ OUT
    for k in range(6):
        t = (1.12 + 0.04 * ((i + k) % 3),) * 3
        if i == SHABBY:
            t = [
                (0.80, 0.76, 0.68),
                (0.50, 0.53, 0.56),
                (0.72, 0.70, 0.64),
                (0.72, 0.36, 0.23),
                (0.78, 0.74, 0.66),
                (0.54, 0.56, 0.57),
            ][k]
        st.put("drum", m @ RZ(60 * k), W, t)
    for b, z in enumerate(B):
        for k in range(24):
            if i == SHABBY and r_.random() < 0.4:
                continue
            q = (
                m
                @ RZ(15 * k + 7.5)
                @ T((R - 0.10) * math.cos(math.radians(7.5)) + 0.012, 0, z)
                @ RX(180)
            )
            st.strip(q, 0.66, 0.27, W)
    n = 34 if i == SHABBY else 4
    for _ in range(n):  # plates in primer
        z = r_.choice((L0 + 0.62, L0 + 1.80, L0 + 3.25))
        c = (
            r_.choice((GRAY, hexc("#8f4f33"), GRAY, hexc("#6d4636"), hexc("#8b8d88")))
            if i == SHABBY
            else PALE
        )
        at = (
            m
            @ RZ(15 * r_.randrange(24) + 7.5)
            @ T(R * math.cos(math.radians(7.5)) + 0.01, 0, z + r_.uniform(-0.08, 0.08))
        )
        block(
            st,
            at,
            (0.05, r_.uniform(0.40, 0.68), r_.uniform(0.35, 0.62)),
            vary(c, 0.12, r_),
            W,
            True,
        )
    for k in range(3):  # vents on the roof
        block(
            st,
            m @ RZ(120 * k + 20) @ T(1.85, 0, L0 - 0.02),
            (0.5, 0.7, 0.35),
            (STEEL, GRAY)[k % 2],
            W,
            True,
        )
for i in range(3):
    m = RZ(120 * i)
    st.put("arm", m, W, (0.82, 0.78, 0.72) if i == SHABBY else (1, 1, 1))
    spoke_windows(st, m, 2.3, 4.9, 1.25, 1.15, 4, W, tall=0.13)
    for s in (-1, 1):
        st.lamp(m @ T(L1 - 0.25, 0, s * (R + 0.14)) @ S(0.14), W, RED_LAMP, beacon=True)
hub(st, "hub", W, 2.2, 1.25, n=6, paint=(CR, PALE, STEEL, NEAR_BLACK), sides=4)
# Still: a short tube on the axle, with a round dock on its end, clear of the arms
d = st.part("dock", texel=1.4)
d.lathe(
    [
        (0.72, 1.05, STEEL),
        (0.72, 1.35, ORANGE),
        (0.72, 1.55, CR),
        (0.72, 2.9, CR),
        (1.0, 3.0, STEEL),
        (1.0, 3.45, PALE),
        (0.88, 3.6, STEEL),
        (0.52, 3.6, BRASS),
        (0.46, 3.42, SOOT),
        (0, 3.42, SOOT),
    ],
    18,
)
st.put("dock")
b = st.part("dock back", texel=0.7)
round_dock(b, 0.85, 0.8, 14)
st.put("dock back", RX(180) @ T(0, 0, 1.1))
barge(st.part("barge", texel=1.0))
shuttle(st, T(0, 0, 3.55), "barge", 2.3)
for i in range(4):
    st.lamp(RZ(90 * i + 45) @ T(0.94, 0, 3.62) @ S(0.11), tint=(1.9, 1.5, 0.9))
st.bake(ao=0.5, wear=0.5, grime=0.4).save()
