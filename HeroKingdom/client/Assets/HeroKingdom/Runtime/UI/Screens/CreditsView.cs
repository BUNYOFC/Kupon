using HeroKingdom.Client.App;

namespace HeroKingdom.Client.UI.Screens
{
    public sealed class CreditsView : ScreenView
    {
        public CreditsView(GameContext game) : base(game, "Credits")
        {
            BindBack();
            RequireAllButtonsBound();
        }

        protected override void Refresh() { }
    }
}
