using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using HeroKingdom.Core.Backend;
using HeroKingdom.Core.Common;

namespace HeroKingdom.Core.Player
{
    /// <summary>
    /// The client's single source of player data. Screens read <see cref="Current"/> and listen to
    /// <see cref="Changed"/>, so a balance is always the same on every screen. Nothing here computes
    /// a balance: each value is what the backend returned.
    /// </summary>
    public sealed class PlayerSession
    {
        private readonly IGameBackend _backend;

        public PlayerSession(IGameBackend backend) => _backend = backend ?? throw new ArgumentNullException(nameof(backend));

        public PlayerSnapshot Current { get; private set; }
        public bool IsTestBackend => _backend.IsTestBackend;
        public event Action<PlayerSnapshot> Changed;

        public Task<Result<PlayerSnapshot>> LoginAsync() => Run(_backend.LoginAsync());
        public Task<Result<PlayerSnapshot>> RenameAsync(string name) => Run(_backend.RenameAsync(name));
        public Task<Result<PlayerSnapshot>> SelectHeroAsync(string heroId) => Run(_backend.SelectHeroAsync(heroId));
        public Task<Result<PlayerSnapshot>> ClaimInboxAsync(string messageId) => Run(_backend.ClaimInboxAsync(messageId));
        public Task<Result<PlayerSnapshot>> MarkInboxReadAsync(string messageId) => Run(_backend.MarkInboxReadAsync(messageId));
        public Task<Result<IReadOnlyList<InboxMessage>>> GetInboxAsync() => _backend.GetInboxAsync();

        private async Task<Result<PlayerSnapshot>> Run(Task<Result<PlayerSnapshot>> call)
        {
            var result = await call;
            if (result.Ok)
            {
                Current = result.Value;
                Changed?.Invoke(Current);
            }
            return result;
        }
    }
}
