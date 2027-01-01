using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text.RegularExpressions;
using System.Xml.Linq;
using HeroKingdom.Core.Common;
using HeroKingdom.Core.Features;
using HeroKingdom.Core.Heroes;
using HeroKingdom.Core.Settings;
using Newtonsoft.Json;
using NUnit.Framework;

namespace HeroKingdom.Tests
{
    /// <summary>Checks the shipped data, UI files and code against each other.</summary>
    public class ContentTests
    {
        private static readonly string Client = typeof(ContentTests).Assembly
            .GetCustomAttributes<AssemblyMetadataAttribute>().Single(a => a.Key == "ClientRoot").Value;
        private static readonly string Hk = Path.Combine(Client, "Resources", "HK");

        private static string Read(string path) => File.ReadAllText(Path.Combine(Hk, path));
        private static Dictionary<string, string> Table(string language) =>
            JsonConvert.DeserializeObject<Dictionary<string, string>>(Read($"Data/loc_{language}.json"));
        private static IEnumerable<XElement> Elements(string name) =>
            Directory.GetFiles(Path.Combine(Hk, "UI"), "*.uxml")
                .SelectMany(f => XDocument.Load(f).Descendants().Where(e => e.Name.LocalName == name));
        private static string Code() =>
            string.Join("\n", Directory.GetFiles(Path.Combine(Client, "Runtime"), "*.cs", SearchOption.AllDirectories).Select(File.ReadAllText));
        private static string Attr(XElement e, string name) => (string)e.Attribute(name) ?? "";

        [Test]
        public void LanguagesHaveTheSameKeysAndPlaceholders()
        {
            var first = Table(GameSettings.Languages[0]);
            foreach (var language in GameSettings.Languages.Skip(1))
            {
                var other = Table(language);
                Assert.That(other.Keys, Is.EquivalentTo(first.Keys));
                foreach (var key in first.Keys)
                    Assert.That(Placeholders(other[key]), Is.EqualTo(Placeholders(first[key])), key);
            }
            static string Placeholders(string s) => string.Concat(Regex.Matches(s, @"\{\d\}").Select(m => m.Value).OrderBy(x => x));
        }

        [Test]
        public void EveryTextUsedExists()
        {
            var table = Table("tr");
            var used = Elements("Label").Select(e => Attr(e, "text")).Where(t => t.StartsWith("@")).Select(t => t.Substring(1)).ToList();
            used.AddRange(Regex.Matches(Code(), "Get\\(\"([a-z_]+\\.[\\w.]+)\"").Select(m => m.Groups[1].Value).Where(k => !k.EndsWith(".")));
            used.AddRange(Regex.Matches(Code(), "BindFeature\\(.*?\"([\\w.]+)\"\\)").Select(m => m.Groups[1].Value));
            used.AddRange(Enum.GetNames(typeof(ErrorCode)).Where(n => n != "None").Select(n => "error." + n));
            used.AddRange(Enum.GetNames(typeof(HeroClass)).Select(n => "class." + n));
            used.AddRange(Enum.GetNames(typeof(Rarity)).Select(n => "rarity." + n));
            used.AddRange(HeroCatalog.FromJson(Read("Data/heroes.json")).All.SelectMany(h => new[] { h.NameKey, h.TitleKey, h.LoreKey }));
            Assert.That(used, Has.Count.GreaterThan(60));
            Assert.That(used.Where(k => !table.ContainsKey(k)).Distinct(), Is.Empty);
        }

        [Test]
        public void HeroDataIsValidAndHasStarters()
        {
            var catalog = HeroCatalog.FromJson(Read("Data/heroes.json"));
            Assert.That(catalog.StarterIds, Has.Count.EqualTo(3));
            Assert.That(catalog.All.Select(h => h.Class).Distinct().Count(), Is.EqualTo(3));
            foreach (var joint in new[] { "hips", "torso", "head", "armL", "armR", "foreR", "cape" })
                Assert.That(catalog.All.All(h => h.Model.Any(p => p.Name == joint && p.Shape == "pivot")), joint);
        }

