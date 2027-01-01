using System;
using HeroKingdom.Client.App;
using HeroKingdom.Client.Audio;
using HeroKingdom.Core.Economy;
using HeroKingdom.Core.Features;
using HeroKingdom.Core.Navigation;
using UnityEngine;
using UnityEngine.UIElements;

namespace HeroKingdom.Client.UI.Screens
{
    public sealed class MainMenuView : ScreenView
    {
        private const float TapSlop = 12f;
        private const int NoPointer = -1;

        private int _pointer = NoPointer;
        private Vector2 _lastPosition;
        private float _dragLength;

        public MainMenuView(GameContext game) : base(game, "MainMenu")
        {
            Bind("open-profile", () => Game.Screens.Open(ScreenId.Profile));
            Bind("open-inbox", () => Game.Screens.Open(ScreenId.Inbox));
            Bind("open-settings", () => Game.Screens.Open(ScreenId.Settings));
            BindAsync("hero-prev", () => SwitchHero(-1));
            BindAsync("hero-next", () => SwitchHero(1));

            BindFeature(FeatureId.DailyReward, "menu.daily");
            BindFeature(FeatureId.Quests, "menu.quests");
            BindFeature(FeatureId.BattlePass, "menu.pass");
            BindFeature(FeatureId.Events, "menu.events");
            BindFeature(FeatureId.Heroes, "menu.heroes");
            BindFeature(FeatureId.Inventory, "menu.inventory");
            BindFeature(FeatureId.Chests, "menu.chests");
            BindFeature(FeatureId.Shop, "menu.shop");
            BindFeature(FeatureId.Arena, "menu.arena");
            BindFeature(FeatureId.Friends, "menu.friends");
            BindFeature(FeatureId.Battle, "menu.battle");
            RequireAllButtonsBound();
            BindStage(Find<VisualElement>("hero-stage"));
        }

        protected override void Refresh()
        {
            var player = Game.Session.Current;
            var hero = PlayerWidgets.SelectedHero(Game);
            Game.Stage.Show(hero);

            SetText("player-name", player.Name);
            SetText("player-level", Game.Text.Get("common.level_short", player.Level));
            PlayerWidgets.SetXpBar(Find<VisualElement>("player-xp"), player);
            PlayerWidgets.SetClassIcon(Find<VisualElement>("avatar-icon"), hero.Class);
            SetText("gold", Game.Text.Compact(player.BalanceOf(Currency.Gold)));
            SetText("diamond", Game.Text.Compact(player.BalanceOf(Currency.Diamond)));
            SetText("inbox-count", player.PendingInbox > 99 ? "99+" : player.PendingInbox.ToString());
            Find<VisualElement>("inbox-badge").style.display = player.PendingInbox > 0 ? DisplayStyle.Flex : DisplayStyle.None;

            SetText("hero-name", Game.Text.Get(hero.NameKey));
            SetText("hero-title", Game.Text.Get(hero.TitleKey));
            SetText("hero-lore", Game.Text.Get(hero.LoreKey));
            SetText("hero-rarity", Game.Text.Get("rarity." + hero.Rarity));
            SetText("hero-class", Game.Text.Get("class." + hero.Class));
            SetText("hero-power", Game.Text.Number(hero.Power));
            SetText("hero-attack", Game.Text.Number(hero.Attack));
            SetText("hero-defense", Game.Text.Number(hero.Defense));
            SetText("hero-health", Game.Text.Number(hero.Health));
            PlayerWidgets.SetRarity(Find<VisualElement>("hero-rarity-tag"), hero.Rarity);
            PlayerWidgets.SetClassIcon(Find<VisualElement>("hero-class-icon"), hero.Class);
            Find<Label>("hero-placeholder").style.display = hero.PlaceholderModel ? DisplayStyle.Flex : DisplayStyle.None;
        }

        private async System.Threading.Tasks.Task SwitchHero(int step)
        {
            var owned = Game.Session.Current.OwnedHeroIds;
            var index = 0;
            for (var i = 0; i < owned.Count; i++)
                if (owned[i] == Game.Session.Current.SelectedHeroId) index = i;
            var next = owned[(index + step + owned.Count) % owned.Count];
            var result = await Game.Session.SelectHeroAsync(next);
            if (!result.Ok) Game.Toast.Show(Game.Text.Get("error." + result.Error));
        }

        private void BindFeature(FeatureId id, string nameKey)
        {
            // When a phase lands, its feature gets a real screen here. Forgetting that stops the game at startup.
            if (FeatureCatalog.IsAvailable(id))
                throw new InvalidOperationException("Feature " + id + " is marked available but has no screen.");
            var button = Bind("feature-" + id,
                () => Game.Toast.Show(Game.Text.Get("feature.locked", Game.Text.Get(nameKey), FeatureCatalog.PhaseOf(id))),
                Sfx.Denied);
            button.AddToClassList("is-locked");
        }

        /// <summary>Drag orbits the camera, a tap makes the hero attack.</summary>
        private void BindStage(VisualElement stage)
        {
            stage.RegisterCallback<PointerDownEvent>(e =>
            {
                if (_pointer != NoPointer) return; // Ignore a second finger.
                _pointer = e.pointerId;
                _lastPosition = e.position;
                _dragLength = 0;
                stage.CapturePointer(e.pointerId);
            });
            stage.RegisterCallback<PointerMoveEvent>(e =>
            {
                if (e.pointerId != _pointer) return;
                var position = (Vector2)e.position;
                var delta = position - _lastPosition;
                _lastPosition = position;
                _dragLength += delta.magnitude;
                if (_dragLength > TapSlop) Game.Stage.Orbit(delta);
            });
            stage.RegisterCallback<PointerUpEvent>(e =>
            {
                if (e.pointerId != _pointer) return;
                if (_dragLength <= TapSlop && Game.Stage.PlayAttack()) Game.Audio.Play(Sfx.Swing);
                stage.ReleasePointer(e.pointerId);
            });
            stage.RegisterCallback<PointerCaptureOutEvent>(_ => _pointer = NoPointer);
        }
    }
}
