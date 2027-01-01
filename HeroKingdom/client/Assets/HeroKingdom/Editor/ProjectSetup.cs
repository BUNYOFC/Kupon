using System.IO;
using HeroKingdom.Client.App;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.UIElements;
using GraphicsTier = HeroKingdom.Core.Settings.GraphicsTier;

namespace HeroKingdom.EditorTools
{
    /// <summary>
    /// Creates everything that needs the Unity editor: render pipeline assets, materials, UI panel settings,
    /// quality levels, player settings and the Boot scene. Runs by itself the first time the project is opened
    /// and can be run again from the menu; existing assets are kept.
    /// </summary>
    public static class ProjectSetup
    {
        private const string Render = "Assets/HeroKingdom/Resources/HK/Render";
        private const string ScenePath = "Assets/HeroKingdom/Scenes/Boot.unity";

        [InitializeOnLoadMethod]
        private static void RunOnFirstOpen()
        {
            EditorApplication.delayCall += () =>
            {
                if (!File.Exists(ScenePath) && !EditorApplication.isPlayingOrWillChangePlaymode) Run();
            };
        }

        [MenuItem("Hero Kingdom/Set Up Project")]
        public static void Run()
        {
            Directory.CreateDirectory(Render);
            Directory.CreateDirectory(Path.GetDirectoryName(ScenePath));
            AssetDatabase.Refresh();

            // Linear color has to be set before the materials and the scene are made.
            ConfigurePlayer();
            var pipelines = new[]
            {
                Pipeline(GraphicsTier.Low, 0.75f, 1, false, 512),
                Pipeline(GraphicsTier.Medium, 0.9f, 2, true, 1024),
                Pipeline(GraphicsTier.High, 1f, 4, true, 2048)
            };
            GraphicsSettings.defaultRenderPipeline = pipelines[(int)GraphicsTier.Medium];
            ConfigureQuality(pipelines);
            CreateMaterial("HK_Lit", false);
            CreateMaterial("HK_Glow", true);
            CreatePanelSettings();
            AssetDatabase.SaveAssets();
            CreateBootScene();
            Debug.Log("Hero Kingdom: project setup finished. Open Assets/HeroKingdom/Scenes/Boot and press Play.");
        }

        private static UniversalRenderPipelineAsset Pipeline(GraphicsTier tier, float renderScale, int msaa, bool shadows, int shadowMap)
        {
            var path = Render + "/URP_" + tier + ".asset";
            var existing = AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>(path);
            if (existing != null) return existing;

            var renderer = ScriptableObject.CreateInstance<UniversalRendererData>();
            renderer.postProcessData = AssetDatabase.LoadAssetAtPath<PostProcessData>(
                UniversalRenderPipelineAsset.packagePath + "/Runtime/Data/PostProcessData.asset");
            AssetDatabase.CreateAsset(renderer, Render + "/URP_" + tier + "_Renderer.asset");

            var pipeline = UniversalRenderPipelineAsset.Create(renderer);
            pipeline.renderScale = renderScale;
            pipeline.msaaSampleCount = msaa;
            pipeline.shadowDistance = 14f;
            AssetDatabase.CreateAsset(pipeline, path);

            // These have no public setter.
            var data = new SerializedObject(pipeline);
            Property(data, "m_SupportsHDR").boolValue = false;
            Property(data, "m_MainLightShadowsSupported").boolValue = shadows;
            Property(data, "m_MainLightShadowmapResolution").intValue = shadowMap;
            Property(data, "m_SoftShadowsSupported").boolValue = shadows;
            data.ApplyModifiedPropertiesWithoutUndo();
            return pipeline;
        }

