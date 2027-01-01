using System.Threading.Tasks;
using HeroKingdom.Client.App;
using HeroKingdom.Core.Heroes;
using HeroKingdom.Core.Player;
using UnityEngine.UIElements;

namespace HeroKingdom.Client.UI.Screens
{
    public sealed class ProfileView : ScreenView
    {
        private readonly TextField _input;

        public ProfileView(GameContext game) : base(game, "Profile")
        {
            _input = Find<TextField>("name-input");
            BindBack();
            BindAsync("save-name", SaveName);
            RequireAllButtonsBound();
        }

        protected override void OnOpened() => _input.SetValueWithoutNotify(Game.Session.Current.Name);

        protected override void Refresh()
        {
            var player = Game.Session.Current;
            SetText("player-name", player.Name);
            SetText("player-level", Game.Text.Get("common.level", player.Level));
            SetText("player-xp-text",
                Game.Text.Number(player.XpInLevel) + " / " + Game.Text.Number(PlayerLeveling.XpToNext(player.Level)) + " XP");
            SetText("player-since", Game.Text.Get("profile.since", player.CreatedUtc.ToLocalTime().ToString("d MMMM yyyy", Game.Text.Culture)));
            PlayerWidgets.SetXpBar(Find<VisualElement>("player-xp"), player);
            PlayerWidgets.SetClassIcon(Find<VisualElement>("avatar-icon"), PlayerWidgets.SelectedHero(Game).Class);
            SetText("stat-battles", Game.Text.Number(player.Battles));
            SetText("stat-wins", Game.Text.Number(player.Wins));
            SetText("stat-hero_count", Game.Text.Number(player.OwnedHeroIds.Count));

            HeroDefinition best = null;
            foreach (var id in player.OwnedHeroIds)
            {
                var hero = Game.Heroes.Get(id);
                if (hero != null && (best == null || hero.Power > best.Power)) best = hero;
            }
            SetText("stat-best_hero", best == null ? "-" : Game.Text.Get(best.NameKey));
        }

        private async Task SaveName()
        {
            var result = await Game.Session.RenameAsync(_input.value);
            if (result.Ok) _input.SetValueWithoutNotify(result.Value.Name);
            Game.Toast.Show(Game.Text.Get(result.Ok ? "profile.saved" : "error." + result.Error));
        }
    }
}
