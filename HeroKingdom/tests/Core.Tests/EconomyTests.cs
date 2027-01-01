using System;
using System.Linq;
using System.Threading.Tasks;
using HeroKingdom.Core.Backend;
using HeroKingdom.Core.Common;
using HeroKingdom.Core.Economy;
using HeroKingdom.Core.Persistence;
using HeroKingdom.Core.Player;
using NUnit.Framework;

namespace HeroKingdom.Tests
{
    public class LedgerWalletTests
    {
        private WalletState _state;
        private LedgerWallet _wallet;

        [SetUp]
        public void SetUp()
        {
            _state = new WalletState();
            _wallet = new LedgerWallet(_state, new SystemClock());
            Assert.That(_wallet.Apply("seed", "test", new CurrencyChange(Currency.Diamond, 100)).Value, Is.True);
        }

        [Test]
        public void SameTransactionCountsOnce()
        {
            Assert.That(_wallet.Apply("seed", "test", new CurrencyChange(Currency.Diamond, 100)).Value, Is.False);
            Assert.That(_wallet.BalanceOf(Currency.Diamond), Is.EqualTo(100));
        }

        [Test]
        public void SameTransactionCountsOnceAfterReload()
        {
            var reloaded = new LedgerWallet(_state, new SystemClock());
            Assert.That(reloaded.Apply("seed", "test", new CurrencyChange(Currency.Diamond, 100)).Value, Is.False);
            Assert.That(reloaded.BalanceOf(Currency.Diamond), Is.EqualTo(100));
        }

        [Test]
        public void FailedPurchaseChangesNothing()
        {
            var result = _wallet.Apply("buy", "shop",
                new CurrencyChange(Currency.Gold, 500), new CurrencyChange(Currency.Diamond, -101));
            Assert.That(result.Error, Is.EqualTo(ErrorCode.InsufficientFunds));
            Assert.That(_wallet.BalanceOf(Currency.Gold), Is.Zero);
            Assert.That(_wallet.BalanceOf(Currency.Diamond), Is.EqualTo(100));
            Assert.That(_state.Ledger, Has.Count.EqualTo(1));
            Assert.That(_wallet.IsApplied("buy"), Is.False, "a failed purchase may be tried again");
        }

        [Test]
        public void TwoChargesInOneTransactionCannotOverdraw()
        {
            var result = _wallet.Apply("buy", "shop",
                new CurrencyChange(Currency.Diamond, -60), new CurrencyChange(Currency.Diamond, -60));
            Assert.That(result.Error, Is.EqualTo(ErrorCode.InsufficientFunds));
        }

        [TestCase(0L)]
        [TestCase(long.MaxValue)]
        [TestCase(long.MinValue)]
        public void NonsenseAmountsAreRefused(long amount)
        {
            Assert.That(_wallet.Apply("x", "test", new CurrencyChange(Currency.Gold, amount)).Error, Is.EqualTo(ErrorCode.InvalidRequest));
        }

        [Test]
        public void LedgerAddsUpToTheBalance()
        {
            _wallet.Apply("a", "test", new CurrencyChange(Currency.Diamond, -30));
            _wallet.Apply("b", "test", new CurrencyChange(Currency.Diamond, 5), new CurrencyChange(Currency.Gold, 7));
            foreach (var currency in new[] { Currency.Gold, Currency.Diamond })
                Assert.That(_state.Ledger.Where(e => e.Currency == currency).Sum(e => e.Delta), Is.EqualTo(_wallet.BalanceOf(currency)));
        }
    }

    public class LocalBackendTests
    {
        private MemoryStore _memory;
        private PlayerSession _session;

        [SetUp]
        public async Task SetUp()
        {
            _memory = new MemoryStore();
            _session = NewSession();
            Assert.That((await _session.LoginAsync()).Ok, Is.True);
        }

        private PlayerSession NewSession() =>
            new PlayerSession(new LocalTestBackend(new JsonStore(_memory), new SystemClock(), new[] { "aldric", "fenn" }));

