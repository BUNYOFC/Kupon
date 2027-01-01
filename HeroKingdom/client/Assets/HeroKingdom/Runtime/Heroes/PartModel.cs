using System.Collections.Generic;
using HeroKingdom.Core.Heroes;
using UnityEngine;
using UnityEngine.Rendering;

namespace HeroKingdom.Client.Heroes
{
    /// <summary>
    /// A placeholder model built from ModelPart data. Parts that hang on the same joint and share a
    /// material become one mesh, which keeps the draw call count low on phones.
    /// </summary>
    public sealed class PartModel : MonoBehaviour
    {
        private sealed class Batch
        {
            public Transform Joint;
            public Material Material;
            public readonly List<Vector3> Vertices = new List<Vector3>();
        }

        private readonly Dictionary<string, Transform> _joints = new Dictionary<string, Transform>();
        private readonly List<Mesh> _meshes = new List<Mesh>();

        public Transform Joint(string jointName) => _joints.TryGetValue(jointName, out var joint) ? joint : null;

        public static PartModel Build(string modelName, IReadOnlyList<ModelPart> parts, PartMaterials materials, bool castShadows)
        {
            var model = new GameObject(modelName).AddComponent<PartModel>();
            var batches = new Dictionary<(Transform, Material), Batch>();

            foreach (var part in parts)
            {
                var parent = part.Parent == null ? model.transform : model._joints[part.Parent];
                if (part.Shape == "pivot")
                {
                    var joint = new GameObject(part.Name).transform;
                    joint.SetParent(parent, false);
                    joint.localPosition = ToVector(part.Pos);
                    joint.localEulerAngles = ToVector(part.Rot);
                    model._joints[part.Name] = joint;
                    continue;
                }

                var material = materials.Get(part);
                if (!batches.TryGetValue((parent, material), out var batch))
                    batches[(parent, material)] = batch = new Batch { Joint = parent, Material = material };

                var matrix = Matrix4x4.TRS(ToVector(part.Pos), Quaternion.Euler(ToVector(part.Rot)), ToVector(part.Size));
                var positions = MeshBuilder.Build(part).Positions;
                for (var i = 0; i < positions.Count; i += 3)
                    batch.Vertices.Add(matrix.MultiplyPoint3x4(new Vector3(positions[i], positions[i + 1], positions[i + 2])));
            }

            foreach (var batch in batches.Values) model.AddMesh(batch, castShadows);
            return model;
        }

        private void AddMesh(Batch batch, bool castShadows)
        {
            var indices = new int[batch.Vertices.Count];
            for (var i = 0; i < indices.Length; i++) indices[i] = i;

            var mesh = new Mesh { name = name + "_part" };
            if (indices.Length > 65535) mesh.indexFormat = IndexFormat.UInt32;
            mesh.SetVertices(batch.Vertices);
            mesh.SetTriangles(indices, 0);
            mesh.RecalculateNormals();
            mesh.UploadMeshData(true);
            _meshes.Add(mesh);

            var part = new GameObject("mesh");
            part.transform.SetParent(batch.Joint, false);
            part.AddComponent<MeshFilter>().sharedMesh = mesh;
            var meshRenderer = part.AddComponent<MeshRenderer>();
            meshRenderer.sharedMaterial = batch.Material;
            meshRenderer.shadowCastingMode = castShadows ? ShadowCastingMode.On : ShadowCastingMode.Off;
        }

        // Runtime meshes are not garbage collected.
        private void OnDestroy()
        {
            foreach (var mesh in _meshes) Destroy(mesh);
        }

        private static Vector3 ToVector(float[] v) => new Vector3(v[0], v[1], v[2]);
    }
}
