# Plan: One Global Firework

Loop: choose shell and message, get a numbered plate, return at midnight, watch the sky.

1. **Base and look.** Catalogue page, plate layout, language switch. *Test:* both languages; screenshot check.
2. **Shells.** Eight flat shell designs that open like print. *Test:* 60 on screen at once on a slowed-down phone profile.
3. **Midnight engine.** All time zones from UTC+14 (4 PM Dhaka, Dec 31) to UTC-11 (5 PM Dhaka, Jan 1), including half-hour zones. *Test:* fake clock through every zone; wrong phone clock corrected from the server.
4. **Order a firework.** Preset messages only, one per device, numbered by the server. *Test:* free text refused; numbers never repeat; repeat orders refused.
5. **Shared sky.** Each zone's list is published once and cached; the browser plays it from the clock, so midnight does not hit the server all at once. *Test:* simulate a midnight rush; sky still plays with the server off, and shows a sparse sky honestly, with no fake users.
6. **Card, reminder file, launch by Dec 30.** *Test:* rehearsal on the live URL with a test midnight.