        [Test]
        public void EveryMeshFacesOutward()
        {
            // Closed mesh with outward triangles: the signed volume is positive (Unity's clockwise order, left-handed axes).
            var parts = HeroCatalog.FromJson(Read("Data/heroes.json")).All.SelectMany(h => h.Model)
                .Concat(JsonConvert.DeserializeObject<List<ModelPart>>(Read("Data/menu_stage.json")))
                .Where(p => p.Shape != "pivot").ToList();
            Assert.That(parts, Has.Count.GreaterThan(150));
            foreach (var part in parts)
            {
                var p = MeshBuilder.Build(part).Positions;
                Assert.That(p.Count % 9, Is.Zero);
                double volume = 0;
                for (var i = 0; i < p.Count; i += 9)
                    volume += p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7])
                            - p[i + 1] * (p[i + 3] * p[i + 8] - p[i + 5] * p[i + 6])
                            + p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6]);
                Assert.That(volume / 6, Is.GreaterThan(0), part.Name);
                Assert.That(part.Size.All(s => s > 0), part.Name + ": a negative size would turn it inside out");
            }
            Assert.That(MeshBuilder.Box().VertexCount, Is.EqualTo(36));
        }

        [Test]
        public void EveryButtonHasAnAction()
        {
            var code = Code();
            var bound = Regex.Matches(code, "Bind(?:Async)?\\(\"([\\w-]+)\"").Select(m => m.Groups[1].Value).ToHashSet();
            bound.Add("back");
            foreach (Match m in Regex.Matches(code, @"BindFeature\(FeatureId\.(\w+)")) bound.Add("feature-" + m.Groups[1].Value);
            foreach (Match m in Regex.Matches(code, "BindVolume\\(\"(\\w+)\"")) { bound.Add(m.Groups[1].Value + "-up"); bound.Add(m.Groups[1].Value + "-down"); }
            foreach (var tier in Enum.GetNames(typeof(GraphicsTier))) bound.Add("quality-" + tier);
            foreach (var fps in GameSettings.FpsOptions) bound.Add("fps-" + fps);
            foreach (var language in GameSettings.Languages) bound.Add("language-" + language);
            Assert.That(Elements("Button").Select(e => Attr(e, "name")).Where(n => !bound.Contains(n)), Is.Empty);
        }

        [Test]
        public void EveryFeatureIsInTheMenuAndMarkedLocked()
        {
            var buttons = Elements("Button").Select(e => Attr(e, "name")).ToHashSet();
            foreach (FeatureId id in Enum.GetValues(typeof(FeatureId)))
            {
                Assert.That(buttons, Does.Contain("feature-" + id));
                Assert.That(FeatureCatalog.PhaseOf(id), Is.GreaterThan(0));
            }
        }

        [Test]
        public void ElementsTheCodeLooksUpExist()
        {
            var names = Directory.GetFiles(Path.Combine(Hk, "UI"), "*.uxml")
                .SelectMany(f => XDocument.Load(f).Descendants().Select(e => Attr(e, "name"))).ToHashSet();
            var looked = Regex.Matches(Code(), "(?:Find<\\w+>|SetText)\\(\"([\\w-]+)\"[,)]").Select(m => m.Groups[1].Value).ToList();
            Assert.That(looked, Has.Count.GreaterThan(30));
            Assert.That(looked.Where(n => !names.Contains(n)).Distinct(), Is.Empty);
        }

        [Test]
        public void StylesAndFilesUsedByTheUiExist()
        {
            var uss = Read("UI/Theme.uss");
            var defined = Regex.Matches(Regex.Replace(uss, @"\{[^}]*\}", "{}"), @"\.([a-zA-Z][\w-]*)").Select(m => m.Groups[1].Value).ToHashSet();
            var classes = Directory.GetFiles(Path.Combine(Hk, "UI"), "*.uxml")
                .SelectMany(f => XDocument.Load(f).Descendants().SelectMany(e => Attr(e, "class").Split(' ', StringSplitOptions.RemoveEmptyEntries)));
            Assert.That(classes.Where(c => !defined.Contains(c)).Distinct(), Is.Empty);
            foreach (Match m in Regex.Matches(uss, "url\\(\"(.*?)\"\\)"))
                Assert.That(File.Exists(Path.Combine(Hk, "UI", m.Groups[1].Value)), m.Groups[1].Value);
            foreach (var c in Enum.GetNames(typeof(HeroClass))) Assert.That(defined, Does.Contain("icon--class-" + c.ToLowerInvariant()));
            foreach (var r in Enum.GetNames(typeof(Rarity))) Assert.That(defined, Does.Contain("rarity--" + r.ToLowerInvariant()));
        }
    }
}
