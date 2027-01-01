namespace HeroKingdom.Core.Common
{
    /// <summary>Machine-readable failure reasons. The UI maps them to text through "error.{Code}".</summary>
    public enum ErrorCode
    {
        None = 0,
        NotLoggedIn,
        InvalidName,
        UnknownHero,
        HeroNotOwned,
        UnknownMessage,
        NothingToClaim,
        AlreadyClaimed,
        InsufficientFunds,
        InvalidRequest,
        StorageFailure,
        NetworkFailure
    }

    public readonly struct Result<T>
    {
        public readonly T Value;
        public readonly ErrorCode Error;
        public bool Ok => Error == ErrorCode.None;

        private Result(T value, ErrorCode error)
        {
            Value = value;
            Error = error;
        }

        public static Result<T> Success(T value) => new Result<T>(value, ErrorCode.None);
        public static Result<T> Fail(ErrorCode error) => new Result<T>(default, error);
    }
}
