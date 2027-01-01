using System;
using Newtonsoft.Json;

namespace HeroKingdom.Core.Persistence
{
    /// <summary>Typed JSON on top of a key-value store; falls back to the backup when the main copy is damaged.</summary>
    public sealed class JsonStore
    {
        private static readonly JsonSerializerSettings Json = new JsonSerializerSettings
        {
            DateTimeZoneHandling = DateTimeZoneHandling.Utc,
            TypeNameHandling = TypeNameHandling.None
        };

        private readonly IKeyValueStore _store;

        public JsonStore(IKeyValueStore store) => _store = store ?? throw new ArgumentNullException(nameof(store));

        public T Load<T>(string key) where T : class => Parse<T>(_store.Read(key)) ?? Parse<T>(_store.ReadBackup(key));

        public void Save<T>(string key, T value) where T : class =>
            _store.Write(key, JsonConvert.SerializeObject(value, Json));

        private static T Parse<T>(string text) where T : class
        {
            if (string.IsNullOrWhiteSpace(text)) return null;
            try { return JsonConvert.DeserializeObject<T>(text, Json); }
            catch (JsonException) { return null; }
        }
    }
}
