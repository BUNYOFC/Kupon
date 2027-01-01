using System;
using System.Collections.Generic;
using HeroKingdom.Core.Common;

namespace HeroKingdom.Core.Economy
{
    public sealed class LedgerEntry
    {
        public string TransactionId;
        public Currency Currency;
        public long Delta;
        public long BalanceAfter;
        public string Reason;
        public DateTime Utc;
    }

    /// <summary>Serializable wallet state. Lives on the server side only.</summary>
    public sealed class WalletState
    {
        public Dictionary<Currency, long> Balances = new Dictionary<Currency, long>();
        public List<LedgerEntry> Ledger = new List<LedgerEntry>();
    }

    public readonly struct CurrencyChange
    {
        public readonly Currency Currency;
        public readonly long Delta;

        public CurrencyChange(Currency currency, long delta)
        {
            Currency = currency;
            Delta = delta;
        }
    }

    /// <summary>
    /// Server-side wallet. Every change is a transaction that is atomic (all changes or none),
    /// idempotent (the same transaction id is applied once) and never leaves a negative balance.
    /// The client never holds one of these; it only sees balances copied into a PlayerSnapshot.
    /// </summary>
    public sealed class LedgerWallet
    {
        public const long MaxBalance = 999_999_999_999L;

        private readonly WalletState _state;
        private readonly IClock _clock;
        private readonly HashSet<string> _applied = new HashSet<string>(StringComparer.Ordinal);

        public LedgerWallet(WalletState state, IClock clock)
        {
            _state = state ?? throw new ArgumentNullException(nameof(state));
            _clock = clock ?? throw new ArgumentNullException(nameof(clock));
            foreach (var entry in _state.Ledger) _applied.Add(entry.TransactionId);
        }

        public long BalanceOf(Currency currency) =>
            _state.Balances.TryGetValue(currency, out var value) ? value : 0L;

        public bool IsApplied(string transactionId) => _applied.Contains(transactionId);

        /// <summary>Returns true when the transaction took effect now, false when it had been applied before.</summary>
        public Result<bool> Apply(string transactionId, string reason, params CurrencyChange[] changes)
        {
            if (string.IsNullOrWhiteSpace(transactionId) || changes == null || changes.Length == 0)
                return Result<bool>.Fail(ErrorCode.InvalidRequest);
            if (_applied.Contains(transactionId))
                return Result<bool>.Success(false);

            // Work out every new balance first, so that a failure leaves nothing half-applied.
            var next = new Dictionary<Currency, long>();
            foreach (var change in changes)
            {
                if (change.Delta == 0 || change.Delta > MaxBalance || change.Delta < -MaxBalance)
                    return Result<bool>.Fail(ErrorCode.InvalidRequest);
                var current = next.TryGetValue(change.Currency, out var pending) ? pending : BalanceOf(change.Currency);
                var updated = current + change.Delta;
                if (updated < 0) return Result<bool>.Fail(ErrorCode.InsufficientFunds);
                if (updated > MaxBalance) return Result<bool>.Fail(ErrorCode.InvalidRequest);
                next[change.Currency] = updated;
            }

            var now = _clock.UtcNow;
            foreach (var change in changes)
            {
                var after = BalanceOf(change.Currency) + change.Delta;
                _state.Balances[change.Currency] = after;
                _state.Ledger.Add(new LedgerEntry
                {
                    TransactionId = transactionId,
                    Currency = change.Currency,
                    Delta = change.Delta,
                    BalanceAfter = after,
                    Reason = reason,
                    Utc = now
                });
            }
            _applied.Add(transactionId);
            return Result<bool>.Success(true);
        }
    }
}
