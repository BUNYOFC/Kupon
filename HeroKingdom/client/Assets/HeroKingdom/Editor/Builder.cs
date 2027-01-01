using System.IO;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace HeroKingdom.EditorTools
{
    public static class Builder
    {
        /// <summary>
        /// Makes a test APK. Also works from a command line:
        /// Unity -batchmode -quit -projectPath client -executeMethod HeroKingdom.EditorTools.Builder.AndroidTestApk
        /// </summary>
        [MenuItem("Hero Kingdom/Build Android Test APK")]
        public static void AndroidTestApk()
        {
            ProjectSetup.Run();
            Directory.CreateDirectory("Builds");
            var report = BuildPipeline.BuildPlayer(new BuildPlayerOptions
            {
                scenes = new[] { "Assets/HeroKingdom/Scenes/Boot.unity" },
                locationPathName = "Builds/HeroKingdom-test.apk",
                target = BuildTarget.Android,
                options = BuildOptions.Development // The local test backend only exists in development builds.
            });
            if (report.summary.result != BuildResult.Succeeded)
                throw new BuildFailedException("Android build failed: " + report.summary.totalErrors + " error(s).");
            Debug.Log("APK ready: " + Path.GetFullPath(report.summary.outputPath));
        }
    }
}
