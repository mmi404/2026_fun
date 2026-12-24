# Plan: Pass the Bomb

Loop: open link, light, answer in 10 seconds, pass on or blow up.

1. **Base and look.** Label layout, ink effect, brand-name generator. *Test:* both languages; screenshot check.
2. **Rules engine.** Bomb states (waiting, lit, passed, exploded) as plain logic. *Test:* unit tests for every allowed and refused move, including two people opening at once.
3. **Question bank.** At least 60 silly questions per language, no obscure facts. *Test:* format check; no repeats inside one chain.
4. **Server.** One Durable Object per bomb; the server owns the clock, so refreshing gives no extra time. The timer starts on tapping "light it", not on opening, so chat previews cannot set it off. *Test:* refresh, late answer, double answer, expired link.
5. **The turn.** Burning border, answers, pass-it-on screen, explosion, sound. *Test:* two browsers play a five-hand chain.
6. **Card and launch.** *Test:* real chain between friends on the live URL.
