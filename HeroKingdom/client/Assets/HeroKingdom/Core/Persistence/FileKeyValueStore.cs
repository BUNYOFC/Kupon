using System;
using System.IO;
using System.Text;

namespace HeroKingdom.Core.Persistence
{
    /// <summary>
    /// One file per key. Writes go to a temporary file first and then replace the real one,
    /// so an app that is killed in the middle of a save does not lose the old data.
    /// </summary>
    public sealed class FileKeyValueStore : IKeyValueStore
    {
        private static readonly UTF8Encoding Utf8 = new UTF8Encoding(false);
        private readonly string _directory;

        public FileKeyValueStore(string directory)
        {
            _directory = directory;
            Directory.CreateDirectory(_directory);
        }

        public string Read(string key) => ReadFile(PathOf(key));

        public string ReadBackup(string key) => ReadFile(PathOf(key) + ".bak");

        public void Write(string key, string value)
        {
            var path = PathOf(key);
            var temp = path + ".tmp";
            File.WriteAllText(temp, value, Utf8);
            if (File.Exists(path)) File.Copy(path, path + ".bak", true);
            if (File.Exists(path)) File.Delete(path);
            File.Move(temp, path);
        }

        private static string ReadFile(string path) => File.Exists(path) ? File.ReadAllText(path, Utf8) : null;

        private string PathOf(string key)
        {
            foreach (var c in key)
                if (!char.IsLetterOrDigit(c) && c != '_' && c != '-')
                    throw new ArgumentException("Invalid storage key: " + key, nameof(key));
            return Path.Combine(_directory, key + ".json");
        }
    }
}
