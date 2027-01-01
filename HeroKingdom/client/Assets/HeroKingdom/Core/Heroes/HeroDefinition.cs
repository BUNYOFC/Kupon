using System;

namespace HeroKingdom.Core.Heroes
{
    public enum HeroClass { Warrior, Mage, Archer, Assassin, Tank, Healer }
    public enum Rarity { Common, Rare, Epic, Legendary, Mythic }
    public enum AttackStyle { Swing, Cast, Shoot }

    public sealed class HeroDefinition
    {
        public string Id;
        public HeroClass Class;
        public Rarity Rarity;
        public int Attack;
        public int Defense;
        public int Health;
        public AttackStyle AttackStyle;
        public bool Starter;

        /// <summary>True while the 3D model is a stand-in made of simple shapes rather than a final asset.</summary>
        public bool PlaceholderModel;
        public ModelPart[] Model = Array.Empty<ModelPart>();

        public string NameKey => "hero." + Id + ".name";
        public string TitleKey => "hero." + Id + ".title";
        public string LoreKey => "hero." + Id + ".lore";

        public int Power => HeroPower.Calculate(Attack, Defense, Health);
    }

    public static class HeroPower
    {
        public static int Calculate(int attack, int defense, int health) => attack * 4 + defense * 3 + health / 4;
    }

    /// <summary>One piece of a placeholder model. Parts form a tree through <see cref="Parent"/>.</summary>
    public sealed class ModelPart
    {
        public string Name;
        public string Parent;

        /// <summary>"pivot" (no mesh, a joint for animation), "box" or "lathe".</summary>
        public string Shape = "pivot";
        public float[] Pos = { 0, 0, 0 };
        public float[] Rot = { 0, 0, 0 };
        public float[] Size = { 1, 1, 1 };

        /// <summary>Lathe only: [radius, y] pairs from bottom to top.</summary>
        public float[][] Profile;
        public int Sides = 10;
        public string Color = "#FFFFFF";
        public float Metal;
        public float Glow;
    }
}
