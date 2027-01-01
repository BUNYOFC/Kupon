using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using HeroKingdom.Core.Audio;
using HeroKingdom.Core.Localization;
using HeroKingdom.Core.Navigation;
using HeroKingdom.Core.Persistence;
using HeroKingdom.Core.Player;
using HeroKingdom.Core.Settings;
using NUnit.Framework;

namespace HeroKingdom.Tests
{
    public sealed class MemoryStore : IKeyValueStore
    {
        public readonly Dictionary<string, string> Data = new Dictionary<string, string>();
        public readonly Dictionary<string, string> Backup = new Dictionary<string, string>();
        public bool FailWrites;

        public string Read(string key) => Data.TryGetValue(key, out var v) ? v : null;
        public string ReadBackup(string key) => Backup.TryGetValue(key, out var v) ? v : null;
        public void Write(string key, string value)
        {
            if (FailWrites) throw new IOException("disk full");
            if (Data.TryGetValue(key, out var old)) Backup[key] = old;
            Data[key] = value;
        }
    }

    public class CoreTests
    {
        [TestCase("  Kaan  ", "Kaan")]
        [TestCase("Işık  Gölge", "Işık Gölge")]
        [TestCase("Hero_12", "Hero_12")]
        [TestCase("ab", null)]
        [TestCase("", null)]
        [TestCase("   ", null)]
        [TestCase(null, null)]
        [TestCase("12345678901234567", null)]
        [TestCase("<b>x</b>", null)]
        [TestCase("a\nbc", null)]
        public void PlayerNames(string raw, string expected)
        {
            Assert.That(PlayerNameRules.TryNormalize(raw, out var name), Is.EqualTo(expected != null));
            Assert.That(name, Is.EqualTo(expected));
        }

        [Test]
        public void LevelsFollowTotalXp()
        {
            PlayerLeveling.FromTotalXp(0, out var level, out var xp);
            Assert.That((level, xp), Is.EqualTo((1, 0L)));
            PlayerLeveling.FromTotalXp(99, out level, out xp);
            Assert.That((level, xp), Is.EqualTo((1, 99L)));
            PlayerLeveling.FromTotalXp(100, out level, out xp);
            Assert.That((level, xp), Is.EqualTo((2, 0L)));
            PlayerLeveling.FromTotalXp(long.MaxValue, out level, out xp);
            Assert.That((level, xp), Is.EqualTo((PlayerLeveling.MaxLevel, 0L)));
            for (var l = 2; l < PlayerLeveling.MaxLevel; l++)
                Assert.That(PlayerLeveling.XpToNext(l), Is.GreaterThan(PlayerLeveling.XpToNext(l - 1)));
        }

        [Test]
        public void SettingsAreClampedSavedAndRestored()
        {
            var memory = new MemoryStore();
            var service = new SettingsService(new JsonStore(memory), new GameSettings());
            GameSettings heard = null;
            service.Changed += s => heard = s;
            service.Update(s => { s.MusicVolume = 99; s.SfxVolume = -5; s.TargetFps = 144; s.Language = "xx"; s.Graphics = (GraphicsTier)9; });
            Assert.That((heard.MusicVolume, heard.SfxVolume, heard.TargetFps, heard.Language, heard.Graphics),
                Is.EqualTo((10, 0, 60, "en", GraphicsTier.Medium)));
            service.Update(s => s.Graphics = GraphicsTier.Low);
            service.Current.MusicVolume = 1; // Current is a copy; this must not leak in.
            var restored = new SettingsService(new JsonStore(memory), new GameSettings()).Current;
            Assert.That((restored.MusicVolume, restored.Graphics), Is.EqualTo((10, GraphicsTier.Low)));
        }

        [Test]
        public void DamagedFileFallsBackToBackup()
        {
            var dir = Path.Combine(Path.GetTempPath(), "hk-" + Guid.NewGuid().ToString("N"));
            try
            {
                var files = new FileKeyValueStore(dir);
                var store = new JsonStore(files);
                Assert.That(store.Load<GameSettings>("s"), Is.Null);
                store.Save("s", new GameSettings { MusicVolume = 1 });
                store.Save("s", new GameSettings { MusicVolume = 2 });
                Assert.That(store.Load<GameSettings>("s").MusicVolume, Is.EqualTo(2));
                File.WriteAllText(Path.Combine(dir, "s.json"), "{\"MusicVol");
                Assert.That(store.Load<GameSettings>("s").MusicVolume, Is.EqualTo(1));
                File.Delete(Path.Combine(dir, "s.json"));
                Assert.That(store.Load<GameSettings>("s").MusicVolume, Is.EqualTo(1));
                Assert.Throws<ArgumentException>(() => files.Read("../s"));
            }
            finally { Directory.Delete(dir, true); }
        }

        [Test]
        public void ScreensOpenAndGoBack()
        {
            var stack = new ScreenStack(ScreenId.MainMenu);
            var log = new List<(ScreenId, ScreenId)>();
            stack.Changed += (a, b) => log.Add((a, b));
            Assert.That(stack.Back(), Is.False);
            stack.Open(ScreenId.Settings);
            stack.Open(ScreenId.Settings);
            stack.Open(ScreenId.Credits);
            Assert.That(stack.Back(), Is.True);
            Assert.That(stack.Current, Is.EqualTo(ScreenId.Settings));
            stack.Open(ScreenId.Credits);
            stack.Open(ScreenId.MainMenu);
            Assert.That(stack.CanGoBack, Is.False);
            Assert.That(log, Has.Count.EqualTo(5));
        }

        [TestCase(0L, "0")]
        [TestCase(9_999L, "9,999")]
        [TestCase(12_399L, "12.3K")]
        [TestCase(999_999L, "999.9K")]
        [TestCase(4_500_000L, "4.5M")]
        [TestCase(2_000_000_000L, "2B")]
        public void CompactNumbersNeverRoundUp(long value, string expected)
        {
            var tables = new Dictionary<string, IReadOnlyDictionary<string, string>>
            {
                ["en"] = new Dictionary<string, string> { ["a"] = "A {0}", ["only"] = "en" },
                ["tr"] = new Dictionary<string, string> { ["a"] = "B {0}" }
            };
            var text = new Localizer(tables, "en");
            Assert.That(text.Compact(value), Is.EqualTo(expected));
            text.SetLanguage("tr");
            Assert.That((text.Get("a", 1), text.Get("only"), text.Get("none")), Is.EqualTo(("B 1", "en", "[none]")));
        }

        [Test]
        public void SoundsAreAudibleAndDoNotClip()
        {
            foreach (var sound in new[] { PlaceholderSynth.Click(), PlaceholderSynth.Back(), PlaceholderSynth.Denied(),
                PlaceholderSynth.Swing(), PlaceholderSynth.Reward(), PlaceholderSynth.MenuMusic() })
            {
                Assert.That(sound.Max(Math.Abs), Is.InRange(0.1f, 0.99f));
            }
            var music = PlaceholderSynth.MenuMusic();
            Assert.That(Math.Abs(music[0] - music[music.Length - 1]), Is.LessThan(0.05f), "the loop point would click");
        }
    }
}
