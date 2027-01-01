#!/usr/bin/env python3
"""Writes heroes.json (hero stats plus PLACEHOLDER models made of simple shapes) and menu_stage.json (the hall).

Units are metres, Y is up and a hero faces +Z (so the hero's right hand is at +X).
Final models (FBX) replace the "Model" lists; see docs/ASSETS.md.
"""
import json
import math
import pathlib

DATA = pathlib.Path(__file__).resolve().parent.parent / "client/Assets/HeroKingdom/Resources/HK/Data"


class Model:
    def __init__(self):
        self.parts = []

    def pivot(self, name, pos, parent=None, rot=None):
        self._add(Name=name, Parent=parent, Shape="pivot", Pos=pos, Rot=rot)
        return name

    def box(self, parent, pos, size, color, rot=None, metal=0, glow=0):
        self._add(Name=f"p{len(self.parts)}", Parent=parent, Shape="box", Pos=pos, Size=size, Rot=rot,
                  Color=color, Metal=metal, Glow=glow)

    def lathe(self, parent, pos, profile, color, sides=10, rot=None, size=None, metal=0, glow=0):
        self._add(Name=f"p{len(self.parts)}", Parent=parent, Shape="lathe", Pos=pos, Profile=profile, Sides=sides,
                  Rot=rot, Size=size, Color=color, Metal=metal, Glow=glow)

    def ball(self, parent, pos, r, color, size=None, metal=0, glow=0, sides=10):
        profile = [[0, -r], [r * .7, -r * .7], [r, 0], [r * .7, r * .7], [0, r]]
        self.lathe(parent, pos, profile, color, sides=sides, size=size, metal=metal, glow=glow)

    def _add(self, **kw):
        self.parts.append({k: v for k, v in kw.items() if v not in (None, 0)})


def face(m, skin, eye, glow=0):
    m.ball("head", [0, .13, 0], .15, skin, size=[.92, 1.1, 1], sides=12)
    for x in (-.052, .052):
        m.box("head", [x, .15, .137], [.034, .022, .02], eye, glow=glow)


def skeleton(m, shoulder=.33, shoulder_y=.47, left=None, right=None):
    m.pivot("hips", [0, .92, 0])
    m.pivot("legL", [-.13, 0, 0], "hips")
    m.pivot("legR", [.13, 0, 0], "hips", [0, 8, 0])
    m.pivot("torso", [0, .05, 0], "hips")
    m.pivot("head", [0, .62, 0], "torso")
    m.pivot("armL", [-shoulder, shoulder_y, 0], "torso", left or [0, 0, -12])
    m.pivot("armR", [shoulder, shoulder_y, 0], "torso", right or [0, 0, 12])
    m.pivot("foreL", [0, -.28, 0], "armL", [-25, 0, 0])
    m.pivot("foreR", [0, -.28, 0], "armR", [-25, 0, 0])
    m.pivot("cape", [0, .5, -.16], "torso", [8, 0, 0])


