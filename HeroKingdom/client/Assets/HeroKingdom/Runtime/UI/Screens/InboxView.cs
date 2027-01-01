using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using HeroKingdom.Client.App;
using HeroKingdom.Client.Audio;
using HeroKingdom.Core.Backend;
using UnityEngine;
using UnityEngine.UIElements;

namespace HeroKingdom.Client.UI.Screens
{
    public sealed class InboxView : ScreenView
    {
        private readonly ScrollView _list;
        private IReadOnlyList<InboxMessage> _messages = Array.Empty<InboxMessage>();

        public InboxView(GameContext game) : base(game, "Inbox")
        {
            _list = Find<ScrollView>("inbox-list");
            BindBack();
            RequireAllButtonsBound();
        }

        protected override async void OnOpened()
        {
            try { await LoadAndMarkRead(); }
            catch (Exception e) { Debug.LogException(e); }
        }

        protected override void Refresh()
        {
            if (!Visible) return;
            _list.Clear();
            foreach (var message in _messages) _list.Add(new InboxItemView(Game, message, () => Claim(message.Id)).Root);
        }

        private async Task LoadAndMarkRead()
        {
            await Reload();
            foreach (var message in _messages)
                if (!message.Read) await Game.Session.MarkInboxReadAsync(message.Id);
        }

        private async Task Reload()
        {
            var result = await Game.Session.GetInboxAsync();
            if (result.Ok) _messages = result.Value;
            else Game.Toast.Show(Game.Text.Get("error." + result.Error));
            Refresh();
        }

        private async Task Claim(string messageId)
        {
            var result = await Game.Session.ClaimInboxAsync(messageId);
            if (result.Ok) Game.Audio.Play(Sfx.Reward);
            Game.Toast.Show(Game.Text.Get(result.Ok ? "inbox.reward_received" : "error." + result.Error));
            await Reload();
        }
    }

    public sealed class InboxItemView : ViewBase
    {
        public InboxItemView(GameContext game, InboxMessage message, Func<Task> claim) : base(game, "InboxItem")
        {
            SetText("title", game.Text.Get(message.TitleKey));
            SetText("body", game.Text.Get(message.BodyKey));
            var button = Find<Button>("claim");
            BindAsync("claim", async () =>
            {
                button.SetEnabled(false); // No second request while the first is on its way.
                try { await claim(); }
                finally { button.SetEnabled(true); }
            });
            RequireAllButtonsBound();

            Find<VisualElement>("reward").style.display = message.Rewards.Length > 0 ? DisplayStyle.Flex : DisplayStyle.None;
            button.style.display = message.Claimed ? DisplayStyle.None : DisplayStyle.Flex;
            Find<Label>("claimed").style.display = message.Claimed ? DisplayStyle.Flex : DisplayStyle.None;

            var list = Find<VisualElement>("reward-list");
            foreach (var reward in message.Rewards)
            {
                var row = new VisualElement();
                row.AddToClassList("reward");
                var icon = new VisualElement();
                icon.AddToClassList("icon");
                icon.AddToClassList("reward__icon");
                icon.AddToClassList("icon--" + reward.Currency.ToString().ToLowerInvariant());
                row.Add(icon);
                var amount = new Label("+" + game.Text.Number(reward.Amount));
                amount.AddToClassList("reward__value");
                row.Add(amount);
                list.Add(row);
            }
        }
    }
}
