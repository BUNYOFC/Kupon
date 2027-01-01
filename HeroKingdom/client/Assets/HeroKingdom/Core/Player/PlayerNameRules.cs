using System.Text;

namespace HeroKingdom.Core.Player
{
    public static class PlayerNameRules
    {
        public const int MinLength = 3;
        public const int MaxLength = 16;

        /// <summary>
        /// Trims and collapses spaces. Returns false when the name is too short, too long,
        /// or holds anything but letters, digits, single spaces and underscores.
        /// A profanity filter is a server concern and arrives with the online phase.
        /// </summary>
        public static bool TryNormalize(string raw, out string name)
        {
            name = null;
            if (raw == null) return false;
            var sb = new StringBuilder(raw.Length);
            foreach (var c in raw.Trim().Normalize(NormalizationForm.FormC))
            {
                if (c == ' ')
                {
                    if (sb[sb.Length - 1] != ' ') sb.Append(c);
                    continue;
                }
                if (!char.IsLetterOrDigit(c) && c != '_') return false;
                sb.Append(c);
            }
            if (sb.Length < MinLength || sb.Length > MaxLength) return false;
            name = sb.ToString();
            return true;
        }
    }
}
