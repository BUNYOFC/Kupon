using HeroKingdom.Client.App;
using HeroKingdom.Core.Heroes;
using HeroKingdom.Core.Player;
using UnityEngine.UIElements;

namespace HeroKingdom.Client.UI
{
    /// <summary>Small pieces shared by several screens.</summary>
    public static class PlayerWidgets
    {
        private static readonly string[] ClassIcons = MakeNames(typeof(HeroClass), "icon--class-");
        private static readonly string[] RarityClasses = MakeNames(typeof(Rarity), "rarity--");

        public static void SetClassIcon(VisualElement icon, HeroClass heroClass) => SetOnly(icon, ClassIcons, (int)heroClass);
        public static void SetRarity(VisualElement tag, Rarity rarity) => SetOnly(tag, RarityClasses, (int)rarity);

        public static void SetXpBar(VisualElement fill, PlayerSnapshot player)
        {
            var needed = PlayerLeveling.XpToNext(player.Level);
            var percent = needed == 0 ? 100f : 100f * player.XpInLevel / needed;
            fill.style.width = Length.Percent(percent);
        }

        public static HeroDefinition SelectedHero(GameContext game) =>
            game.Heroes.Get(game.Session.Current.SelectedHeroId) ?? game.Heroes.All[0];

        private static void SetOnly(VisualElement element, string[] classes, int index)
        {
            for (var i = 0; i < classes.Length; i++) element.EnableInClassList(classes[i], i == index);
        }

        private static string[] MakeNames(System.Type enumType, string prefix)
        {
            var names = System.Enum.GetNames(enumType);
            for (var i = 0; i < names.Length; i++) names[i] = prefix + names[i].ToLowerInvariant();
            return names;
        }
    }
}
