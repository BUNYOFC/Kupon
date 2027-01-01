using System;
using HeroKingdom.Core.Economy;

namespace HeroKingdom.Core.Backend
{
    public sealed class InboxReward
    {
        public Currency Currency;
        public long Amount;
    }

    public sealed class InboxMessage
    {
        public string Id;
        public string TitleKey;
        public string BodyKey;
        public DateTime SentUtc;
        public InboxReward[] Rewards = Array.Empty<InboxReward>();
        public bool Read;
        public bool Claimed;

        public bool HasUnclaimedReward => Rewards.Length > 0 && !Claimed;

        /// <summary>Counts toward the red badge on the main menu.</summary>
        public bool NeedsAttention => !Read || HasUnclaimedReward;

        public InboxMessage Copy() => (InboxMessage)MemberwiseClone();
    }
}
