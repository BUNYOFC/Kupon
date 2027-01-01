using System.Collections.Generic;
using System.Threading.Tasks;
using HeroKingdom.Core.Common;
using HeroKingdom.Core.Player;

namespace HeroKingdom.Core.Backend
{
    /// <summary>
    /// Everything the client may ask of the server. Requests describe an intent ("claim message X"),
    /// never a result ("give me 100 diamonds"): amounts are decided by the implementation.
    /// </summary>
    public interface IGameBackend
    {
        /// <summary>True for the offline test implementation. The UI shows a visible badge for it.</summary>
        bool IsTestBackend { get; }

        Task<Result<PlayerSnapshot>> LoginAsync();
        Task<Result<PlayerSnapshot>> RenameAsync(string name);
        Task<Result<PlayerSnapshot>> SelectHeroAsync(string heroId);
        Task<Result<IReadOnlyList<InboxMessage>>> GetInboxAsync();
        Task<Result<PlayerSnapshot>> ClaimInboxAsync(string messageId);
        Task<Result<PlayerSnapshot>> MarkInboxReadAsync(string messageId);
    }
}
