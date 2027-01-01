using System;
using System.Collections.Generic;
using System.IO;
using HeroKingdom.Client.Audio;
using HeroKingdom.Client.Heroes;
using HeroKingdom.Client.UI;
using HeroKingdom.Core.Heroes;
using HeroKingdom.Core.Localization;
using HeroKingdom.Core.Navigation;
using HeroKingdom.Core.Persistence;
using HeroKingdom.Core.Player;
using HeroKingdom.Core.Settings;
using Newtonsoft.Json;
using UnityEngine;

namespace HeroKingdom.Client.App
{
    /// <summary>The only object in the Boot scene. Creates every service, signs in and opens the main menu.</summary>
    public sealed class GameBootstrap : MonoBehaviour
    {
        private const float ExitWindowSeconds = 2f;

        private GameContext _game;
        private UiRoot _ui;
        private float _exitArmedUntil;

        private async void Start()
        {
            Localizer text = null;
            try
            {
                text = LoadLocalizer();
                _ui = new UiRoot(gameObject, text);

                var store = new JsonStore(new FileKeyValueStore(Path.Combine(Application.persistentDataPath, "hk")));
                var settings = new SettingsService(store, DeviceDefaults.Create());
                text.SetLanguage(settings.Current.Language);
                DeviceDefaults.ApplyDisplay(settings.Current);

                var heroes = HeroCatalog.FromJson(LoadText("heroes"));
                var session = new PlayerSession(BackendFactory.Create(store, heroes));
                var login = await session.LoginAsync();
                if (this == null) return;
                if (!login.Ok)
                {
                    _ui.ShowFatal(text.Get("error." + login.Error));
                    return;
                }

                _game = new GameContext
                {
                    Settings = settings,
                    Text = text,
                    Heroes = heroes,
                    Session = session,
                    Screens = new ScreenStack(ScreenId.MainMenu),
                    Audio = gameObject.AddComponent<AudioService>(),
                    Stage = HeroStage.Create(LoadText("menu_stage"))
                };
                _game.Audio.ApplyVolumes(settings.Current);
                settings.Changed += OnSettingsChanged;
                _ui.ShowGame(_game);
                _game.Audio.StartMenuMusic();
            }
            catch (BackendNotConfiguredException)
            {
                _ui.ShowFatal(text.Get("app.release_blocked"));
            }
            catch (Exception e)
            {
                Debug.LogException(e);
                _ui?.ShowFatal(text.Get("app.start_failed"));
            }
        }

        private void Update()
        {
            _ui?.UpdateSafeArea();
#if ENABLE_LEGACY_INPUT_MANAGER
            // Android reports the system back button as Escape.
            if (_game != null && Input.GetKeyDown(KeyCode.Escape)) OnBackButton();
#endif
        }

        private void OnBackButton()
        {
            if (_game.Screens.Back()) return;
            if (Time.unscaledTime < _exitArmedUntil)
            {
                Application.Quit();
                return;
            }
            _exitArmedUntil = Time.unscaledTime + ExitWindowSeconds;
            _game.Toast.Show(_game.Text.Get("app.exit_hint"));
        }

        private void OnSettingsChanged(GameSettings settings)
        {
            DeviceDefaults.ApplyDisplay(settings);
            _game.Audio.ApplyVolumes(settings);
            _game.Text.SetLanguage(settings.Language);
        }

        private static Localizer LoadLocalizer()
        {
            var tables = new Dictionary<string, IReadOnlyDictionary<string, string>>();
            foreach (var language in GameSettings.Languages)
                tables[language] = JsonConvert.DeserializeObject<Dictionary<string, string>>(LoadText("loc_" + language));
            return new Localizer(tables, "en");
        }

        private static string LoadText(string name)
        {
            var asset = Resources.Load<TextAsset>("HK/Data/" + name);
            if (asset == null) throw new FileNotFoundException("Missing data file: " + name);
            return asset.text;
        }
    }
}
