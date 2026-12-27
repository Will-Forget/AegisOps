"""Offline regression tests for channel target normalization."""

import pytest

from aegisops.channel.builtin.slack import config as slack
from aegisops.channel.builtin.telegram import config as telegram


@pytest.mark.parametrize(
    "normalize, raw, expected",
    [
        (telegram.strip_target_prefixes, "  TG: Telegram: group: User:  Team  ", "Team"),
        (telegram.strip_target_prefixes, "tg:\u3000group:\t-123:45", "-123:45"),
        (telegram.strip_target_prefixes, "user:  ", ""),
        (telegram.strip_target_prefixes, "  team:tg:Room  ", "team:tg:Room"),
        (slack.strip_target_prefix, " Slack: Channel: dm: USER: C0123 ", "C0123"),
        (slack.strip_target_prefix, "dm:\nuser:\u00a0name with spaces", "name with spaces"),
        (slack.strip_target_prefix, "  tg:channel:room  ", "tg:channel:room"),
        (slack.strip_target_prefix, "  ", ""),
    ],
)
def test_preserves_target_syntax(normalize, raw, expected):
    assert normalize(raw) == expected


@pytest.mark.parametrize(
    "module, normalize, target, offsets",
    [
        (telegram, telegram.strip_target_prefixes, "tg: user: demo", [0, 4, 10]),
        (slack, slack.strip_target_prefix, "dm: user: demo", [0, 4, 10]),
    ],
)
def test_prefix_scan_reuses_one_buffer(monkeypatch, module, normalize, target, offsets):
    pattern = module._TARGET_PREFIX_RE
    calls = []

    class Trace:
        def match(self, text, pos):
            calls.append((text, pos))
            return pattern.match(text, pos)

    monkeypatch.setattr(module, "_TARGET_PREFIX_RE", Trace())
    assert normalize(target) == "demo"
    assert [pos for _, pos in calls] == offsets
    assert all(text is calls[0][0] for text, _ in calls)
