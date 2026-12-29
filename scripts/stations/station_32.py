"""Station 32, L 372-58: a still asteroid with a spinning garden and window inside. One unit is 50 m. The window is at +Z."""

import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

st = Station(
    32,
    name="L 372-58",
    noshadow=["rock"],
    nocast=["tree"],
    back="#4a4236",
    unit_m=50,
    lamp="#f2b34a",
    dark=0.1,
    pitch=[0.055, 0.075],
    bay=30,
    tile=4,
    glow=2.0,
    mats=dict(
        rock=dict(scale=3.4, relief=0.05, tileMix=0.75),
        garden=dict(tileMix=0),
        dark=dict(relief=0.02),
    ),
    star=dict(disc="#ffa050", light="#ff9650", power=0.8, spots=1),
    sun=[48, 4],
    axis=dict(color="#ffdca0", power=0.92),
    view=dict(
        desktop=dict(hang=80, lean=-25, roll=0, fill=0.70, cy=0.47),
        phone=dict(hang=80, lean=-17, roll=0, fill=0.665, cy=0.485),
    ),
)
FLOOR, DEPTH, CUT = 4.5, 5.6, 5.65  # any deeper, and the spinning part passes two thirds of its width
st.group("drum", 2)
D = "drum"
rad, back, Z = egg(18, 13, CUT, 13, random.Random(11), 7.0)
rock = st.part("rock", "rock", texel=0.55)
st.pits = rad.pits
rock_skin(rock, rad, back, Z, 4.8, 1080)
st.put("rock")
B = Z - 0.35 - DEPTH  # the drum's far end

# Still parts: a frame of dark plate on the rock, and the port on the axle
frame = st.part("frame", "dark", texel=1.0)
frame.lathe(
    [
        (5.02, -0.1, DARK),
        (5.02, 0.10, DARK),
        (4.96, 0.15, STEEL),
        (4.70, 0.15, DARK),
        (4.62, 0.05, STEEL),
        (4.62, -0.62, SOOT),
        (4.52, -0.62, SOOT),  # a still ledge under the lip, or the gap shows the sky behind the rock
    ],
    5,
    0,
    30,
)
[st.put("frame", T(0, 0, Z) @ RZ(30 * i)) for i in range(12)]
port = st.part("port", "brass", texel=1.2)
round_dock(port, 0.62, 0.55, 24, BRASS, STEEL)
port.lathe([(0.62, -0.5, DARK), (0.62, 0, DARK)], 24)
st.put("port", T(0, 0, Z))
tug(st.part("launch", texel=0.7), DARK)
st.put("launch", T(0, 0, Z + 0.86) @ RZ(20) @ S(0.72), tint=(1.05, 1, 0.92))
for i in range(6):
    st.lamp(T(0, 0, Z + 0.50) @ RZ(60 * i) @ T(0.56, 0, 0.05) @ S(0.045), tint=(1.9, 1.15, 0.36))

# The window turns with the drum, so that no airtight seal has to slide at the rim's 47 m/s.
# Its hoop and collar stand clear of the still frame and port
hoop = st.part("hoop", "steel", texel=0.6)
band(hoop, 4.46, 0.45, 0.10, 5, STEEL, 0, 30, free=True)
collar = st.part("collar", "brass", texel=1.2)
band(collar, 0.66, 0.16, 0.09, 3, BRASS, 0, 30, free=True)
rib = st.part("rib", "brass", texel=0.5)
rib.box((2.6, 0, 0), (3.8, 0.062, 0.10), BRASS)
for n, r in (("ring", 2.0), ("ring2", 3.35)):
    band(st.part(n, "brass", texel=0.5), r, 0.09, 0.055, 4, BRASS, 0, 30, free=True)
gl = st.part("glass", "glass")
gl.lathe([(4.5, 0, BRASS), (0.7, 0, BRASS)], 4, 0, 30, down=False)
for i in range(12):
    st.put("hoop", T(0, 0, Z - 0.135) @ RZ(30 * i), D)
    st.put("collar", T(0, 0, Z + 0.02) @ RZ(30 * i), D)
    st.put("rib", T(0, 0, Z + 0.02) @ RZ(30 * i + 15), D)
    st.put("ring", T(0, 0, Z + 0.02) @ RZ(30 * i), D)
    st.put("ring2", T(0, 0, Z + 0.02) @ RZ(30 * i), D)
    st.put("glass", T(0, 0, Z - 0.03) @ RZ(30 * i), D)

# The rest of the drum: a steel lip, eight strips of garden, terraces at the far end, and the villa
lip = st.part("lip", "steel", texel=0.6)
lip.lathe(
    [
        (4.58, Z - 0.55, STEEL),
        (4.58, Z - 0.35, STEEL),
        (4.36, Z - 0.35, STEEL),
        (4.36, Z - 0.50, STEEL),
        (FLOOR, Z - 0.55, STEEL),
    ],
    6,
    0,
    45,
)
[st.put("lip", RZ(45 * i), D) for i in range(8)]
two = [landscape(512, 304, s, zoom=0.5) for s in (21, 22)]
st.paint_strip(np.concatenate([p for p, _ in two], 1))  # u runs along the axle, v round the drum
for k in (0, 1):
    arc_strip(
        st.part(f"land{k}", "land"),
        FLOOR,
        B,
        Z - 0.4,
        45,
        4,
        inward=True,
        painted=(k / 2, k / 2 + 0.499),
    )
