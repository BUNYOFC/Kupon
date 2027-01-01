using HeroKingdom.Client.App;
using UnityEngine.UIElements;

namespace HeroKingdom.Client.UI
{
    /// <summary>A short message above every screen.</summary>
    public sealed class Toast
    {
        private const long VisibleMs = 2800;
        private readonly VisualElement _box;
        private readonly Label _label;
        private IVisualElementScheduledItem _hide;

        public Toast(VisualElement box, Label label)
        {
            _box = box;
            _label = label;
        }

        public void Show(string message)
        {
            _label.text = message;
            _box.AddToClassList("toast--on");
            _hide?.Pause();
            _hide = _box.schedule.Execute(() => _box.RemoveFromClassList("toast--on")).StartingIn(VisibleMs);
        }
    }

    public sealed class OverlayView : ViewBase
    {
        public Toast Toast { get; }

        public OverlayView(GameContext game) : base(game, "Overlay")
        {
            Toast = new Toast(Find<VisualElement>("toast"), Find<Label>("toast-text"));
            Find<VisualElement>("test-badge").style.display =
                game.Session.IsTestBackend ? DisplayStyle.Flex : DisplayStyle.None;
            game.Text.Changed += Translate;
        }
    }
}
