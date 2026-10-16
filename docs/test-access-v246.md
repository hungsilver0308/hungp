# Account Test access v246

Remove the Support button and its event binding from More UI. Gate the Test tab and the trial/admin dialog with a masked password form. Correct password hungkut3 stores vli.test-access.v1=1 in localStorage, separate from character saves, plus an in-memory fallback if storage is unavailable. Wrong passwords and cancel keep the current account tab unchanged. Existing normal account tabs remain accessible.

Browser checks: support removed; masked input; wrong password and cancellation blocked; normal tabs accessible; direct admin dialog guarded; correct password opens Test; subsequent opens and full page reload remember access.