        [Test]
        public async Task NothingWorksBeforeLogin()
        {
            var session = NewSession();
            Assert.That((await session.RenameAsync("Kaan")).Error, Is.EqualTo(ErrorCode.NotLoggedIn));
            Assert.That((await session.GetInboxAsync()).Error, Is.EqualTo(ErrorCode.NotLoggedIn));
        }

        [Test]
        public async Task WelcomeRewardIsPaidOnceEvenAfterRestart()
        {
            Assert.That(_session.Current.BalanceOf(Currency.Gold), Is.Zero);
            Assert.That((await _session.ClaimInboxAsync("welcome")).Ok, Is.True);
            Assert.That(_session.Current.BalanceOf(Currency.Gold), Is.EqualTo(1000));
            Assert.That(_session.Current.BalanceOf(Currency.Diamond), Is.EqualTo(50));
            Assert.That((await _session.ClaimInboxAsync("welcome")).Error, Is.EqualTo(ErrorCode.AlreadyClaimed));

            var restarted = NewSession();
            await restarted.LoginAsync();
            Assert.That(restarted.Current.PlayerId, Is.EqualTo(_session.Current.PlayerId));
            Assert.That((await restarted.ClaimInboxAsync("welcome")).Error, Is.EqualTo(ErrorCode.AlreadyClaimed));
            Assert.That(restarted.Current.BalanceOf(Currency.Diamond), Is.EqualTo(50));
        }

        [Test]
        public async Task EditingAReturnedMessageDoesNotReopenTheReward()
        {
            await _session.ClaimInboxAsync("welcome");
            (await _session.GetInboxAsync()).Value.Single(m => m.Id == "welcome").Claimed = false;
            Assert.That((await _session.ClaimInboxAsync("welcome")).Error, Is.EqualTo(ErrorCode.AlreadyClaimed));
        }

        [Test]
        public async Task OtherInboxErrors()
        {
            Assert.That((await _session.ClaimInboxAsync("dev_status")).Error, Is.EqualTo(ErrorCode.NothingToClaim));
            Assert.That((await _session.ClaimInboxAsync("nope")).Error, Is.EqualTo(ErrorCode.UnknownMessage));
        }

        [Test]
        public async Task BadgeCountsUnreadAndUnclaimed()
        {
            Assert.That(_session.Current.PendingInbox, Is.EqualTo(2));
            await _session.MarkInboxReadAsync("dev_status");
            await _session.MarkInboxReadAsync("welcome");
            Assert.That(_session.Current.PendingInbox, Is.EqualTo(1), "the unclaimed reward still counts");
            await _session.ClaimInboxAsync("welcome");
            Assert.That(_session.Current.PendingInbox, Is.Zero);
        }

        [Test]
        public async Task OnlyOwnedHeroesCanBeSelected()
        {
            Assert.That((await _session.SelectHeroAsync("nerissa")).Error, Is.EqualTo(ErrorCode.HeroNotOwned));
            Assert.That((await _session.SelectHeroAsync("fenn")).Ok, Is.True);
            Assert.That(_session.Current.SelectedHeroId, Is.EqualTo("fenn"));
        }

        [Test]
        public async Task ListenersHearEachSuccessfulChangeOnly()
        {
            var calls = 0;
            _session.Changed += _ => calls++;
            await _session.RenameAsync("x");
            Assert.That(calls, Is.Zero);
            await _session.RenameAsync("Gökçe");
            Assert.That(calls, Is.EqualTo(1));
        }

        [Test]
        public async Task AFailedSaveRollsTheRewardBack()
        {
            _memory.FailWrites = true;
            Assert.That((await _session.ClaimInboxAsync("welcome")).Error, Is.EqualTo(ErrorCode.StorageFailure));
            _memory.FailWrites = false;
            Assert.That((await _session.RenameAsync("Kaan")).Value.BalanceOf(Currency.Gold), Is.Zero);
            Assert.That((await _session.ClaimInboxAsync("welcome")).Value.BalanceOf(Currency.Gold), Is.EqualTo(1000));
        }
    }
}
