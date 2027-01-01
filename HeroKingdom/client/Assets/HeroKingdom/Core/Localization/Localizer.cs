using System;
using System.Collections.Generic;
using System.Globalization;

namespace HeroKingdom.Core.Localization
{
    public sealed class Localizer
    {
        private readonly IReadOnlyDictionary<string, IReadOnlyDictionary<string, string>> _tables;
        private readonly string _fallback;

        public Localizer(IReadOnlyDictionary<string, IReadOnlyDictionary<string, string>> tables, string fallback)
        {
            if (!tables.ContainsKey(fallback)) throw new ArgumentException("Missing fallback table.", nameof(fallback));
            _tables = tables;
            _fallback = fallback;
            SetLanguage(fallback);
        }

        public string Language { get; private set; }
        public CultureInfo Culture { get; private set; }
        public event Action Changed;

        public void SetLanguage(string language)
        {
            var next = _tables.ContainsKey(language) ? language : _fallback;
            if (next == Language) return;
            Language = next;
            try { Culture = CultureInfo.GetCultureInfo(next); }
            catch (CultureNotFoundException) { Culture = CultureInfo.InvariantCulture; }
            Changed?.Invoke();
        }

        /// <summary>A missing key shows up as [key] rather than as empty space, so it gets noticed.</summary>
        public string Get(string key, params object[] args)
        {
            if (!_tables[Language].TryGetValue(key, out var text) && !_tables[_fallback].TryGetValue(key, out text))
                return "[" + key + "]";
            return args.Length == 0 ? text : string.Format(Culture, text, args);
        }

        public string Number(long value) => value.ToString("N0", Culture);

        /// <summary>Short form for the top bar: 950, 12.3K, 4.5M. Rounds down so it never shows more than is owned.</summary>
        public string Compact(long value)
        {
            if (value < 10_000) return Number(value);
            if (value < 1_000_000) return Scaled(value, 1_000, "K");
            if (value < 1_000_000_000) return Scaled(value, 1_000_000, "M");
            return Scaled(value, 1_000_000_000, "B");
        }

        private string Scaled(long value, long unit, string suffix) =>
            (value / (unit / 10) / 10m).ToString("0.#", Culture) + suffix;
    }
}
