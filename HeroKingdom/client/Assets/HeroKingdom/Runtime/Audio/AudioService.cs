using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using HeroKingdom.Core.Audio;
using HeroKingdom.Core.Settings;
using UnityEngine;

namespace HeroKingdom.Client.Audio
{
    public enum Sfx { Click, Back, Denied, Reward, Swing }

    /// <summary>Music and effects with separate volumes. Clips are synthesized placeholders for now.</summary>
    public sealed class AudioService : MonoBehaviour
    {
        private readonly Dictionary<Sfx, AudioClip> _clips = new Dictionary<Sfx, AudioClip>();
        private AudioSource _music;
        private AudioSource _sfx;

        private void Awake()
        {
            _music = AddSource();
            _music.loop = true;
            _sfx = AddSource();
            _clips[Sfx.Click] = ToClip("click", PlaceholderSynth.Click());
            _clips[Sfx.Back] = ToClip("back", PlaceholderSynth.Back());
            _clips[Sfx.Denied] = ToClip("denied", PlaceholderSynth.Denied());
            _clips[Sfx.Reward] = ToClip("reward", PlaceholderSynth.Reward());
            _clips[Sfx.Swing] = ToClip("swing", PlaceholderSynth.Swing());
        }

        public void ApplyVolumes(GameSettings settings)
        {
            _music.volume = ToGain(settings.MusicVolume);
            _sfx.volume = ToGain(settings.SfxVolume);
        }

        public void Play(Sfx sound) => _sfx.PlayOneShot(_clips[sound]);

        public async void StartMenuMusic()
        {
            try
            {
                // Generating the loop takes a noticeable moment on slow phones, so keep it off the main thread.
                var samples = await Task.Run(PlaceholderSynth.MenuMusic);
                if (this == null) return;
                _music.clip = ToClip("menu_music", samples);
                _music.Play();
            }
            catch (Exception e)
            {
                Debug.LogException(e); // The game is playable without music.
            }
        }

        /// <summary>Hearing is logarithmic; squaring makes the steps feel even.</summary>
        private static float ToGain(int step)
        {
            var linear = step / (float)GameSettings.VolumeSteps;
            return linear * linear;
        }

        private AudioSource AddSource()
        {
            var source = gameObject.AddComponent<AudioSource>();
            source.playOnAwake = false;
            source.spatialBlend = 0f;
            return source;
        }

        private static AudioClip ToClip(string name, float[] samples)
        {
            var clip = AudioClip.Create(name, samples.Length, 1, PlaceholderSynth.SampleRate, false);
            clip.SetData(samples, 0);
            return clip;
        }
    }
}