for i in range(8):
    st.put(
        f"land{i % 2}",
        RZ(45 * i),
        D,
        (
            (1, 1, 1),
            (1.10, 1.02, 0.84),
            (0.86, 0.96, 0.90),
            (1.04, 1.05, 0.92),
            (0.95, 0.92, 0.86),
            (0.90, 1.0, 0.84),
            (1.08, 1.0, 0.90),
            (0.92, 0.98, 0.98),
        )[i],
    )
end = st.part("terrace", "garden", texel=1.2)
G1, G2, W1 = hexc("#5d7040"), hexc("#7b8449"), hexc("#6f6757")
end.lathe(
    [
        (FLOOR + 0.05, B + 1.05, G1),
        (4.12, B + 1.05, W1),
        (4.12, B + 0.72, G2),
        (3.62, B + 0.72, W1),
        (3.62, B + 0.42, G1),
        (3.05, B + 0.42, W1),
        (3.05, B + 0.20, G2),
        (2.4, B + 0.20, W1),
        (2.4, B + 0.05, STONE),
        (1.3, B + 0.05, SOOT),
        (1.25, B + 0.22, NEAR_BLACK),
        (0.5, B + 0.22, DARK),
        (0.5, B + 0.8, BRASS),
        (0, B + 0.8, BRASS),
    ],
    6,
    0,
    45,
)
[st.put("terrace", RZ(45 * i), D) for i in range(8)]
spoke = st.part("arch", "garden", texel=0.4)
spoke.box((1.85, 0, B + 0.13), (1.1, 0.10, 0.16), W1)
for i in range(12):
    st.put("arch", RZ(30 * i), D)
for i in range(36):  # rooms behind the terraces, their floors outward
    st.strip(RZ(10 * i) @ T(4.29, 0, B + 1.055) @ RY(-90), 0.42, 0.11, D)
    st.strip(RZ(10 * i + 5) @ T(3.84, 0, B + 0.725) @ RY(-90), 0.34, 0.10, D)
tube = st.part("tube", "lamp")
tube.cyl(0.075, 0.075, B + 0.8, Z - 0.5, 10, (1, 1, 1), caps=(False, False))
st.put("tube", None, D, (1.99, 1.62, 0.98))
cuff = st.part("cuff", "brass", texel=0.4)
cuff.plain = "scaled"  # or the first one's shadows would show on every copy
cuff.cyl(0.15, 0.15, -0.09, 0.09, 10, BRASS)
[st.put("cuff", T(0, 0, B + 0.8 + 1.15 * i), D) for i in range(5)]
tree(st.part("tree", "garden", texel=0.5))
VA, VZ = 172, Z - 2.2


def near_villa(a, z):
    return abs((a - VA + 180) % 360 - 180) < 16 and -0.7 < z - VZ < 1.3


count = 0
while count < 300:
    k, u, v = random.randrange(8), random.random(), random.random()
    a, z = 45 * (k + v - 0.5), B + 1.2 + (DEPTH - 1.7) * u
    if two[k % 2][1][
        int((1 - v) * 303), int((1.2 + (DEPTH - 1.7) * u) / (DEPTH - 0.05) * 511)
    ] < random.choice((0.5, 0.5, 0.5, -1 if random.random() < 0.12 else 0.5)) or near_villa(a, z):
        continue
    s = random.uniform(0.15, 0.30)
    st.put(
        "tree",
        stand(a, FLOOR + 0.01, z)
        @ RZ(random.uniform(0, 72))
        @ S(s * random.uniform(0.8, 1.2), s, s * random.uniform(0.8, 1.3)),
        D,
        (lambda k: (k * random.uniform(0.9, 1.3), k, k * 0.9))(random.uniform(0.75, 1.3)),
        True,
    )
    count += 1
house = st.part("villa", "garden", texel=2.2)
AXLE = (FLOOR - 0.02) / 1.4  # how far above the villa the axle is, in the villa's own units
villa(house, AXLE)
V = stand(VA, FLOOR - 0.02, VZ) @ S(1.4)
deepest = max((V @ Vector(v)).to_2d().length for v in house.v)
assert deepest < FLOOR + 0.06, (
    f"the villa is sunk {(deepest - FLOOR) * 50:.1f} m into the curved ground"
)
st.put("villa", V, D, (1.5, 1.45, 1.32))
for i in range(17):  # a dark wood behind the house, so that its pale walls stand out
    st.put(
        "tree",
        V
        @ round_floor((i - 8) * 0.105, AXLE)
        @ T(-0.55 - 0.22 * (i % 2), 0, 0)
        @ S(0.22, 0.22, random.uniform(0.24, 0.34)),
        D,
        (0.7, 0.8, 0.7),
    )
for i in range(6):
    st.put(
        "tree",
        V @ round_floor((i - 2.5) * 0.26, AXLE) @ T(0.62, 0, 0) @ S(0.09, 0.09, 0.2),
        D,
        (0.8, 0.9, 0.8),
    )
st.strip(V @ T(0.187, 0, 0.18), 0.44, 0.15, D)
st.strip(
    V @ round_floor(0.44, AXLE) @ T(0.127, 0, 0.145), 0.32, 0.075, D
)  # the other wing stays dark
st.bake(ao=0.6, wear=0.3, wear_col=(0.46, 0.42, 0.34), grime=0.25).save()
