# Quarantined comment CRUD views (UJS + full-page HTML)

Files moved out of `app/views/comments/` so the **modal Turbo Stream** path is the only supported UI for creating and editing comments.

**Quarantined:** 2026-05-15 (expanded as modal/UJS cleanup continued)

## Archived files

| File | Was used for |
|------|----------------|
| `new.js.erb` | UJS: open add-comment modal |
| `create.js.erb` | UJS: append row + toggle modal after create |
| `edit.js.erb` | UJS: open edit-comment modal |
| `new.html.erb` | Full-page new comment (scaffold) |
| `index.html.erb` | Full-page comments index (scaffold) |

## Current behavior (no UJS / no quarantined templates)

### `comments#new`

- **`format.turbo_stream`** — modal via `new.turbo_stream.erb` (Add Comment links use `data-turbo-stream`).
- **`format.html`** — redirect to `commentable_contents#show_by_id` with notice to use **Add Comment** on the article (no full-page form).

### `comments#create`

- **`format.turbo_stream`** — `create.turbo_stream.erb` (banner, form refresh, append row).
- **`format.html` success** — redirect to `welcome_home_path` (legacy safety net).
- **`format.html` failure** — redirect to article `show_by_id` with validation `alert` (no `render :new`).

### `comments#edit`

- **`format.turbo_stream`** — `edit.turbo_stream.erb`.
- **`format.html`** — redirect to article `show_by_id` with notice (no `edit.js.erb`).

### `comments#index`

- **`format.html`** — redirect to `welcome_home_path` (no `index.html.erb`).

### Still on UJS (not in this folder)

- `change_status.js.erb` — admin status `<select>` with `data-remote` in `_form.html.erb`
- `comments#new_comment` — `format.js` only (legacy route)

## Related quarantine

Older copies may have lived under `docs/quarantine/comments-new-create-ujs/`; this folder is the canonical archive for comment CRUD UJS/HTML.

## Tests

See `docs/testing.md` and `test/controllers/comments_controller_test.rb` for integration coverage of redirects and Turbo Stream responses.