def warrior():
    m = Model()
    steel, dark, gold, red, skin = "#8E9BB5", "#39435C", "#D9A441", "#8C1F2F", "#D9A07A"
    skeleton(m, .38, .45, left=[0, 0, -16], right=[-8, 0, 20])
    for s, leg in ((-1, "legL"), (1, "legR")):
        m.lathe(leg, [0, -.45, 0], [[.09, 0], [.12, .25], [.14, .45]], dark)
        m.lathe(leg, [0, -.86, 0], [[.11, 0], [.09, .12], [.13, .4], [.1, .46]], steel, metal=.7)
        m.ball(leg, [0, -.42, .08], .075, gold, metal=.8)
        m.box(leg, [0, -.87, .07], [.18, .1, .32], steel, metal=.7)
    m.lathe("hips", [0, -.24, 0], [[.27, 0], [.22, .28]], red, sides=8)
    m.box("hips", [0, -.14, .2], [.16, .34, .04], gold, rot=[-10, 0, 0], metal=.7)
    m.lathe("torso", [0, -.06, 0], [[.2, 0], [.21, .12], [.31, .4], [.27, .52], [.1, .6]], steel, sides=8,
            size=[1, 1, .78], metal=.7)
    m.lathe("torso", [0, -.06, 0], [[.225, 0], [.225, .07]], gold, sides=8, size=[1, 1, .82], metal=.8)
    m.box("torso", [0, .3, .235], [.1, .1, .05], "#58C7FF", rot=[0, 0, 45], glow=1.2)
    for s, arm, fore in ((-1, "armL", "foreL"), (1, "armR", "foreR")):
        m.lathe(arm, [0, -.3, 0], [[.075, 0], [.09, .3]], dark)
        m.lathe(arm, [.02 * s, -.09, 0], [[.19, 0], [.2, .07], [.13, .19], [0, .22]], steel, sides=8, metal=.7)
        m.lathe(arm, [.02 * s, -.11, 0], [[.2, 0], [.205, .04]], gold, sides=8, metal=.8)
        m.lathe(arm, [.07 * s, .1, 0], [[.045, 0], [0, .17]], gold, sides=6, rot=[0, 0, -28 * s], metal=.8)
        m.lathe(fore, [0, -.27, 0], [[.07, 0], [.105, .22], [.09, .28]], steel, metal=.7)
        m.ball(fore, [0, -.32, 0], .08, dark)
    face(m, skin, "#58C7FF", .9)
    m.lathe("head", [0, .12, -.015], [[.175, 0], [.185, .1], [.13, .22], [0, .27]], steel, sides=10, metal=.7)
    m.box("head", [0, .16, .165], [.035, .2, .03], gold, metal=.8)
    m.lathe("head", [0, .11, -.015], [[.18, 0], [.19, .04]], gold, sides=10, metal=.8)
    m.box("head", [0, .02, .09], [.2, .1, .12], steel, metal=.7)
    for s in (-1, 1):
        m.lathe("head", [.16 * s, .24, 0], [[.045, 0], [.03, .13], [0, .26]], "#E9DDC2", sides=6, rot=[0, 0, -42 * s])
    for i, (w, y) in enumerate(((.5, -.2), (.6, -.55), (.68, -.9))):
        m.box("cape", [0, y, -.03 - .03 * i], [w, .38, .03], red, rot=[4 * i, 0, 0])
    sword = m.pivot("weapon", [0, -.32, .02], "foreR", [45, 0, -35])
    m.lathe(sword, [0, -.2, 0], [[.03, 0], [.03, .36]], "#4A2C1C", sides=6)
    m.ball(sword, [0, -.24, 0], .055, gold, metal=.8)
    m.box(sword, [0, .18, 0], [.38, .07, .09], gold, metal=.8)
    m.box(sword, [0, .68, 0], [.15, .95, .035], "#C9D6EA", metal=.9)
    m.box(sword, [0, .66, 0], [.035, .85, .045], "#58C7FF", glow=1)
    m.lathe(sword, [0, 1.155, 0], [[.106, 0], [0, .2]], "#C9D6EA", sides=4, size=[1, 1, .24], metal=.9)
    return m.parts


