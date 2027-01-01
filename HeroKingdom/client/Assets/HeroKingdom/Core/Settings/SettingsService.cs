using System;
using HeroKingdom.Core.Persistence;

namespace HeroKingdom.Core.Settings
{
    /// <summary>Device settings. Values are made valid on load and on every change, then saved at once.</summary>
    public sealed class SettingsService
    {
        public const string StorageKey = "settings";

        private readonly JsonStore _store;
        private GameSettings _current;

        /// <param name="defaults">Used on first launch, e.g. with the device's language and a suitable graphics tier.</param>
        public SettingsService(JsonStore store, GameSettings defaults)
        {
            _store = store;
            _current = Sanitize(store.Load<GameSettings>(StorageKey) ?? defaults);
        }

        public GameSettings Current => _current.Copy();
        public event Action<GameSettings> Changed;

        public void Update(Action<GameSettings> edit)
        {
            var next = _current.Copy();
            edit(next);
            _current = Sanitize(next);
            _store.Save(StorageKey, _current);
            Changed?.Invoke(Current);
        }

        private static GameSettings Sanitize(GameSettings s)
        {
            s.MusicVolume = Math.Min(Math.Max(s.MusicVolume, 0), GameSettings.VolumeSteps);
            s.SfxVolume = Math.Min(Math.Max(s.SfxVolume, 0), GameSettings.VolumeSteps);
            if (!Enum.IsDefined(typeof(GraphicsTier), s.Graphics)) s.Graphics = GraphicsTier.Medium;
            if (Array.IndexOf(GameSettings.FpsOptions, s.TargetFps) < 0) s.TargetFps = 60;
            if (Array.IndexOf(GameSettings.Languages, s.Language) < 0) s.Language = "en";
            return s;
        }
    }
}
