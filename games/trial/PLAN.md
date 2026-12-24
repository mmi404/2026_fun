# Plan: 2026 on Trial

Loop: confess, trial, verdict, card, sue a friend. Under 60 seconds.

1. **Base and look.** Project, fonts, colours, paper texture, language switch, empty courtroom scene. *Test:* builds; both languages render at 360 px; screenshot passes the generic check.
2. **Verdict engine.** Crime categories, keyword matching in English and Bangla, sentence bank (at least 60 verdicts per language), a fixed seed so one link always gives one verdict. *Test:* unit tests for matching, repeatability and the unknown-crime fallback.
3. **The trial.** Witness-box input, judge drawing sequence, gavel, sound, reduced-motion version. *Test:* browser test of the full flow; long text and empty text.
4. **Verdict card.** 1080x1920 image, save and native share. *Test:* image has the right size and no cut-off text in either language.
5. **Sue a friend.** Charges packed into the link itself, summons screen, plead guilty or counter-sue. *Test:* Bangla round trip, broken links, script injection, link length.
6. **Launch.** Preview image for chats, visit/finish/share counts, slow-phone check, deploy, five-friend test. *Test:* full run on the live URL.
