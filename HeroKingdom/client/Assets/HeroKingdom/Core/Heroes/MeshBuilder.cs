using System;
using System.Collections.Generic;

namespace HeroKingdom.Core.Heroes
{
    /// <summary>Flat-shaded triangles: every three positions are one triangle, clockwise seen from outside (Unity's order).</summary>
    public sealed class MeshData
    {
        public readonly List<float> Positions = new List<float>();
        public int VertexCount => Positions.Count / 3;

        internal void Triangle(float[] a, float[] b, float[] c)
        {
            Positions.AddRange(a);
            Positions.AddRange(b);
            Positions.AddRange(c);
        }

        internal void Quad(float[] a, float[] b, float[] c, float[] d)
        {
            Triangle(a, b, c);
            Triangle(a, c, d);
        }
    }

    public static class MeshBuilder
    {
        public static MeshData Build(ModelPart part) => part.Shape switch
        {
            "box" => Box(),
            "lathe" => Lathe(part.Profile, part.Sides),
            _ => throw new ArgumentException("No mesh for shape " + part.Shape)
        };

        /// <summary>Unit cube around the origin.</summary>
        public static MeshData Box()
        {
            var mesh = new MeshData();
            for (var axis = 0; axis < 3; axis++)
            for (var sign = -1; sign <= 1; sign += 2)
            {
                int u = (axis + 1) % 3, v = (axis + 2) % 3;
                float[] Corner(float cu, float cv)
                {
                    var p = new float[3];
                    p[axis] = 0.5f * sign;
                    p[u] = cu;
                    p[v] = cv;
                    return p;
                }
                float[] a = Corner(-.5f, -.5f), b = Corner(.5f, -.5f), c = Corner(.5f, .5f), d = Corner(-.5f, .5f);
                // (b-a) x (c-a) points along +axis; Unity's front faces use exactly that cross product.
                if (sign > 0) mesh.Quad(a, b, c, d);
                else mesh.Quad(a, d, c, b);
            }
            return mesh;
        }

        /// <summary>Spins a [radius, y] outline, given from bottom to top, around the Y axis and caps open ends.</summary>
        public static MeshData Lathe(float[][] profile, int sides)
        {
            var mesh = new MeshData();
            float[] Point(float[] p, int i)
            {
                var angle = 2 * Math.PI * (i % sides) / sides;
                return new[] { (float)(p[0] * Math.Cos(angle)), p[1], (float)(p[0] * Math.Sin(angle)) };
            }

            for (var r = 0; r < profile.Length - 1; r++)
            for (var i = 0; i < sides; i++)
            {
                float[] low = profile[r], high = profile[r + 1];
                float[] a = Point(low, i), b = Point(high, i), c = Point(high, i + 1), d = Point(low, i + 1);
                if (low[0] <= 0) mesh.Triangle(a, b, c);
                else if (high[0] <= 0) mesh.Triangle(a, b, d);
                else mesh.Quad(a, b, c, d);
            }

            float[] bottom = profile[0], top = profile[profile.Length - 1];
            for (var i = 0; i < sides; i++)
            {
                if (bottom[0] > 0) mesh.Triangle(new[] { 0, bottom[1], 0 }, Point(bottom, i), Point(bottom, i + 1));
                if (top[0] > 0) mesh.Triangle(new[] { 0, top[1], 0 }, Point(top, i + 1), Point(top, i));
            }
            return mesh;
        }
    }
}
