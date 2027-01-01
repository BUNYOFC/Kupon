using System;

namespace HeroKingdom.Core.Audio
{
    /// <summary>
    /// Generates simple placeholder sounds, so the sound settings control something audible
    /// before the final recordings exist. Mono samples in the range -1..1.
    /// </summary>
    public static class PlaceholderSynth
    {
        public const int SampleRate = 22050;

        public static float[] Click() => Tones(0.09f, 0.45f, 40f, 880f, 1320f);
        public static float[] Back() => Tones(0.11f, 0.4f, 34f, 520f, 390f);
        public static float[] Denied() => Tones(0.2f, 0.4f, 16f, 185f, 196f);
        public static float[] Swing()
        {
            var random = new Random(7);
            var data = new float[(int)(SampleRate * 0.28f)];
            var smooth = 0f;
            for (var i = 0; i < data.Length; i++)
            {
                var t = i / (float)data.Length;
                smooth += ((float)random.NextDouble() * 2 - 1 - smooth) * (0.08f + 0.3f * t);
                data[i] = smooth * (float)Math.Sin(Math.PI * t) * 0.8f;
            }
            return data;
        }

        /// <summary>Rising arpeggio for a claimed reward.</summary>
        public static float[] Reward()
        {
            var notes = new[] { 523.25f, 659.25f, 783.99f, 1046.5f };
            var data = new float[(int)(SampleRate * 0.9f)];
            for (var n = 0; n < notes.Length; n++)
            {
                var start = (int)(n * 0.09f * SampleRate);
                for (var i = start; i < data.Length; i++)
                {
                    var t = (i - start) / (float)SampleRate;
                    data[i] += 0.2f * Sine(notes[n], t) * (float)Math.Exp(-6 * t) * Attack(t);
                }
            }
            FadeEnds(data);
            return data;
        }

        /// <summary>Slow four-chord pad. Chord tails wrap to the start, so it loops without a click.</summary>
        public static float[] MenuMusic()
        {
            var chords = new[]
            {
                new[] { 110.00f, 220.00f, 261.63f, 329.63f },
                new[] { 87.31f, 174.61f, 220.00f, 261.63f },
                new[] { 130.81f, 196.00f, 261.63f, 329.63f },
                new[] { 98.00f, 196.00f, 246.94f, 293.66f }
            };
            const float chordSeconds = 4f;
            const float tail = 1.5f;
            var data = new float[(int)(chords.Length * chordSeconds * SampleRate)];
            for (var c = 0; c < chords.Length; c++)
            {
                var start = (int)(c * chordSeconds * SampleRate);
                var length = (int)((chordSeconds + tail) * SampleRate);
                for (var i = 0; i < length; i++)
                {
                    var t = i / (float)SampleRate;
                    var envelope = Math.Min(1f, t / tail) * Math.Min(1f, (chordSeconds + tail - t) / tail);
                    var value = 0f;
                    foreach (var f in chords[c]) value += Sine(f, t) + 0.35f * Sine(f * 2.003f, t);
                    data[(start + i) % data.Length] += value * envelope * 0.07f;
                }
            }
            return data;
        }

        private static float[] Tones(float seconds, float gain, float decay, float from, float to)
        {
            var data = new float[(int)(SampleRate * seconds)];
            for (var i = 0; i < data.Length; i++)
            {
                var t = i / (float)SampleRate;
                var mix = i / (float)data.Length;
                data[i] = gain * ((1 - mix) * Sine(from, t) + mix * Sine(to, t)) * (float)Math.Exp(-decay * t) * Attack(t);
            }
            FadeEnds(data);
            return data;
        }

        private static float Attack(float t) => Math.Min(1f, t / 0.004f);
        private static float Sine(float hz, float t) => (float)Math.Sin(2 * Math.PI * hz * t);

        private static void FadeEnds(float[] data)
        {
            var n = Math.Min(data.Length / 4, SampleRate / 100);
            for (var i = 0; i < n; i++) data[data.Length - 1 - i] *= i / (float)n;
        }
    }
}