def mage():
    m = Model()
    robe, dark, gold, ice, skin = "#4B2C86", "#241A4A", "#E0B04B", "#7FE3FF", "#E8BFA0"
    skeleton(m, .27, .44, left=[-38, 0, -14], right=[-42, 0, 16])
    m.lathe("hips", [0, -.9, 0], [[.44, 0], [.36, .25], [.24, .65], [.17, .95]], robe, sides=10)
    m.lathe("hips", [0, -.9, 0], [[.452, 0], [.43, .07]], gold, sides=10, metal=.7)
    m.box("hips", [0, -.45, .262], [.16, .92, .03], dark, rot=[-15, 0, 0])
    m.box("hips", [0, -.45, .282], [.05, .9, .02], gold, rot=[-15, 0, 0], metal=.7)
    m.lathe("torso", [0, -.02, 0], [[.17, 0], [.15, .1], [.23, .36], [.2, .48], [.08, .57]], robe, size=[1, 1, .8])
    m.lathe("torso", [0, -.02, 0], [[.18, 0], [.18, .07]], gold, size=[1, 1, .85], metal=.7)
    m.lathe("torso", [0, .36, 0], [[.3, 0], [.26, .08], [.11, .2]], dark, sides=8, size=[1, 1, .85])
    m.box("torso", [0, .4, .245], [.08, .08, .05], ice, rot=[0, 0, 45], glow=1.4)
    for arm, fore in (("armL", "foreL"), ("armR", "foreR")):
        m.lathe(arm, [0, -.3, 0], [[.07, 0], [.08, .3]], robe)
        m.lathe(fore, [0, -.27, 0], [[.15, 0], [.07, .28]], robe, sides=8)
        m.lathe(fore, [0, -.28, 0], [[.158, 0], [.15, .04]], gold, sides=8, metal=.7)
        m.ball(fore, [0, -.31, 0], .06, skin)
    face(m, skin, "#3B2A6B")
    m.lathe("head", [0, -.2, -.09], [[.14, 0], [.19, .25], [.17, .42], [0, .47]], "#E9E4F5", sides=10, size=[1, 1, .68])
    m.lathe("head", [0, .22, -.02], [[.36, 0], [.35, .03], [.17, .06]], dark, sides=12, rot=[-8, 0, 0])
    m.lathe("head", [0, .27, -.03], [[.18, 0], [.17, .07]], gold, sides=12, rot=[-8, 0, 0], metal=.7)
    m.lathe("head", [0, .31, -.035], [[.17, 0], [.11, .2], [.07, .36]], robe, sides=10, rot=[-10, 0, 0])
    m.lathe("head", [0, .655, -.1], [[.07, 0], [0, .24]], robe, sides=10, rot=[-48, 0, 0])
    for i, (w, y) in enumerate(((.4, -.2), (.52, -.58), (.62, -.96))):
        m.box("cape", [0, y, -.05 - .05 * i], [w, .42, .025], dark, rot=[5 * i, 0, 0])
    staff = m.pivot("weapon", [0, -.31, 0], "foreR", [67, 0, -16])
    m.lathe(staff, [0, -.95, 0], [[.025, 0], [.03, 1.75]], "#6B4630", sides=6)
    m.lathe(staff, [0, .74, 0], [[.03, 0], [.075, .08], [.05, .14]], gold, sides=6, metal=.8)
    for s in (-1, 1):
        m.lathe(staff, [.05 * s, .86, 0], [[.025, 0], [.03, .14], [0, .3]], gold, sides=5, rot=[0, 0, -24 * s], metal=.8)
    m.ball(staff, [0, 1.02, 0], .095, ice, glow=2.2)
    m.pivot("orb", [0, -.48, .06], "foreL")
    m.lathe("orb", [0, 0, 0], [[0, -.12], [.07, 0], [0, .12]], ice, sides=6, glow=2)
    return m.parts


