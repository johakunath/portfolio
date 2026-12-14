// Films four moments of Winzig im Altbau picture by picture (30 a second). winzig.mjs puts this file into a private
// COPY of the Unity project and starts it there; the game folder and its saved games are never touched.
// Places, models, cat, family and toys are the game's own. Staged are: who starts where, a few lights, the camera.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Winzig.Core;
using Winzig.Dangers;
using Winzig.Player;

namespace Winzig.EditorTools
{
    [InitializeOnLoad]
    public static class WinzigFilm
    {
        const string Flag = "winzig.film";
        static WinzigFilm() { EditorApplication.playModeStateChanged += OnState; }
        public static void Run()
        {
            EditorSceneManager.OpenScene("Assets/Game/Scenes/Room.unity");
            SessionState.SetBool(Flag, true);
            EditorApplication.EnterPlaymode();
        }
        static void OnState(PlayModeStateChange s)
        {
            if (s != PlayModeStateChange.EnteredPlayMode || !SessionState.GetBool(Flag, false)) return;
            SessionState.EraseBool(Flag);
            new GameObject("FilmDriver").AddComponent<FilmDriver>();
        }
        public static string Arg(string name, string fallback)
        {
            var a = Environment.GetCommandLineArgs();
            int i = Array.IndexOf(a, name);
            return i >= 0 && i + 1 < a.Length ? a[i + 1] : fallback;
        }
    }

    [DefaultExecutionOrder(30000)] // after the game has moved everything
    public class FilmDriver : MonoBehaviour
    {
        static readonly Color Warm = new(1f, .78f, .52f), Cool = new(.6f, .78f, 1f);
        static readonly Vector3 Up = Vector3.up;
        Game G => Game.I;
        WinzlingController P => G.player;
        Vector3 PP => P.transform.position;
        Camera cam; RenderTexture target; Texture2D picture; DepthOfField blur; ColorAdjustments grade;
        readonly List<Light> lights = new();
        string dir, shot; int n, count; Action<float> aim; Action always;
        float started;

        // ---------------------------------------------------------------- shots
        /// <summary>Hallway in the evening: the hero runs from the slippers of somebody who has just come home.</summary>
        IEnumerator Feet()
        {
            var feet = FindAnyObjectByType<GiantFeet>(); var cat = FindAnyObjectByType<Cat>();
            G.dayNight.SetTime(At(17.5f)); cat.ResetToBed(); cat.enabled = false;
            yield return Wait(.3f);
            feet.ResetFeet(); feet.Begin(feet.Find("abend"));
            Vector3 a = feet.PlantAt(8), b = feet.PlantAt(9), d = (feet.PlantAt(10) - a).normalized, r = Vector3.Cross(Up, d), mid = (a + b) / 2f;
            Put(mid + d * .02f + Up * .001f, d);
            Spot(mid + d * .9f + Up * .7f + r * .2f, mid - d * .2f + Up * .1f, Warm, 3f, 80f); Lamp(mid - d * .4f + Up * .6f + r * .3f, Cool, .5f);
            grade.postExposure.value = .8f;
            yield return Until(() => feet.Stomps >= 5, 8f);
            yield return Shoot("feet", 90, k => Cam(PP + d * .085f + r * .022f + Up * .011f, PP + Up * .031f, 62f), d);
            cat.enabled = true;
        }

        /// <summary>Bathtub: a ride on the rubber duck.</summary>
        IEnumerator Duck()
        {
            var duck = FindObjectsByType<World.ToyTrain>(FindObjectsSortMode.None).First(t => !t.primary); var car = duck.cars[0];
            G.dayNight.SetTime(At(11f)); duck.running = true;
            Put(car.position + Up * .024f, car.forward);
            Lamp(car.position - car.right * .22f - car.forward * .12f + Up * .25f, Warm, .22f).transform.SetParent(car);
            grade.postExposure.value = .2f;
            yield return Wait(1f);
            yield return Shoot("duck", 66, k => Cam(car.position - car.right * .1f + car.forward * Mathf.Lerp(.035f, -.03f, k) + Up * Mathf.Lerp(.036f, .046f, k), car.position + car.forward * .01f + Up * .031f, 46f));
        }

