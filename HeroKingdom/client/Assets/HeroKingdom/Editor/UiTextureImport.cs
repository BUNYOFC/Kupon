using UnityEditor;
using UnityEngine;

namespace HeroKingdom.EditorTools
{
    /// <summary>Import settings for UI images, so that every new icon is small and sharp without manual work.</summary>
    public sealed class UiTextureImport : AssetPostprocessor
    {
        private void OnPreprocessTexture()
        {
            if (!assetPath.StartsWith("Assets/HeroKingdom/Resources/HK/Icons/") &&
                !assetPath.StartsWith("Assets/HeroKingdom/Resources/HK/Art/")) return;
            var importer = (TextureImporter)assetImporter;
            importer.mipmapEnabled = false;
            importer.alphaIsTransparency = true;
            importer.npotScale = TextureImporterNPOTScale.None;
            importer.wrapMode = TextureWrapMode.Clamp;
            importer.maxTextureSize = 256;
            foreach (var platform in new[] { "Android", "iPhone" })
            {
                var settings = importer.GetPlatformTextureSettings(platform);
                settings.overridden = true;
                settings.maxTextureSize = 256;
                settings.format = TextureImporterFormat.ASTC_4x4;
                importer.SetPlatformTextureSettings(settings);
            }
        }
    }
}
