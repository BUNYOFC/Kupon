using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using HeroKingdom.Core.Common;
using HeroKingdom.Core.Economy;
using HeroKingdom.Core.Persistence;
using HeroKingdom.Core.Player;

namespace HeroKingdom.Core.Backend
{
    /// <summary>
    /// Offline stand-in for the real server, for development only. It follows the server's rules
    /// (ledger, one-time claims, validation), but its data sits on the player's own device, so it gives
    /// no protection against cheating. GameBootstrap refuses to use it in a release build.
    /// </summary>
    public sealed class LocalTestBackend : IGameBackend
    {
        public const string StorageKey = "local_test_account";

        private sealed class Account
        {
            public string PlayerId;
            public string Name;
            // Nothing raises these three until battles arrive in phase 3.
            public long TotalXp = 0;
            public int Battles = 0;
            public int Wins = 0;
            public string SelectedHeroId;
            public List<string> OwnedHeroIds = new List<string>();
            public DateTime CreatedUtc;
            public WalletState Wallet = new WalletState();
            public List<InboxMessage> Inbox = new List<InboxMessage>();
        }

        private readonly JsonStore _store;
        private readonly IClock _clock;
        private readonly IReadOnlyList<string> _starterHeroIds;
        private Account _account;

        public LocalTestBackend(JsonStore store, IClock clock, IReadOnlyList<string> starterHeroIds)
        {
            if (starterHeroIds == null || starterHeroIds.Count == 0)
                throw new ArgumentException("At least one starter hero is required.", nameof(starterHeroIds));
            _store = store;
            _clock = clock;
            _starterHeroIds = starterHeroIds;
        }

        public bool IsTestBackend => true;

        public Task<Result<PlayerSnapshot>> LoginAsync()
        {
            _account = _store.Load<Account>(StorageKey);
            if (_account != null && !string.IsNullOrEmpty(_account.PlayerId)) return Done();
            return Mutate(CreateAccount(), _ => ErrorCode.None);
        }

        public Task<Result<PlayerSnapshot>> RenameAsync(string name) => Mutate(_account, account =>
        {
            if (!PlayerNameRules.TryNormalize(name, out var normalized)) return ErrorCode.InvalidName;
            account.Name = normalized;
            return ErrorCode.None;
        });

        public Task<Result<PlayerSnapshot>> SelectHeroAsync(string heroId) => Mutate(_account, account =>
        {
            if (!account.OwnedHeroIds.Contains(heroId)) return ErrorCode.HeroNotOwned;
            account.SelectedHeroId = heroId;
            return ErrorCode.None;
        });

        public Task<Result<IReadOnlyList<InboxMessage>>> GetInboxAsync()
        {
            if (_account == null) return Task.FromResult(Result<IReadOnlyList<InboxMessage>>.Fail(ErrorCode.NotLoggedIn));
            // Copies, so that the client cannot edit the "server" state through the returned objects.
            IReadOnlyList<InboxMessage> copy = _account.Inbox.Select(m => m.Copy()).ToList();
            return Task.FromResult(Result<IReadOnlyList<InboxMessage>>.Success(copy));
        }

        public Task<Result<PlayerSnapshot>> ClaimInboxAsync(string messageId) => Mutate(_account, account =>
        {
            var message = account.Inbox.Find(m => m.Id == messageId);
            if (message == null) return ErrorCode.UnknownMessage;
            if (message.Rewards.Length == 0) return ErrorCode.NothingToClaim;
            if (message.Claimed) return ErrorCode.AlreadyClaimed;

            var wallet = new LedgerWallet(account.Wallet, _clock);
            var changes = message.Rewards.Select(r => new CurrencyChange(r.Currency, r.Amount)).ToArray();
            var applied = wallet.Apply("inbox:" + message.Id, "inbox_reward", changes);
            if (!applied.Ok) return applied.Error;
            message.Claimed = true;
            message.Read = true;
            return ErrorCode.None;
        });

        public Task<Result<PlayerSnapshot>> MarkInboxReadAsync(string messageId) => Mutate(_account, account =>
        {
            var message = account.Inbox.Find(m => m.Id == messageId);
            if (message == null) return ErrorCode.UnknownMessage;
            message.Read = true;
            return ErrorCode.None;
        });

        private Account CreateAccount()
        {
            var id = Guid.NewGuid().ToString("N");
            var now = _clock.UtcNow;
            return new Account
            {
                PlayerId = id,
                Name = "Hero_" + id.Substring(0, 6),
                SelectedHeroId = _starterHeroIds[0],
                OwnedHeroIds = _starterHeroIds.ToList(),
                CreatedUtc = now,
                Inbox = new List<InboxMessage>
                {
                    new InboxMessage
                    {
                        Id = "welcome", TitleKey = "inbox.welcome.title", BodyKey = "inbox.welcome.body", SentUtc = now,
                        Rewards = new[]
                        {
                            new InboxReward { Currency = Currency.Gold, Amount = 1000 },
                            new InboxReward { Currency = Currency.Diamond, Amount = 50 }
                        }
                    },
                    new InboxMessage
                    {
                        Id = "dev_status", TitleKey = "inbox.dev.title", BodyKey = "inbox.dev.body", SentUtc = now
                    }
                }
            };
        }

        /// <summary>Runs a change and saves it. If the save fails, the change is rolled back.</summary>
        private Task<Result<PlayerSnapshot>> Mutate(Account account, Func<Account, ErrorCode> change)
        {
            if (account == null) return Task.FromResult(Result<PlayerSnapshot>.Fail(ErrorCode.NotLoggedIn));
            var error = change(account);
            if (error != ErrorCode.None) return Task.FromResult(Result<PlayerSnapshot>.Fail(error));
            try
            {
                _store.Save(StorageKey, account);
            }
            catch (Exception e) when (e is IOException || e is UnauthorizedAccessException)
            {
                _account = _store.Load<Account>(StorageKey);
                return Task.FromResult(Result<PlayerSnapshot>.Fail(ErrorCode.StorageFailure));
            }
            _account = account;
            return Done();
        }

        private Task<Result<PlayerSnapshot>> Done()
        {
            var a = _account;
            return Task.FromResult(Result<PlayerSnapshot>.Success(new PlayerSnapshot(
                a.PlayerId, a.Name, a.TotalXp, a.Battles, a.Wins, a.SelectedHeroId, a.OwnedHeroIds.ToArray(),
                a.Inbox.Count(m => m.NeedsAttention), a.CreatedUtc,
                new Dictionary<Currency, long>(a.Wallet.Balances))));
        }
    }
}