def archer():
    m = Model()
    green, leather, dark, gold, skin = "#2F6B4F", "#7A4B2A", "#2B2F33", "#C9A24A", "#C98F66"
    skeleton(m, .27, .44, left=[-48, 0, -24], right=[10, 0, 16])
    for leg in ("legL", "legR"):
        m.lathe(leg, [0, -.45, 0], [[.075, 0], [.11, .45]], dark)
        m.lathe(leg, [0, -.86, 0], [[.075, 0], [.07, .15], [.1, .42], [.115, .45]], leather)
        m.lathe(leg, [0, -.46, 0], [[.12, 0], [.118, .05]], gold, metal=.6)
        m.box(leg, [0, -.875, .06], [.13, .08, .27], leather)
    for i, x in enumerate((-.15, 0, .15)):
        m.box("hips", [x, -.16, .14 - .02 * (i != 1)], [.14, .36 if i != 1 else .44, .03], green, rot=[-10, 0, 5 * (i - 1)])
    m.lathe("hips", [0, -.2, -.02], [[.21, 0], [.17, .24]], green, sides=8)
    m.lathe("torso", [0, -.04, 0], [[.17, 0], [.15, .12], [.23, .38], [.19, .5], [.08, .58]], leather, sides=8, size=[1, 1, .78])
    m.lathe("torso", [0, -.05, 0], [[.185, 0], [.185, .07]], dark, sides=8, size=[1, 1, .85])
    m.box("torso", [0, -.015, .16], [.09, .08, .03], gold, metal=.7)
    m.box("torso", [0, .24, .178], [.06, .52, .025], dark, rot=[-6, 0, 38])
    for arm, fore in (("armL", "foreL"), ("armR", "foreR")):
        m.lathe(arm, [0, -.3, 0], [[.06, 0], [.075, .3]], green)
        m.lathe(fore, [0, -.27, 0], [[.055, 0], [.08, .2], [.07, .28]], leather)
        m.ball(fore, [0, -.31, 0], .06, skin)
    m.lathe("armL", [-.02, -.07, 0], [[.14, 0], [.13, .08], [0, .17]], leather, sides=6)
    face(m, skin, "#2F6B4F")
    m.lathe("head", [0, -.12, -.045], [[.22, 0], [.17, .1], [.19, .28], [.13, .42], [0, .47]], green, sides=10, rot=[-8, 0, 0])
    m.lathe("head", [0, .28, -.1], [[.1, 0], [0, .24]], green, sides=8, rot=[-70, 0, 0])
    m.lathe("torso", [0, .4, 0], [[.27, 0], [.24, .08], [.12, .17]], green, sides=8, size=[1, 1, .85])
    for i, (w, y) in enumerate(((.36, -.2), (.44, -.52))):
        m.box("cape", [0, y, -.03 - .04 * i], [w, .36, .025], green, rot=[6 * i, 0, 0])
    m.pivot("quiver", [.1, .28, -.24], "torso", [0, 0, -24])
    m.lathe("quiver", [0, -.3, 0], [[.06, 0], [.085, .55]], leather, sides=8)
    m.lathe("quiver", [0, .2, 0], [[.092, 0], [.092, .05]], gold, sides=8, metal=.6)
    for x, z in ((-.03, 0), (.03, .02), (0, -.035)):
        m.box("quiver", [x, .33, z], [.012, .2, .012], "#D8C7A0")
        m.box("quiver", [x, .4, z], [.045, .1, .012], "#E8EDF2")
    bow = m.pivot("weapon", [0, -.31, 0], "foreL", [73, 0, 20])
    m.lathe(bow, [0, -.12, 0], [[.028, 0], [.028, .24]], dark, sides=6)
    for s in (-1, 1):
        m.box(bow, [0, .25 * s, -.03], [.04, .3, .045], "#8A5A2E", rot=[-14 * s, 0, 0])
        m.box(bow, [0, .51 * s, -.135], [.034, .28, .035], "#8A5A2E", rot=[-32 * s, 0, 0])
        m.box(bow, [0, .66 * s, -.2], [.045, .08, .05], gold, rot=[-10 * s, 0, 0], metal=.7)
    m.box(bow, [0, 0, -.215], [.008, 1.3, .008], "#CFE9FF", glow=.5)
    return m.parts


