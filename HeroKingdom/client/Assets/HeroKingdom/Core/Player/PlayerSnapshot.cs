using System;
using System.Collections.Generic;
using HeroKingdom.Core.Economy;

namespace HeroKingdom.Core.Player
{
    /// <summary>Read-only picture of the player as the server last described it.</summary>
    public sealed class PlayerSnapshot
    {
        private readonly IReadOnlyDictionary<Currency, long> _balances;

        public string PlayerId { get; }
        public string Name { get; }
        public long TotalXp { get; }
        public int Level { get; }
        public long XpInLevel { get; }
        public int Battles { get; }
        public int Wins { get; }
        public string SelectedHeroId { get; }
        public IReadOnlyList<string> OwnedHeroIds { get; }
        public int PendingInbox { get; }
        public DateTime CreatedUtc { get; }

        public PlayerSnapshot(string playerId, string name, long totalXp, int battles, int wins,
            string selectedHeroId, IReadOnlyList<string> ownedHeroIds, int pendingInbox, DateTime createdUtc,
            IReadOnlyDictionary<Currency, long> balances)
        {
            PlayerId = playerId;
            Name = name;
            TotalXp = totalXp;
            PlayerLeveling.FromTotalXp(totalXp, out var level, out var xpInLevel);
            Level = level;
            XpInLevel = xpInLevel;
            Battles = battles;
            Wins = wins;
            SelectedHeroId = selectedHeroId;
            OwnedHeroIds = ownedHeroIds;
            PendingInbox = pendingInbox;
            CreatedUtc = createdUtc;
            _balances = balances;
        }

        public long BalanceOf(Currency currency) => _balances.TryGetValue(currency, out var value) ? value : 0L;
    }
}
