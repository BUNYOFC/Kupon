namespace HeroKingdom.Core.Settings
{
    public enum GraphicsTier { Low = 0, Medium = 1, High = 2 }

    public sealed class GameSettings
    {
        public const int VolumeSteps = 10;
        public static readonly int[] FpsOptions = { 30, 60 };
        public static readonly string[] Languages = { "tr", "en" };

        public int MusicVolume = 6;
        public int SfxVolume = 8;
        public GraphicsTier Graphics = GraphicsTier.Medium;
        public int TargetFps = 60;
        public string Language = "tr";

        public GameSettings Copy() => (GameSettings)MemberwiseClone();
    }
}
