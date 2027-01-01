namespace HeroKingdom.Core.Player
{
    public static class PlayerLeveling
    {
        public const int MaxLevel = 100;

        /// <summary>XP needed to go from the given level to the next one. 0 at the level cap.</summary>
        public static long XpToNext(int level)
        {
            if (level < 1 || level >= MaxLevel) return 0;
            return 100L + 40L * (level - 1) + 6L * (level - 1) * (level - 1);
        }

        /// <summary>Splits total XP into a level and the progress inside that level.</summary>
        public static void FromTotalXp(long totalXp, out int level, out long xpInLevel)
        {
            level = 1;
            xpInLevel = totalXp < 0 ? 0 : totalXp;
            while (level < MaxLevel && xpInLevel >= XpToNext(level))
            {
                xpInLevel -= XpToNext(level);
                level++;
            }
            if (level >= MaxLevel) xpInLevel = 0;
        }
    }
}
