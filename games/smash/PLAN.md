# Plan: Smash 2026

Loop: pick object, type the thing, smash, see the world count, share.

1. **Base and look.** Project, painted border, two-tone lettering in both languages. *Test:* Bangla joined letters survive the split effect; screenshot check.
2. **One object, one great smash.** Bottle only: shard shapes, physics, impact freeze, sound. *Test:* steady frame rate on a slowed-down phone profile; shards never stick or escape. Do not go on until this feels good.
3. **TV and alarm clock,** each breaking differently. *Test:* all three, repeated 20 times without slowing.
4. **Your text on the object,** plus categories (work, exams, traffic, my ex, other). *Test:* long words, Bangla, emoji; typed text is never sent.
5. **World counter.** One Durable Object; one read on load, one write per session batch. *Test:* simultaneous writes add up; game works with the server off; fake categories refused.
6. **Replay, card, launch.** *Test:* full run on the live URL; Worker requests per play is 2 or fewer.
