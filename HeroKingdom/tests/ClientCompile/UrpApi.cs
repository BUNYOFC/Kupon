// URP ships as source, not as a DLL. These are the signatures ProjectSetup uses, copied from
// com.unity.render-pipelines.universal 17.3.0. For type checking only; never part of the game.
namespace UnityEngine.Rendering.Universal
{
    public abstract class ScriptableRendererData : ScriptableObject { }
    public class PostProcessData : ScriptableObject { }
    public class UniversalRendererData : ScriptableRendererData { public PostProcessData postProcessData = null; }

    public class UniversalRenderPipelineAsset : RenderPipelineAsset
    {
        public static readonly string packagePath = "Packages/com.unity.render-pipelines.universal";
        public static UniversalRenderPipelineAsset Create(ScriptableRendererData rendererData = null) => null;
        public float renderScale { get; set; }
        public int msaaSampleCount { get; set; }
        public float shadowDistance { get; set; }
        protected override RenderPipeline CreatePipeline() => null;
    }
}
