using System;
using System.Collections.Generic;
using HeroKingdom.Core.Heroes;
using UnityEngine;

namespace HeroKingdom.Client.Heroes
{
    /// <summary>One shared material per color, so that parts with the same look are drawn together.</summary>
    public sealed class PartMaterials : IDisposable
    {
        private static readonly int BaseColor = Shader.PropertyToID("_BaseColor");
        private static readonly int EmissionColor = Shader.PropertyToID("_EmissionColor");
        private static readonly int Metallic = Shader.PropertyToID("_Metallic");
        private static readonly int Smoothness = Shader.PropertyToID("_Smoothness");

        private readonly Dictionary<(string, float, float), Material> _cache = new Dictionary<(string, float, float), Material>();
        private readonly Material _lit;
        private readonly Material _glow;

        public PartMaterials()
        {
            // Two source materials, because a build drops the emission shader variant unless an asset uses it.
            _lit = Load("HK_Lit");
            _glow = Load("HK_Glow");
        }

        public Material Get(ModelPart part)
        {
            var key = (part.Color, part.Metal, part.Glow);
            if (_cache.TryGetValue(key, out var material)) return material;
            if (!ColorUtility.TryParseHtmlString(part.Color, out var color))
                throw new FormatException("Bad color " + part.Color + " on " + part.Name);

            material = new Material(part.Glow > 0 ? _glow : _lit);
            material.SetColor(BaseColor, color);
            // There is no reflection probe yet; full metal would render almost black.
            material.SetFloat(Metallic, part.Metal * 0.45f);
            material.SetFloat(Smoothness, part.Metal > 0 ? 0.6f : 0.2f);
            if (part.Glow > 0) material.SetColor(EmissionColor, color.linear * part.Glow);
            _cache[key] = material;
            return material;
        }

        public void Dispose()
        {
            foreach (var material in _cache.Values) UnityEngine.Object.Destroy(material);
            _cache.Clear();
        }

        private static Material Load(string name)
        {
            var material = Resources.Load<Material>("HK/Render/" + name);
            if (material == null)
                throw new InvalidOperationException("Missing material " + name + ". Run the menu Hero Kingdom > Set Up Project.");
            return material;
        }
    }
}
