using System.Collections.Generic;
using HeroKingdom.Core.Heroes;
using UnityEngine;

namespace HeroKingdom.Client.Heroes
{
    /// <summary>Idle and attack motion for placeholder models, by rotating their joints. Final models use Animator clips.</summary>
    public sealed class HeroAnimator : MonoBehaviour
    {
        private const float AttackSeconds = 0.9f;

        private sealed class Joint
        {
            public Transform Transform;
            public Vector3 RestPosition;
            public Quaternion RestRotation;
        }

        private readonly Dictionary<string, Joint> _joints = new Dictionary<string, Joint>();
        private AttackStyle _style;
        private float _attackTime = -1f;
        private float _time;

        public bool IsAttacking => _attackTime >= 0f;

        public void Setup(PartModel model, AttackStyle style)
        {
            _style = style;
            foreach (var jointName in new[] { "hips", "torso", "head", "armL", "armR", "foreL", "foreR", "cape", "orb" })
            {
                var t = model.Joint(jointName);
                if (t != null)
                    _joints[jointName] = new Joint { Transform = t, RestPosition = t.localPosition, RestRotation = t.localRotation };
            }
        }

        /// <summary>Returns false while an attack is already playing.</summary>
        public bool Attack()
        {
            if (IsAttacking) return false;
            _attackTime = 0f;
            return true;
        }

        private void Update()
        {
            _time += Time.deltaTime;
            var breath = Mathf.Sin(_time * 1.9f);
            foreach (var joint in _joints.Values) joint.Transform.localRotation = joint.RestRotation;

            if (_joints.TryGetValue("hips", out var hips))
                hips.Transform.localPosition = hips.RestPosition + Vector3.up * (breath * 0.008f);
            Turn("torso", breath * 1.2f, Mathf.Sin(_time * 0.7f) * 2f, 0);
            Turn("head", -breath, Mathf.Sin(_time * 0.55f) * 6f, 0);
            Turn("armL", 0, 0, -1.5f * breath);
            Turn("armR", 0, 0, 1.5f * breath);
            Turn("cape", 3f + Mathf.Sin(_time * 1.4f) * 3f, 0, Mathf.Sin(_time * 0.9f) * 1.5f);
            if (_joints.TryGetValue("orb", out var orb))
            {
                orb.Transform.localPosition = orb.RestPosition + Vector3.up * (Mathf.Sin(_time * 2.4f) * 0.03f);
                orb.Transform.localRotation = Quaternion.Euler(0, _time * 70f, 0);
            }

            if (!IsAttacking) return;
            _attackTime += Time.deltaTime;
            var t = _attackTime / AttackSeconds;
            if (t >= 1f)
            {
                _attackTime = -1f;
                return;
            }
            PlayAttack(t);
        }

        private void PlayAttack(float t)
        {
            // Wind-up, strike and recovery, each 0..1.
            var windUp = Mathf.SmoothStep(0, 1, t / 0.35f);
            var strike = Mathf.SmoothStep(0, 1, (t - 0.35f) / 0.15f);
            var recover = 1f - Mathf.SmoothStep(0, 1, (t - 0.65f) / 0.35f);
            switch (_style)
            {
                case AttackStyle.Swing:
                    Turn("armR", (-110f * windUp + 100f * strike) * recover, 0, 0);
                    Turn("torso", (-6f * windUp + 22f * strike) * recover, (22f * windUp - 50f * strike) * recover, 0);
                    Turn("cape", 22f * strike * recover, 0, 0);
                    break;
                case AttackStyle.Cast:
                    Turn("armR", (-50f * windUp + 20f * strike) * recover, 0, 0);
                    Turn("armL", -48f * strike * recover, 0, 0);
                    Turn("torso", (-8f * windUp + 16f * strike) * recover, 0, 0);
                    break;
                case AttackStyle.Shoot:
                    Turn("armL", -38f * windUp * recover, 0, 0);
                    Turn("armR", -80f * windUp * recover, 0, 0);
                    Turn("foreR", -75f * windUp * (1f - strike) * recover, 0, 0);
                    Turn("torso", -3f * strike * recover, 0, 0);
                    break;
            }
        }

        private void Turn(string jointName, float x, float y, float z)
        {
            if (_joints.TryGetValue(jointName, out var joint)) joint.Transform.localRotation *= Quaternion.Euler(x, y, z);
        }
    }
}
