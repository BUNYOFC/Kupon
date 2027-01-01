using System;
using HeroKingdom.Core.Backend;
using HeroKingdom.Core.Common;
using HeroKingdom.Core.Heroes;
using HeroKingdom.Core.Persistence;

namespace HeroKingdom.Client.App
{
    /// <summary>Thrown when a release build has no real server to talk to.</summary>
    public sealed class BackendNotConfiguredException : Exception { }

    public static class BackendFactory
    {
        public static IGameBackend Create(JsonStore store, HeroCatalog heroes)
        {
#if UNITY_EDITOR || DEVELOPMENT_BUILD
            return new LocalTestBackend(store, new SystemClock(), heroes.StarterIds);
#else
            // The local backend trusts the device, so it must never ship. The online one arrives in phase 6.
            throw new BackendNotConfiguredException();
#endif
        }
    }
}
