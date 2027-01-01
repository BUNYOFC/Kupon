using System;
using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json;

namespace HeroKingdom.Core.Heroes
{
    /// <summary>All hero definitions, loaded from data. Bad data fails loudly at startup instead of later in play.</summary>
    public sealed class HeroCatalog
    {
        private readonly Dictionary<string, HeroDefinition> _byId = new Dictionary<string, HeroDefinition>(StringComparer.Ordinal);

        public IReadOnlyList<HeroDefinition> All { get; }

        public HeroCatalog(IReadOnlyList<HeroDefinition> heroes)
        {
            if (heroes == null || heroes.Count == 0) throw new ArgumentException("The hero catalog is empty.");
            foreach (var hero in heroes)
            {
                Validate(hero);
                if (_byId.ContainsKey(hero.Id)) throw new ArgumentException("Duplicate hero id: " + hero.Id);
                _byId.Add(hero.Id, hero);
            }
            All = heroes;
        }

        public static HeroCatalog FromJson(string json) =>
            new HeroCatalog(JsonConvert.DeserializeObject<List<HeroDefinition>>(json));

        public HeroDefinition Get(string id) => _byId.TryGetValue(id, out var hero) ? hero : null;

        public IReadOnlyList<string> StarterIds => All.Where(h => h.Starter).Select(h => h.Id).ToList();

        private static void Validate(HeroDefinition hero)
        {
            if (string.IsNullOrEmpty(hero.Id)) throw new ArgumentException("A hero has no id.");
            if (hero.Attack <= 0 || hero.Defense <= 0 || hero.Health <= 0)
                throw new ArgumentException("Stats must be positive: " + hero.Id);

            var known = new HashSet<string>(StringComparer.Ordinal);
            foreach (var part in hero.Model)
            {
                var where = hero.Id + "/" + part.Name;
                if (string.IsNullOrEmpty(part.Name) || !known.Add(part.Name)) throw new ArgumentException("Bad part name: " + where);
                if (part.Parent != null && (part.Parent == part.Name || !known.Contains(part.Parent)))
                    throw new ArgumentException("A parent must come before its child: " + where);
                if (part.Shape != "pivot" && part.Shape != "box" && part.Shape != "lathe")
                    throw new ArgumentException("Unknown shape: " + where);
                if (part.Shape == "lathe" && (part.Profile == null || part.Profile.Length < 2 || part.Sides < 3))
                    throw new ArgumentException("Bad lathe: " + where);
            }
        }
    }
}