        /// <summary>Children's room: a ride on the wagon of the wooden train.</summary>
        IEnumerator Train()
        {
            var train = World.ToyTrain.I; Transform wagon = train.cars[1], loco = train.cars[0];
            G.dayNight.SetTime(At(10f));
            Put(wagon.position + Up * .0115f, wagon.forward);
            foreach (var side in new[] { .35f, -.1f }) Lamp(wagon.position + wagon.right * side + wagon.forward * .2f + Up * .35f, side > 0 ? Warm : Cool, .2f).transform.SetParent(wagon);
            grade.postExposure.value = .65f;
            yield return Wait(1f);
            yield return Shoot("train", 66, k => Cam(wagon.position + wagon.right * .1f - wagon.forward * .07f + Up * .035f, Vector3.Lerp(wagon.position, loco.position, .55f) + Up * .024f, 46f));
        }

        /// <summary>Hallway: the cat strides past behind the running hero. Still and last shot.</summary>
        IEnumerator CatWalk()
        {
            var cat = FindAnyObjectByType<Cat>();
            // no "!" over the cat, and it does not notice the hero: its hunting pose does not look right from below
            const BindingFlags any = BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic;
            var marker = typeof(Cat).GetField("marker", any); var suspicion = typeof(Cat).GetProperty("Suspicion", any);
            if (marker.GetValue(cat) is Transform m) { m.gameObject.SetActive(false); marker.SetValue(cat, null); }
            always = () => suspicion.SetValue(cat, 0f);
            G.dayNight.SetTime(At(16f)); cat.ResetToBed();
            yield return Until(() => cat.Current == Cat.State.Patrol, 4f);
            // it turns round at the far end of its walk; from there it is brought close to the hero
            cat.transform.SetPositionAndRotation(new Vector3(3.1f, 0, -1.3f), Quaternion.LookRotation(Vector3.right));
            yield return Until(() => cat.transform.forward.x < -.97f, 14f);
            cat.transform.SetPositionAndRotation(new Vector3(1.25f, 0, -1.4f), Quaternion.LookRotation(Vector3.left));
            Vector3 p = new(.3f, .001f, -1.1f);
            Put(p, Vector3.left);
            Spot(p + new Vector3(-.7f, .55f, .6f), p + new Vector3(.1f, .15f, -.3f), Warm, 1f, 95f); Lamp(p + new Vector3(-.2f, .2f, .22f), Warm, .1f, 1f);
            grade.postExposure.value = .85f;
            yield return Until(() => cat.transform.position.x < .95f, 14f);
            yield return Shoot("cat", 75, k => Cam(PP + new Vector3(-.085f, .0115f, .035f), PP + new Vector3(.2f, .1f, -.1f), 60f, .1f), Vector3.left);
            always = null;
        }

        // ---------------------------------------------------------------- tools
        IEnumerator Main()
        {
            yield return null; yield return null;
            dir = WinzigFilm.Arg("-filmout", "film"); Directory.CreateDirectory(dir);
            Time.captureFramerate = 30; AudioListener.volume = 0f;
            target = new RenderTexture(1920, 1200, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB) { antiAliasing = 4 };
            picture = new Texture2D(1920, 1200, TextureFormat.RGB24, false);
            G.hud.HideMain(); G.MenuOpen = false; G.StartNewGame(); G.dayNight.Paused = true;
            foreach (var c in FindObjectsByType<Canvas>(FindObjectsInactive.Include, FindObjectsSortMode.None)) if (c.renderMode != RenderMode.WorldSpace) c.enabled = false;
            cam = G.cam.GetComponent<Camera>(); cam.nearClipPlane = .004f; G.cam.enabled = false; G.cam.InputEnabled = false;
            if (cam.GetComponent("AutoFocus") is Behaviour focus) focus.enabled = false;
            foreach (var v in FindObjectsByType<Volume>(FindObjectsSortMode.None))
                if (v.profile && v.profile.TryGet<DepthOfField>(out var d)) { blur = d; blur.focusDistance.overrideState = blur.aperture.overrideState = true; }
            var volume = new GameObject("FilmGrade").AddComponent<Volume>(); volume.isGlobal = true; volume.priority = 100; volume.profile = ScriptableObject.CreateInstance<VolumeProfile>();
            grade = volume.profile.Add<ColorAdjustments>(); grade.postExposure.overrideState = true;
            yield return Wait(1.5f);
            var shots = new Dictionary<string, Func<IEnumerator>> { ["feet"] = Feet, ["duck"] = Duck, ["train"] = Train, ["cat"] = CatWalk };
            foreach (var s in WinzigFilm.Arg("-shots", "feet,duck,train,cat").Split(','))
            {
                foreach (var l in lights) if (l) Destroy(l.gameObject);
                lights.Clear(); CrawlerSpawner.Clear();
                yield return shots[s]();
            }
        }

