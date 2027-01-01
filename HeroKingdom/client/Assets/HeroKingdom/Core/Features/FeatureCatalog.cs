using System.Collections.Generic;

namespace HeroKingdom.Core.Features
{
    public enum FeatureId
    {
        Heroes, Inventory, Battle, Quests, DailyReward, BattlePass, Chests, Events, Shop, Friends, Arena
    }

    /// <summary>
    /// Which menu entries work in this build. An unfinished feature stays visibly locked and says in which
    /// phase it arrives; it must never look finished.
    /// </summary>
    public static class FeatureCatalog
    {
        public const int CurrentPhase = 1;

        private static readonly Dictionary<FeatureId, int> Phases = new Dictionary<FeatureId, int>
        {
            { FeatureId.Heroes, 2 },
            { FeatureId.Inventory, 2 },
            { FeatureId.Battle, 3 },
            { FeatureId.Quests, 4 },
            { FeatureId.DailyReward, 4 },
            { FeatureId.BattlePass, 4 },
            { FeatureId.Chests, 4 },
            { FeatureId.Events, 4 },
            { FeatureId.Shop, 5 },
            { FeatureId.Friends, 6 },
            { FeatureId.Arena, 6 }
        };

        public static int PhaseOf(FeatureId id) => Phases[id];
        public static bool IsAvailable(FeatureId id) => Phases[id] <= CurrentPhase;
    }
}
