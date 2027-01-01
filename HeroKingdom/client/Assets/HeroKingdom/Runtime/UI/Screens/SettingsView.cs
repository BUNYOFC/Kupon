using System;
using System.Collections.Generic;
using HeroKingdom.Client.App;
using HeroKingdom.Core.Navigation;
using HeroKingdom.Core.Settings;
using UnityEngine;
using UnityEngine.UIElements;

namespace HeroKingdom.Client.UI.Screens
{
    public sealed class SettingsView : ScreenView
    {
        private readonly List<Action<GameSettings>> _refreshers = new List<Action<GameSettings>>();

        public SettingsView(GameContext game) : base(game, "Settings")
        {
            BindBack();
            Bind("open-credits", () => Game.Screens.Open(ScreenId.Credits));
            BindVolume("music", s => s.MusicVolume, (s, v) => s.MusicVolume = v);
            BindVolume("sfx", s => s.SfxVolume, (s, v) => s.SfxVolume = v);
            foreach (GraphicsTier tier in Enum.GetValues(typeof(GraphicsTier)))
                BindOption("quality-" + tier, s => s.Graphics == tier, s => s.Graphics = tier);
            foreach (var fps in GameSettings.FpsOptions)
                BindOption("fps-" + fps, s => s.TargetFps == fps, s => s.TargetFps = fps);
            foreach (var language in GameSettings.Languages)
                BindOption("language-" + language, s => s.Language == language, s => s.Language = language);
            RequireAllButtonsBound();
            Game.Settings.Changed += _ => Refresh();
        }

        protected override void Refresh()
        {
            var settings = Game.Settings.Current;
            foreach (var refresh in _refreshers) refresh(settings);
            SetText("version", Game.Text.Get("common.version", Application.version));
        }

        private void BindOption(string name, Func<GameSettings, bool> isOn, Action<GameSettings> choose)
        {
            var button = Bind(name, () => Game.Settings.Update(choose));
            _refreshers.Add(s => button.EnableInClassList("segment--on", isOn(s)));
        }

        private void BindVolume(string name, Func<GameSettings, int> get, Action<GameSettings, int> set)
        {
            Bind(name + "-down", () => Game.Settings.Update(s => set(s, get(s) - 1)));
            Bind(name + "-up", () => Game.Settings.Update(s => set(s, get(s) + 1)));
            var pips = Find<VisualElement>(name + "-pips");
            _refreshers.Add(s =>
            {
                for (var i = 0; i < pips.childCount; i++) pips[i].EnableInClassList("pip--on", i < get(s));
            });
        }
    }
}
