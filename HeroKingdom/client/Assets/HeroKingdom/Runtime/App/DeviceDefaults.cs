using HeroKingdom.Core.Settings;
using UnityEngine;

namespace HeroKingdom.Client.App
{
    /// <summary>First-launch settings picked from the device, and the code that applies display settings.</summary>
    public static class DeviceDefaults
    {
        public static GameSettings Create()
        {
            var memoryMb = SystemInfo.systemMemorySize;
            var tier = memoryMb < 3500 ? GraphicsTier.Low : memoryMb < 7000 ? GraphicsTier.Medium : GraphicsTier.High;
            return new GameSettings
            {
                Language = Application.systemLanguage == SystemLanguage.Turkish ? "tr" : "en",
                Graphics = tier,
                TargetFps = tier == GraphicsTier.Low ? 30 : 60
            };
        }

        public static void ApplyDisplay(GameSettings settings)
        {
            // Quality levels 0..2 are created by ProjectSetup in the same order as GraphicsTier.
            QualitySettings.SetQualityLevel((int)settings.Graphics, true);
            QualitySettings.vSyncCount = 0;
            Application.targetFrameRate = settings.TargetFps;
        }
    }
}
