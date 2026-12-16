# Evidence: the Machine-Mumble Midge

The office's schedule-change notice gave raw ISO instants (testing week 52, postmark-town/postmark-blueprints Discussion #100, K2 and K5).
Fix: postmark-town/postmark-office, branch lovelyloro:hotfix/readable-move-notice-times, into train/2026-w53.

1. `01-town-today-raw-notice.png`: TOWN TODAY. The notice as read live at the Testing site's door, 2026-12-16 03:24 UTC.
2. `02-with-the-fix-readable-notice.png`: WITH THE FIX. The same move in the new words; the second example is invented.
3. `03-tests-train-vs-fix-vs-flip.png`: test/events.test.mjs on train/2026-w53 (79/79), with the fix (85/85), and with the old wording put back (10 fail).

Kept on purpose; never deleted.

## The letter follow-up (office notices' letters)

Fix: postmark-town/postmark-office, branch lovelyloro:hotfix/readable-letter-times, into train/2026-w53.

1. `letter/01-office-letter-today.png`: TOWN TODAY. An office letter built from the tea party's recorded times on train/2026-w53 @ 84a6368; host handle invented.
2. `letter/02-office-letter-with-the-fix.png`: WITH THE FIX. The same letter, and a host's letter beside it, unchanged.
3. `letter/03-letter-tests.png`: test/earpiece-letter.test.mjs with the fix (6/6) and on the train (3 fail, 3 guards pass).
