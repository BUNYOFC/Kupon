using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using HeroKingdom.Client.App;
using HeroKingdom.Client.Audio;
using UnityEngine;
using UnityEngine.UIElements;

namespace HeroKingdom.Client.UI
{
    /// <summary>A piece of UI loaded from a UXML file, with translated labels and button helpers.</summary>
    public abstract class ViewBase
    {
        private readonly List<(Label label, string key)> _translated = new List<(Label, string)>();
        private readonly HashSet<Button> _bound = new HashSet<Button>();

        protected GameContext Game { get; }
        public VisualElement Root { get; }

        protected ViewBase(GameContext game, string uxml)
        {
            Game = game;
            var asset = Resources.Load<VisualTreeAsset>("HK/UI/" + uxml);
            if (asset == null) throw new InvalidOperationException("Missing UI file: " + uxml);
            Root = asset.Instantiate()[0];
            Root.RemoveFromHierarchy();

            // Our own classes style buttons fully; the default theme's hover colors would fight them.
            Root.Query<Button>().ForEach(button => button.RemoveFromClassList(Button.ussClassName));
            Root.Query<Label>().ForEach(label =>
            {
                if (label.text != null && label.text.StartsWith("@")) _translated.Add((label, label.text.Substring(1)));
            });
            Translate();
        }

        protected void Translate()
        {
            foreach (var (label, key) in _translated) label.text = Game.Text.Get(key);
        }

        protected T Find<T>(string name) where T : VisualElement =>
            Root.Q<T>(name) ?? throw new InvalidOperationException(GetType().Name + " has no " + typeof(T).Name + " named " + name);

        protected void SetText(string name, string value) => Find<Label>(name).text = value;

        protected Button Bind(string name, Action action, Sfx sound = Sfx.Click)
        {
            var button = Find<Button>(name);
            button.clicked += () =>
            {
                Game.Audio.Play(sound);
                action();
            };
            _bound.Add(button);
            return button;
        }

        protected Button BindAsync(string name, Func<Task> action) => Bind(name, () => Run(action));

        /// <summary>Call at the end of a constructor: a button without an action is a bug, so it fails at once.</summary>
        protected void RequireAllButtonsBound()
        {
            Root.Query<Button>().ForEach(button =>
            {
                if (!_bound.Contains(button))
                    throw new InvalidOperationException(GetType().Name + ": button '" + button.name + "' does nothing.");
            });
        }

        private async void Run(Func<Task> action)
        {
            try { await action(); }
            catch (Exception e)
            {
                Debug.LogException(e);
                Game.Toast.Show(Game.Text.Get("error.InvalidRequest"));
            }
        }
    }

    /// <summary>A full screen that the ScreenStack can open.</summary>
    public abstract class ScreenView : ViewBase
    {
        public bool Visible { get; private set; }

        protected ScreenView(GameContext game, string uxml) : base(game, uxml)
        {
            game.Text.Changed += () =>
            {
                Translate();
                Refresh();
            };
            game.Session.Changed += _ => Refresh();
        }

        /// <summary>Copies current data into the labels. Runs when data, language or visibility changes.</summary>
        protected abstract void Refresh();

        protected virtual void OnOpened() { }

        public void SetVisible(bool visible)
        {
            Visible = visible;
            Root.style.display = visible ? DisplayStyle.Flex : DisplayStyle.None;
            if (!visible)
            {
                Root.AddToClassList("screen--hidden");
                return;
            }
            Refresh();
            OnOpened();
            // The class has to go one frame after the element is displayed for the fade to play.
            Root.schedule.Execute(() => Root.RemoveFromClassList("screen--hidden")).StartingIn(16);
        }

        protected void BindBack() => Bind("back", () => Game.Screens.Back(), Sfx.Back);
    }
}