        /// <summary>Saves frames, with the camera set by look (0 to 1 over the shot). run: direction the hero runs in.</summary>
        IEnumerator Shoot(string name, int frames, Action<float> look, Vector3 run = default)
        {
            shot = name; n = 0; count = frames; aim = look;
            while (n < count)
            {
                Vector3 f = Vector3.ProjectOnPlane(P.cameraTransform.forward, Up).normalized;
                GameInput.ScriptSprint = run != default;
                GameInput.ScriptMove = new Vector2(Vector3.Dot(run, Vector3.Cross(Up, f)), Vector3.Dot(run, f));
                G.Stats.Reset(); // never hungry, tired or hurt
                yield return null;
            }
            aim = null; GameInput.ScriptSprint = false; GameInput.ScriptMove = Vector2.zero;
            Debug.Log($"[Film] {name} {frames}");
        }

        void LateUpdate()
        {
            always?.Invoke();
            if (aim == null || n >= count) return;
            aim(n / (count - 1f));
            cam.targetTexture = target; cam.Render(); if (n == 0) cam.Render();
            var before = RenderTexture.active; RenderTexture.active = target;
            picture.ReadPixels(new Rect(0, 0, target.width, target.height), 0, 0); picture.Apply(); RenderTexture.active = before;
            File.WriteAllBytes(Path.Combine(dir, $"{shot}-{n:000}.jpg"), picture.EncodeToJPG(95));
            n++;
        }

        void Cam(Vector3 eye, Vector3 look, float fov, float focus = 0f)
        {
            cam.transform.position = eye; cam.transform.LookAt(look); cam.fieldOfView = fov;
            if (blur) { blur.focusDistance.value = Mathf.Max(.02f, focus > 0 ? focus : Vector3.Distance(eye, look)); blur.aperture.value = 32f; }
        }

        Light Lamp(Vector3 pos, Color c, float intensity, float range = 2f)
        {
            var l = new GameObject("FilmLight").AddComponent<Light>();
            l.type = LightType.Point; l.transform.position = pos; l.color = c; l.intensity = intensity; l.range = range; l.shadows = LightShadows.None;
            lights.Add(l); return l;
        }
        void Spot(Vector3 pos, Vector3 at, Color c, float intensity, float angle)
        {
            var l = Lamp(pos, c, intensity, 3f); l.type = LightType.Spot; l.spotAngle = angle; l.innerSpotAngle = angle / 2f; l.shadows = LightShadows.Soft; l.shadowNearPlane = .02f; l.transform.LookAt(at);
        }

        static float At(float hour) => Mathf.Repeat((hour - 6f) / 24f, 1f); // the game's day starts at six
        void Put(Vector3 pos, Vector3 facing) { P.Teleport(pos, Quaternion.LookRotation(new Vector3(facing.x, 0, facing.z)).eulerAngles.y); G.cam.SnapBehind(); }
        IEnumerator Wait(float s) { for (float t = 0; t < s; t += Time.deltaTime) yield return null; }
        IEnumerator Until(Func<bool> done, float s) { for (float t = 0; t < s && !done(); t += Time.deltaTime) yield return null; }

        // a mistake or a hang must end Unity, nobody is there to close it
        void Start() { started = Time.realtimeSinceStartup; StartCoroutine(Guard()); }
        void Update() { if (Time.realtimeSinceStartup - started > 1500f) EditorApplication.Exit(2); }
        IEnumerator Guard()
        {
            var stack = new Stack<IEnumerator>(); stack.Push(Main());
            while (stack.Count > 0)
            {
                bool more;
                try { more = stack.Peek().MoveNext(); }
                catch (Exception e) { Debug.Log("[Film] " + e); EditorApplication.Exit(1); yield break; }
                if (!more) stack.Pop();
                else if (stack.Peek().Current is IEnumerator inner) stack.Push(inner);
                else yield return stack.Peek().Current;
            }
            EditorApplication.Exit(0);
        }
    }
}
