using System;
using System.Collections.Generic;

namespace HeroKingdom.Core.Navigation
{
    public enum ScreenId { MainMenu, Settings, Profile, Inbox, Credits }

    /// <summary>Which screen is open, and where "back" leads. The root screen is never closed.</summary>
    public sealed class ScreenStack
    {
        private readonly List<ScreenId> _stack = new List<ScreenId>();

        public ScreenStack(ScreenId root) => _stack.Add(root);

        public ScreenId Current => _stack[_stack.Count - 1];
        public bool CanGoBack => _stack.Count > 1;

        /// <summary>Previous screen, new screen.</summary>
        public event Action<ScreenId, ScreenId> Changed;

        public void Open(ScreenId id)
        {
            if (id == Current) return;
            var from = Current;
            var existing = _stack.IndexOf(id);
            // Opening a screen that is already below unwinds to it, so the stack cannot grow in circles.
            if (existing >= 0) _stack.RemoveRange(existing + 1, _stack.Count - existing - 1);
            else _stack.Add(id);
            Changed?.Invoke(from, id);
        }

        public bool Back()
        {
            if (!CanGoBack) return false;
            var from = Current;
            _stack.RemoveAt(_stack.Count - 1);
            Changed?.Invoke(from, Current);
            return true;
        }
    }
}
