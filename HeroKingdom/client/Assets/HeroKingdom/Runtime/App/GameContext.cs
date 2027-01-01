using HeroKingdom.Client.Audio;
using HeroKingdom.Client.Heroes;
using HeroKingdom.Client.UI;
using HeroKingdom.Core.Heroes;
using HeroKingdom.Core.Localization;
using HeroKingdom.Core.Navigation;
using HeroKingdom.Core.Player;
using HeroKingdom.Core.Settings;

namespace HeroKingdom.Client.App
{
    /// <summary>The services a screen may use. Built once, in GameBootstrap.</summary>
    public sealed class GameContext
    {
        public SettingsService Settings;
        public Localizer Text;
        public HeroCatalog Heroes;
        public PlayerSession Session;
        public ScreenStack Screens;
        public AudioService Audio;
        public HeroStage Stage;
        public Toast Toast;
    }
}