HEROES = [
    dict(Id="aldric", Class="Warrior", Rarity="Epic", Attack=142, Defense=118, Health=1480, AttackStyle="Swing",
         Starter=True, PlaceholderModel=True, Model=warrior()),
    dict(Id="nerissa", Class="Mage", Rarity="Rare", Attack=168, Defense=64, Health=920, AttackStyle="Cast",
         Starter=True, PlaceholderModel=True, Model=mage()),
    dict(Id="fenn", Class="Archer", Rarity="Common", Attack=134, Defense=70, Health=980, AttackStyle="Shoot",
         Starter=True, PlaceholderModel=True, Model=archer()),
]


def hall():
    """Round hall seen from the middle: looks complete from every camera angle."""
    m = Model()
    stone, dark, gold = "#39426B", "#1C2348", "#D9A441"
    m.lathe(None, [0, -.5, 0], [[9, 0], [9, .1]], "#20284F", sides=32)
    m.lathe(None, [0, -.4, 0], [[2.1, 0], [2.1, .16], [1.95, .18]], stone, sides=32)
    m.lathe(None, [0, -.22, 0], [[1.5, 0], [1.5, .17], [1.38, .2]], "#4A5585", sides=32)
    m.lathe(None, [0, -.1, 0], [[1.525, 0], [1.525, .03]], "#8B5CF6", sides=32, glow=1.3)
    m.lathe(None, [0, -.27, 0], [[2.115, 0], [2.115, .03]], gold, sides=32, metal=.6)
    count = 12
    for i in range(count):
        a = 2 * math.pi * i / count
        post = m.pivot(f"post{i}", [round(7.2 * math.sin(a), 3), -.4, round(7.2 * math.cos(a), 3)], None,
                       [0, round(math.degrees(a), 2), 0])
        m.lathe(post, [0, 0, 0], [[.55, 0], [.55, .25], [.36, .4], [.32, 4.6], [.55, 4.9], [.55, 5.2]], stone, sides=8)
        m.lathe(post, [0, 1.9, 0], [[.38, 0], [.38, .1]], gold, sides=8, metal=.6)
        b = a + math.pi / count
        bay = m.pivot(f"bay{i}", [round(7.9 * math.sin(b), 3), -.4, round(7.9 * math.cos(b), 3)], None,
                      [0, round(math.degrees(b), 2), 0])
        m.box(bay, [0, 2.6, .2], [4.2, 5.4, .2], dark)
        if i % 2 == 0:
            m.box(bay, [0, 2.2, .05], [1.15, 2.6, .06], "#3D8FD0", glow=.2)
            m.box(bay, [0, 3.5, .05], [.813, .813, .06], "#3D8FD0", rot=[0, 0, 45], glow=.2)
            m.box(bay, [0, 2.45, 0], [.08, 3.2, .08], dark)
            m.box(bay, [0, 2.3, 0], [1.2, .08, .08], dark)
        else:
            m.box(bay, [0, 2.7, .02], [1.3, 2.7, .05], "#5B2E9E")
            m.box(bay, [0, 1.35, .02], [.919, .919, .05], "#5B2E9E", rot=[0, 0, 45])
            m.box(bay, [0, 4.05, 0], [1.6, .1, .1], gold, metal=.6)
            m.box(bay, [0, 2.9, -.02], [.5, .5, .04], gold, rot=[0, 0, 45], metal=.6)
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2
        fire = m.pivot(f"fire{i}", [round(4.4 * math.sin(a), 3), -.4, round(4.4 * math.cos(a), 3)])
        m.lathe(fire, [0, 0, 0], [[.2, 0], [.07, .15], [.07, .8], [.27, 1.05]], "#2A2A3A", sides=8, metal=.5)
        m.lathe(fire, [0, 1, 0], [[.2, 0], [.16, .2], [0, .6]], "#FF9A3C", sides=6, glow=.8)
    return m.parts


for name, data in (("heroes", HEROES), ("menu_stage", hall())):
    (DATA / f"{name}.json").write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
print({h["Id"]: len(h["Model"]) for h in HEROES})
