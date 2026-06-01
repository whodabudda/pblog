# Testing pblog

This project uses **Rails’ default Minitest** stack (already in the Gemfile). Use a **two-layer** approach: fast **integration tests** for Turbo/modal behavior, and optional **system tests** for full-browser smoke checks.

## Quick commands

```bash
# Prepare test DB (first time or after schema changes)
bin/rails db:test:prepare

# Run all tests
bin/rails test

# Comment modal / CRUD contract (fast smoke)
bin/rails test test/controllers/comments_controller_test.rb

# Single test by name
bin/rails test test/controllers/comments_controller_test.rb -n test_new_turbo_stream_renders_modal_form
```

## Layer 1 — Integration tests (recommended default)

**Where:** `test/controllers/*_test.rb`  
**What they cover:** HTTP status, redirects, flash, Turbo Stream MIME type, and key fragments in the response body (`<turbo-stream>`, target IDs, banner classes).

**Why start here**

- No browser or ChromeDriver required for most changes.
- Matches how Turbo Stream requests work (`as: :turbo_stream` sets `Accept: text/vnd.turbo-stream.html`).
- Fast feedback when refactoring UJS → Turbo.

**Helpers**

- `test/support/devise.rb` — `sign_in_blogger` signs in **user + admin** (required by `ApplicationController` for comment create/update).
- Fixture passwords: **`password`** for `users(:one)` and `admins(:one)`.
- Users must be **confirmed** (`confirmed_at` in `test/fixtures/users.yml`) because the app uses Devise `:confirmable`.

**Example checklist when changing comment UI**

| Scenario | Test idea |
|----------|-----------|
| Add Comment (stream) | `GET` nested `new` as `:turbo_stream` → 200, `pblog-modal-body` |
| Bookmark nested `new` (HTML) | `GET` without stream → redirect to `show_by_id` + notice |
| Save (stream) | `POST` `comments` as `:turbo_stream` → append `comments_list`, success banner |
| Validation error | empty `comment_text` → 422 stream with error banner |
| Edit (stream) | `GET` `edit` as `:turbo_stream` → modal body |

Current file: `test/controllers/comments_controller_test.rb`.

## Layer 2 — System tests (browser smoke)

**Where:** `test/system/*_test.rb`  
**Stack:** Capybara + Selenium **headless Chrome** (`test/application_system_test_case.rb`).

**When to use**

- After integration tests pass, verify **Stimulus** (modal open, unsaved-changes overlay, Quill).
- Regression that only appears with real DOM + Turbo Drive.

**Run**

```bash
bin/rails test:system
# or one file
bin/rails test test/system/comments_modal_test.rb
```

**Note:** System tests are slower and need Chrome/Chromium installed. Add `test/system/comments_modal_test.rb` when you are ready to automate “click Add Comment → modal visible”; integration tests should cover stream contracts first.

## What to add next

1. **Factory Bot** (`factory_bot_rails` is already bundled) — factories for `Comment` / `CommentableContent` instead of growing fixtures.
2. **System spec** for modal comment flow (one happy path).
3. **CI** — `bin/rails db:test:prepare && bin/rails test` on each push.

## Mailers in tests

`comments#create` sends mail. Test env uses `delivery_method: :test` (emails go to `ActionMailer::Base.deliveries`). Integration tests do not assert mail today; add `assert_emails N` when you care about notifications.

## Quarantine / legacy

Legacy UJS templates live under `docs/quarantine/comments-CRUD-ujs/`. Tests should **not** expect `format.js` for new/create/edit unless you intentionally restore UJS.