        private static void ConfigureQuality(RenderPipelineAsset[] pipelines)
        {
            var settings = new SerializedObject(AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/QualitySettings.asset")[0]);
            var levels = Property(settings, "m_QualitySettings");
            levels.arraySize = pipelines.Length;
            for (var i = 0; i < pipelines.Length; i++)
            {
                var level = levels.GetArrayElementAtIndex(i);
                level.FindPropertyRelative("name").stringValue = ((GraphicsTier)i).ToString();
                level.FindPropertyRelative("vSyncCount").intValue = 0;
                level.FindPropertyRelative("customRenderPipeline").objectReferenceValue = pipelines[i];
            }
            var perPlatform = Property(settings, "m_PerPlatformDefaultQuality");
            for (var i = 0; i < perPlatform.arraySize; i++)
                perPlatform.GetArrayElementAtIndex(i).FindPropertyRelative("second").intValue = (int)GraphicsTier.Medium;
            settings.ApplyModifiedPropertiesWithoutUndo();
            QualitySettings.SetQualityLevel((int)GraphicsTier.Medium, true);
        }

        private static void CreateMaterial(string materialName, bool glow)
        {
            var path = Render + "/" + materialName + ".mat";
            if (AssetDatabase.LoadAssetAtPath<Material>(path) != null) return;
            var material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            if (glow)
            {
                material.EnableKeyword("_EMISSION");
                material.globalIlluminationFlags = MaterialGlobalIlluminationFlags.None;
                material.SetColor("_EmissionColor", Color.white);
            }
            AssetDatabase.CreateAsset(material, path);
        }

        private static void CreatePanelSettings()
        {
            const string path = Render + "/PanelSettings.asset";
            if (AssetDatabase.LoadAssetAtPath<PanelSettings>(path) != null) return;
            var panel = ScriptableObject.CreateInstance<PanelSettings>();
            panel.themeStyleSheet = AssetDatabase.LoadAssetAtPath<ThemeStyleSheet>("Assets/HeroKingdom/Resources/HK/UI/Runtime.tss");
            panel.scaleMode = PanelScaleMode.ScaleWithScreenSize;
            panel.referenceResolution = new Vector2Int(1280, 720);
            panel.screenMatchMode = PanelScreenMatchMode.MatchWidthOrHeight;
            panel.match = 1f;
            AssetDatabase.CreateAsset(panel, path);
        }

        private static void ConfigurePlayer()
        {
            PlayerSettings.companyName = "Hero Kingdom";
            PlayerSettings.productName = "Hero Kingdom";
            PlayerSettings.bundleVersion = "0.1.0";
            PlayerSettings.colorSpace = ColorSpace.Linear;
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.AutoRotation;
            PlayerSettings.allowedAutorotateToLandscapeLeft = true;
            PlayerSettings.allowedAutorotateToLandscapeRight = true;
            PlayerSettings.allowedAutorotateToPortrait = false;
            PlayerSettings.allowedAutorotateToPortraitUpsideDown = false;

            // Development id. The store id cannot be changed after the first release; decide it before phase 7.
            foreach (var target in new[] { NamedBuildTarget.Android, NamedBuildTarget.iOS })
            {
                PlayerSettings.SetApplicationIdentifier(target, "com.herokingdom.dev");
                PlayerSettings.SetScriptingBackend(target, ScriptingImplementation.IL2CPP);
            }
            PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64 | AndroidArchitecture.ARMv7;
            PlayerSettings.Android.minSdkVersion = AndroidSdkVersions.AndroidApiLevel26;
            PlayerSettings.Android.targetSdkVersion = AndroidSdkVersions.AndroidApiLevelAuto;
            PlayerSettings.iOS.targetOSVersionString = "15.0";
        }

        private static void CreateBootScene()
        {
            if (!File.Exists(ScenePath))
            {
                // Never throw away a scene the user is working on.
                if (!Application.isBatchMode && !EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
                var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
                new GameObject("Game").AddComponent<GameBootstrap>();
                EditorSceneManager.SaveScene(scene, ScenePath);
            }
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
        }

        private static SerializedProperty Property(SerializedObject target, string propertyName) =>
            target.FindProperty(propertyName) ?? throw new System.InvalidOperationException(
                "Unity changed the setting '" + propertyName + "' on " + target.targetObject.name + ".");
    }
}
