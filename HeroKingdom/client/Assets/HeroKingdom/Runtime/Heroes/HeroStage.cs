using System.Collections.Generic;
using HeroKingdom.Core.Heroes;
using Newtonsoft.Json;
using UnityEngine;
using UnityEngine.Rendering;

namespace HeroKingdom.Client.Heroes
{
    /// <summary>The 3D hall behind the main menu: shows one hero and lets the camera orbit around it.</summary>
    public sealed class HeroStage : MonoBehaviour
    {
        private const float Distance = 5.7f;
        private const float MinPitch = -2f;
        private const float MaxPitch = 28f;
        private const float DegreesPerUnit = 0.35f;
        private static readonly Vector3 Focus = new Vector3(0, 0.95f, 0);

        private PartMaterials _materials;
        private Camera _camera;
        private PartModel _model;
        private HeroAnimator _animator;
        private string _heroId;
        private Vector2 _angles = new Vector2(0, 6);
        private Vector2 _target = new Vector2(0, 6);

        public static HeroStage Create(string environmentJson)
        {
            var stage = new GameObject("HeroStage").AddComponent<HeroStage>();
            stage._materials = new PartMaterials();
            var hall = PartModel.Build("Hall", JsonConvert.DeserializeObject<List<ModelPart>>(environmentJson), stage._materials, false);
            hall.transform.SetParent(stage.transform, false);
            stage.SetUpLight();
            stage.SetUpCamera();
            return stage;
        }

        public void Show(HeroDefinition hero)
        {
            if (_heroId == hero.Id) return;
            if (_model != null) Destroy(_model.gameObject);
            _heroId = hero.Id;
            _model = PartModel.Build(hero.Id, hero.Model, _materials, true);
            _model.transform.SetParent(transform, false);
            _animator = _model.gameObject.AddComponent<HeroAnimator>();
            _animator.Setup(_model, hero.AttackStyle);
        }

        /// <param name="drag">Finger movement in UI units; y grows downward.</param>
        public void Orbit(Vector2 drag)
        {
            _target.x += drag.x * DegreesPerUnit;
            _target.y = Mathf.Clamp(_target.y + drag.y * DegreesPerUnit, MinPitch, MaxPitch);
        }

        public bool PlayAttack() => _animator != null && _animator.Attack();

        private void LateUpdate()
        {
            _angles = Vector2.Lerp(_angles, _target, 1f - Mathf.Exp(-12f * Time.deltaTime));
            PlaceCamera();
        }

        private void PlaceCamera()
        {
            // The hero faces +Z, so the camera starts on that side and looks back at it.
            var rotation = Quaternion.Euler(_angles.y, 180f + _angles.x, 0);
            _camera.transform.SetPositionAndRotation(Focus - rotation * Vector3.forward * Distance, rotation);
        }

        private void SetUpCamera()
        {
            var holder = new GameObject("Camera") { tag = "MainCamera" };
            holder.transform.SetParent(transform, false);
            _camera = holder.AddComponent<Camera>();
            holder.AddComponent<AudioListener>();
            _camera.fieldOfView = 32f;
            _camera.nearClipPlane = 0.3f;
            _camera.farClipPlane = 40f;
            _camera.clearFlags = CameraClearFlags.SolidColor;
            _camera.backgroundColor = new Color32(10, 14, 36, 255);
            PlaceCamera();
        }

        private void SetUpLight()
        {
            RenderSettings.skybox = null;
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.36f, 0.38f, 0.62f);
            RenderSettings.ambientEquatorColor = new Color(0.26f, 0.22f, 0.42f);
            RenderSettings.ambientGroundColor = new Color(0.12f, 0.09f, 0.16f);
            AddLight("Key", new Vector3(38, 205, 0), new Color(1f, 0.9f, 0.76f), 1.5f, LightShadows.Soft);
            AddLight("Rim", new Vector3(20, 20, 0), new Color(0.5f, 0.78f, 1f), 0.9f, LightShadows.None);
        }

        private void AddLight(string lightName, Vector3 angles, Color color, float intensity, LightShadows shadows)
        {
            var holder = new GameObject(lightName);
            holder.transform.SetParent(transform, false);
            holder.transform.localEulerAngles = angles;
            var source = holder.AddComponent<Light>();
            source.type = LightType.Directional;
            source.color = color;
            source.intensity = intensity;
            source.shadows = shadows;
        }

        private void OnDestroy() => _materials?.Dispose();
    }
}
