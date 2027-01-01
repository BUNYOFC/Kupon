using System;
using System.Collections.Generic;
using HeroKingdom.Client.App;
using HeroKingdom.Client.UI.Screens;
using HeroKingdom.Core.Localization;
using HeroKingdom.Core.Navigation;
using UnityEngine;
using UnityEngine.UIElements;

namespace HeroKingdom.Client.UI
{
    /// <summary>Owns the UI document: safe area, screens and overlay.</summary>
    public sealed class UiRoot
    {
        private readonly PanelSettings _panel;
        private readonly VisualElement _root;
        private readonly VisualElement _backdrop;
        private readonly VisualElement _safe;
        private readonly Dictionary<ScreenId, ScreenView> _views = new Dictionary<ScreenId, ScreenView>();
        private readonly Localizer _text;
        private GameContext _game;
        private Rect _lastSafeArea;
        private Vector2 _lastPanelSize;

        public UiRoot(GameObject host, Localizer text)
        {
            _text = text;
            _panel = Resources.Load<PanelSettings>("HK/Render/PanelSettings");
            if (_panel == null)
                throw new InvalidOperationException("Missing PanelSettings. Run the menu Hero Kingdom > Set Up Project.");
            var document = host.AddComponent<UIDocument>();
            document.panelSettings = _panel;
            _root = document.rootVisualElement;
            _root.styleSheets.Add(Resources.Load<StyleSheet>("HK/UI/Theme"));
            _root.AddToClassList("root");
            _root.pickingMode = PickingMode.Ignore;

            _backdrop = new VisualElement { pickingMode = PickingMode.Ignore };
            _backdrop.AddToClassList("backdrop");
            _root.Add(_backdrop);
            _safe = new VisualElement { pickingMode = PickingMode.Ignore };
            _safe.style.position = Position.Absolute;
            _root.Add(_safe);
        }

        public void ShowGame(GameContext game)
        {
            _game = game;
            var overlay = new OverlayView(game);
            game.Toast = overlay.Toast;
            foreach (ScreenId id in Enum.GetValues(typeof(ScreenId)))
            {
                var view = CreateView(id);
                _views[id] = view;
                view.SetVisible(false);
                _safe.Add(view.Root);
            }
            _safe.Add(overlay.Root);
            _views[game.Screens.Current].SetVisible(true);
            game.Screens.Changed += OnScreenChanged;
        }

        /// <summary>Replaces everything with one message. Used when the game cannot start.</summary>
        public void ShowFatal(string message)
        {
            _root.Clear();
            var box = new VisualElement();
            box.AddToClassList("fatal");
            var label = new Label(message);
            label.AddToClassList("fatal__text");
            box.Add(label);
            _root.Add(box);
        }

        /// <summary>Keeps the UI clear of notches and rounded corners; also follows screen rotation.</summary>
        public void UpdateSafeArea()
        {
            var size = new Vector2(_root.resolvedStyle.width, _root.resolvedStyle.height);
            if (float.IsNaN(size.x) || size.x <= 0 || Screen.width <= 0) return;
            var area = Screen.safeArea;
            if (area == _lastSafeArea && size == _lastPanelSize) return;
            _lastSafeArea = area;
            _lastPanelSize = size;

            // Wide phones scale by height; tablets also by width, so that the side panels still fit.
            _panel.match = Screen.width / (float)Screen.height < 1.7f ? 0.5f : 1f;
            var scale = size.x / Screen.width;
            _safe.style.left = area.xMin * scale;
            _safe.style.right = (Screen.width - area.xMax) * scale;
            _safe.style.top = (Screen.height - area.yMax) * scale;
            _safe.style.bottom = area.yMin * scale;
        }

        private void OnScreenChanged(ScreenId from, ScreenId to)
        {
            _views[from].SetVisible(false);
            _views[to].SetVisible(true);
            _backdrop.EnableInClassList("backdrop--on", to != ScreenId.MainMenu);
        }

        private ScreenView CreateView(ScreenId id) => id switch
        {
            ScreenId.MainMenu => new MainMenuView(_game),
            ScreenId.Settings => new SettingsView(_game),
            ScreenId.Profile => new ProfileView(_game),
            ScreenId.Inbox => new InboxView(_game),
            ScreenId.Credits => new CreditsView(_game),
            _ => throw new ArgumentOutOfRangeException(nameof(id))
        };
    }
}
