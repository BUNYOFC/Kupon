namespace HeroKingdom.Core.Persistence
{
    public interface IKeyValueStore
    {
        /// <summary>Returns null when nothing is stored under the key.</summary>
        string Read(string key);
        void Write(string key, string value);

        /// <summary>The copy kept from the write before the last one, or null.</summary>
        string ReadBackup(string key);
    }
}
