using System;

namespace HeroKingdom.Core.Common
{
    /// <summary>All game time goes through this, so tests can move time and the live game can use server time.</summary>
    public interface IClock
    {
        DateTime UtcNow { get; }
    }

    public sealed class SystemClock : IClock
    {
        public DateTime UtcNow => DateTime.UtcNow;
    }
}
