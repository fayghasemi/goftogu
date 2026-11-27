# Goftogu (گفتگو)

Website for the Goftogu Persian conversation group: upcoming sessions and session summaries.

## How to add or update a session

All content is in `data/sessions.json`. Edit it on GitHub (pencil icon) and commit. GitHub Pages republishes within a minute or two.

- **New upcoming session:** add an object to `sessions` with a future `date` (YYYY-MM-DD) and `time` (HH:MM). Leave `summary`, `points`, `vocab`, `quote` empty.
- **After the session:** fill in `summary`, `points` (key discussion points), `vocab` (new words with meaning) and optionally `quote`.
- Whether a session is "upcoming" or "archive" is decided automatically by its date.
- `type` is one of: `book`, `film`, `video`, `podcast`, `article`, `topic`.
- `id` must be unique and use latin letters and dashes (it becomes the page link).

Group info (about text, Telegram link, email) is under `group`.
