# Multi-Vendor Marketplace (Capstone Project)

A marketplace where vendors sell products, customers pay online, and members get discounts and
members-only products. Full plan: [plan.md](plan.md). Python dependencies: [backend/requirements.txt](backend/requirements.txt).

---

## Project Activity Log

Every user command, terminal command and project change is recorded here (see the working rule in [plan.md](plan.md)).
Entries are added newest-last and never removed.

### 2026-12-15 — Inspect the existing project
- **Request**: Build a multi-vendor marketplace with payments and a customer subscription (member discounts and members-only products); write the requirements and a full plan.
- **Commands run**:
  - `Get-ChildItem` on the project root, `backend/`, `frontend/` and the venv's `site-packages` — success. Found a Django/DRF/Stripe venv (Python 3.14.7) and an empty `frontend/`.
  - `Get-Content backend/myvenv/pyvenv.cfg` — success.
- **Files changed**: none.

### 2026-12-15 — Update requirements and write the plan
- **Request**: Same as above.
- **Commands run**: none.
- **Files changed**:
  - `backend/requirements.txt` — updated: changed from a single-shop to a multi-vendor dependency list. Added django-redis, django-import-export, django-anymail, gunicorn (Linux only), sentry-sdk, pytest-cov and ruff.
  - `plan.md` — created: tech stack, roles, 44 functional requirements, other requirements, architecture, data model, API, key flows, frontend pages, roadmap, testing, env vars, open decisions.
- **Notes**: The new packages are not installed yet. Run `backend\myvenv\Scripts\pip install -r backend\requirements.txt`. Open decisions are listed in section 14 of plan.md.

### 2026-12-15 — Add the activity-log rule
- **Request**: Record every command, terminal run and project change in readme.md.
- **Commands run**: none.
- **Files changed**:
  - `plan.md` — updated: added "0. Working rule — activity log".
  - `readme.md` — updated: added the project intro and this activity log, including entries for the earlier work.

### 2026-12-15 — Confirm the activity-log rule in plan.md
- **Request**: Write in plan.md that every command, terminal run and project change is recorded in readme.md.
- **Commands run**: none (read plan.md, readme.md and the saved memory to check the current state).
- **Files changed**:
  - `plan.md` — no change: section "0. Working rule — activity log" already states this rule.
  - `readme.md` — updated: added this entry.

### 2026-12-15 — Clarify when the activity log is written
- **Request**: Write in plan.md that every command, terminal run and project change is recorded in readme.md after each user command.
- **Commands run**: none (read plan.md, readme.md and the saved memory note to check the existing rule).
- **Files changed**:
  - `plan.md` — updated: section 0 now says the log entry is written after each user command, before the work is reported done, and that read-only and failed commands are logged too.
  - `readme.md` — updated: added this entry.
- **Notes**: The rule already existed from an earlier session; this only tightened the wording.

### 2026-12-16 — Plan: open selling, easy buying, Gemini AI, no maps
- **Request**: A multi-vendor shop where anyone can sell and buy easily, with no Google Maps integration and AI that suggests products, prices and seller reviews. Give a proper plan. (The user rejected the Claude API and asked for the **Google Gemini API**.)
- **Commands run**:
  - Glob of the project root, `*.md`, `backend/*`, `frontend/*` and `frontend/multi-shop/src/*` — success.
  - `Get-ChildItem "c:\vs code\capstone_project"` — success (found plan.md and readme.md).
  - Read plan.md, readme.md, backend/requirements.txt and frontend/multi-shop/package.json — success.
  - Skill `claude-api` — rejected by the user ("use google gemini api").
- **Files changed**:
  - `plan.md` — updated: intro (anyone can sell, AI, no maps); tech stack (Gemini via `google-genai`, pgvector, no maps); FR-5/FR-6 changed to instant store opening with auto-approval; new sections 3.11 AI features (FR-45–FR-59: similar products, "for you", also-bought, natural-language search, AI listing writer, listing moderation, price suggestion, seller insights, seller reviews, AI review summaries, trust score, suspicious-review flags, AI privacy and rate-limit rules), 3.12 Easy selling, 3.13 Easy buying, 3.14 No map integration; new `ai` app and AI architecture diagram; AI data models (`SellerReview`, `ProductEmbedding`, `ProductView`, `ReviewSummary`, `PriceSuggestion`, `ModerationResult`, `AIRequestLog`); AI API endpoints; AI flows; roadmap phases 8–11 and a new MVP scope; AI testing; Gemini env vars; open decisions 5–7.
  - `backend/requirements.txt` — updated: added `google-genai` and `pgvector`.
  - `readme.md` — updated: added this entry.
- **Notes**: The new packages are not installed yet. PostgreSQL needs `CREATE EXTENSION vector;`. Gemini model names are left to `.env` (`GEMINI_MODEL`, `GEMINI_EMBED_MODEL`); choose current ones from Google AI Studio. The frontend is plain React/JSX, although the plan's stack table says TypeScript.

### 2026-12-16 — Simplify AI to one chatbot; remove coupons
- **Request**: The AI plan was too complex; use a simple chatbot for suggestions instead. Also remove the coupons option.
- **Commands run**:
  - Bash `python - <<EOF ...` (scripted edit of plan.md) — failed: `python: command not found` in Git Bash.
  - Bash `ls backend/myvenv/Scripts/python.exe && which py python3` — found the venv Python and `py`.
  - PowerShell: run the scratchpad script `simplify_ai.py` with the venv Python — rejected by the user (they asked to also remove coupons); the edits were then made directly with the editor.
  - Grep of plan.md for coupon and old AI terms — success, none left.
- **Files changed**:
  - `plan.md` — updated: section 3.11 is now a single **AI chatbot** (FR-45–FR-55). Buyers ask for product suggestions and seller reviews, and sellers ask for a price. Gemini uses function calling with 3 tools: `search_products`, `get_seller_reviews` and `get_price_range`. Removed embeddings/pgvector, the personalised feed, the listing writer, AI moderation, the trust score, review summaries, seller insights and their tables, endpoints, flows and env vars. AI API is now just `POST chat/`. Roadmap AI phases merged into "8. AI chatbot" (1 wk). FR-6 safety now uses new-seller limits plus a "Report listing" button. **Coupons removed**: FR-25, `coupons` app, `Coupon` model, `apply-coupon` endpoint, checkout flow step, roadmap and tests.
  - `backend/requirements.txt` — updated: removed `pgvector`; `google-genai` is kept for the chatbot.
  - `readme.md` — updated: added this entry.
- **Notes**: The scratchpad file `simplify_ai.py` was created but never run (it is outside the project).

### 2026-12-16 — Use fetch for API calls
- **Request**: Use `fetch` for the APIs.
- **Commands run**:
  - Grep of plan.md for TanStack / axios / fetch / frontend lines — success.
  - Grep of plan.md for the frontend pages' last line — success.
- **Files changed**:
  - `plan.md` — updated: tech stack now says React (Vite) + React Router + Tailwind + Stripe.js, with the browser's built-in `fetch` for API calls. Removed TanStack Query and the "TypeScript" label, because the existing frontend is plain JSX. New section **9.1 Calling the API with `fetch`**: a wrapper in `src/api/client.js` (base URL from `VITE_API_URL`, JSON and FormData, JWT header, one token refresh on 401, errors thrown with the server message), one API file per area, and a `useApi` hook. The project-structure line for `src/` was updated.
  - `readme.md` — updated: added this entry.
- **Notes**: No packages to install. Add `VITE_API_URL=http://localhost:8000/api/v1` to `frontend/multi-shop/.env` when the frontend work starts.

### 2026-12-20 — Write a README for the backend models
- **Request**: Create a README for all the models inside the backend folder, app by app.
- **Commands run**:
  - Glob `backend/**/models*.py` — success; only matches inside `myvenv` (no project apps).
  - PowerShell `Get-ChildItem backend` (apps and files outside the venv) — success; only `core/` (settings, urls, wsgi, asgi, manage.py).
  - Grep of `backend/core/settings.py` for `INSTALLED_APPS` — success; only Django's built-in apps.
  - Read plan.md sections 2–8 — success.
- **Files changed**:
  - `backend/README.md` — created: every planned model from plan.md, app by app (core, accounts, vendors, catalog, subscriptions, cart, orders, payments, reviews), with fields, types, relations, choices and rules, a relationship diagram, apps without models, and 7 gaps between plan.md and the data model.
  - `readme.md` — updated: added this entry.
- **Notes**: No Django app exists yet, so the README documents the **planned** models. Fill the gaps listed at the end of `backend/README.md` before the first migration.

### 2026-12-20 — List every API per app with payloads
- **Request**: List all the APIs needed per app, with their payloads, in an api.md file.
- **Commands run**: Read plan.md sections 8–14 (flows, fetch wrapper, structure, roadmap, env vars, open decisions) — success.
- **Files changed**:
  - `backend/api.md` — created: conventions (base URL, JWT, money as strings, pagination, errors, `X-Cart-Token` for guests), then every endpoint per app (accounts, vendors, catalog, subscriptions, cart, orders, payments, reviews, dashboard, ai) with method, path, access, request and response JSON, status codes and rules. About 70 endpoints. Ends with a table of endpoints that need models not yet in plan.md.
  - `backend/README.md` — updated: added gaps 8–11 (`ReturnRequest`, `VendorOrderStatusLog`, `SubscriptionPlan.benefits`, `Cart.token`) and a link to api.md.
  - `readme.md` — updated: added this entry.
- **Notes**: Endpoints added beyond plan.md section 7: email verification and password change, Google login, Stripe status, product report, variant/image/CSV export endpoints, cart merge, guest order tracking, Connect webhook, vendor earnings detail, admin refund, review moderation and the reported-listings report.

### 2026-12-20 — Seed Bangladesh locations for addresses (no map API)
- **Request**: No professional map API can be used, so suggest division, district and upazila/thana from the database when a customer gives a location while ordering. Write seeder JSON files for the data.
- **Commands run**:
  - Grep of the project's `*.md` files for district/division/upazila/zone — success; only plan.md 3.14 and the README's `Address.city` mentioned locations.
  - Wrote the generator script `gen_locations.py` in the session scratchpad (outside the project).
  - PowerShell `backend\myvenv\Scripts\python.exe -I gen_locations.py backend\seeders\locations` — success: `divisions=8 districts=64 areas=563 {'metro_thana': 66, 'upazila': 495, 'city_corporation': 2}`.
  - Read the first lines of `upazilas.json` — success.
  - PowerShell `ConvertFrom-Json` on the seed files to look up the IDs used in api.md examples — success.
- **Files changed**:
  - `backend/seeders/locations/divisions.json` — created: 8 divisions (English + Bangla names), Django fixture format.
  - `backend/seeders/locations/districts.json` — created: 64 districts (English + Bangla names).
  - `backend/seeders/locations/upazilas.json` — created: 495 upazilas, 51 Dhaka and 15 Chattogram metro thanas, Rajshahi and Khulna city corporations, each with `kind` and `delivery_zone`.
  - `backend/README.md` — updated: new `locations` app (`Division`, `District`, `Upazila`) with the seed files and the `loaddata` command; `Address` now uses division/district/upazila foreign keys plus `full_name`, `phone`, `area`; gap 2 marked done.
  - `backend/api.md` — updated: new `locations` section (divisions, districts, upazilas, `search/?q=` type-ahead) and the checkout form flow; address and guest-checkout payloads now send location IDs.
  - `plan.md` — updated: section 3.14 (dropdowns, type-ahead, seed data, delivery zones), the `locations` app in the apps table, and the new models in section 6.
  - `readme.md` — updated: added this entry.
- **Notes**: Load with `python manage.py loaddata seeders/locations/divisions.json seeders/locations/districts.json seeders/locations/upazilas.json` once the `locations` app exists. Upazila Bangla names (`bn_name`) are empty for now. The names were written from general knowledge; check them against the official list (bangladesh.gov.bd / BBS) before production.

### 2026-12-20 — Add .env secrets, PostgreSQL and Simple JWT
- **Request**: Make a `.env` with the Django and database secrets, and use Simple JWT.
- **Commands run**:
  - Read `backend/core/settings.py`, `backend/core/urls.py`, `backend/requirements.txt`, `backend/.gitignore` — success.
  - PowerShell `pip list` (filtered) — success: Django 6.0.11, django-environ 0.14.0, DRF 3.18.3, simplejwt 5.5.1, psycopg 3.3.9 are installed.
  - PowerShell `Get-Service postgresql*` — success: `postgresql-x64-18` is running (`psql` is not on PATH).
  - PowerShell: ran the scratchpad script `make_env.py` with the venv Python — success: wrote `backend\.env` with new random secrets (not shown in the chat).
  - PowerShell `python core\manage.py check` (from `backend/`, `PYTHONPATH=backend`) — success: no issues.
- **Files changed**:
  - `backend/.env` — created: `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, `DB_NAME/USER/PASSWORD/HOST/PORT`, `JWT_SIGNING_KEY`, JWT lifetimes. Git-ignored.
  - `backend/.env.example` — created: the same keys without secrets.
  - `backend/.gitignore` — updated: added `.env`, `db.sqlite3`, `__pycache__/`, `*.pyc`, `media/`.
  - `backend/core/settings.py` — updated: reads `.env` with django-environ; removed the hard-coded secret key; PostgreSQL instead of SQLite; added `rest_framework`, `rest_framework_simplejwt`, `token_blacklist`; `REST_FRAMEWORK` (JWT auth, login required by default) and `SIMPLE_JWT` (15 min access, 7 day refresh, rotation + blacklist, Bearer header, own signing key).
  - `backend/core/urls.py` — updated: `api/v1/auth/login/`, `refresh/`, `verify/`, `logout/` (Simple JWT views).
  - `plan.md` — updated: section 13 uses the new `DB_*` and `JWT_*` variables.
  - `readme.md` — updated: added this entry.
- **Notes (env/JWT)**: The PostgreSQL role and database are not created yet (needs the postgres superuser password). Do **not** run `migrate` until the custom `accounts.User` and `AUTH_USER_MODEL` exist. Until then, login takes `username` + `password` (the email login in api.md comes with the custom User).
- **Fix (2026-12-20)**: The last two sentences of the "Seed Bangladesh locations" notes had been attached to this entry by mistake; they were moved back.

### 2026-12-20 — Create the accounts app and its models
- **Request**: Implement the accounts app: first create the app and its models.
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - `pip show pillow` and `Get-Content core\manage.py` — success: Pillow 13.0.0 installed.
  - `python core\manage.py startapp locations` and `startapp accounts` — success.
  - `python core\manage.py check` — success: no issues.
  - `python core\manage.py makemigrations locations accounts` — success: created `locations/migrations/0001_initial.py` and `accounts/migrations/0001_initial.py`. A warning said the DB login failed for `marketplace_user`, which is expected because the role is not created yet.
- **Files changed**:
  - `backend/core/models.py` — created: abstract `TimeStampedModel` (`created_at`, `updated_at`).
  - `backend/locations/` — created by `startapp`. `models.py`: `Division`, `District`, `Upazila` (`kind`, `delivery_zone` choices, unique name per district) matching the seed fixtures. `admin.py`: search and filters, editable delivery zone.
  - `backend/accounts/` — created by `startapp`. `managers.py`: email-based `UserManager`. `models.py`: `User` (no username; unique lowercase email login; `phone` with a Bangladeshi mobile validator; `avatar`; `stripe_customer_id`) and `Address` (`full_name`, `phone`, division/district/upazila FKs, `area`, `line1`, `postcode`, `is_default`; `clean()` checks the area chain; first address becomes default; one default per user by a DB constraint; `as_snapshot()` for orders). `admin.py`: custom `UserAdmin` with an address inline, and `AddressAdmin`.
  - `backend/core/settings.py` — updated: added `locations` and `accounts` to `INSTALLED_APPS`, `AUTH_USER_MODEL = 'accounts.User'`, `MEDIA_URL` and `MEDIA_ROOT`.
  - `backend/README.md` — updated: status note (core, locations and accounts are built).
  - `readme.md` — updated: added this entry and fixed the misplaced notes above.
- **Notes**: Migrations are created but not applied. After creating the PostgreSQL role and database, run `migrate`, then `loaddata` for the location seeds, then `createsuperuser` (asks for email). Login now uses `email` + `password`.

### 2026-12-20 — Create the vendors app and its models
- **Request**: Implement the vendors app: first create the app and its models.
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - `python core\manage.py startapp vendors` — success.
  - PowerShell `Add-Content .env` — success: appended `VENDOR_AUTO_APPROVE=True` and `PLATFORM_DEFAULT_COMMISSION=10` (the file was not read, so no secrets were shown).
  - `python core\manage.py check` — success: no issues.
  - `python core\manage.py makemigrations vendors` — success: created `vendors/migrations/0001_initial.py` (DB warning hidden; the role is still not created).
  - `Get-Content .env | Select-String` (only headers and marketplace lines) — success: the new lines are there.
- **Files changed**:
  - `backend/vendors/` — created by `startapp`. `models.py`: `Vendor` (1:1 user, store profile, auto slug, status with auto/manual approval, `status_reason`, `approved_at`, Stripe Connect fields, optional commission override, three per-zone shipping fees, cached rating and review count; helpers `effective_commission_rate`, `shipping_fee_for(zone)`, `can_receive_payouts`, `approve/reject/suspend`). `admin.py`: list, filters, search, and approve/suspend actions.
  - `backend/core/settings.py` — updated: added `vendors` to `INSTALLED_APPS`; new settings `VENDOR_AUTO_APPROVE` and `PLATFORM_DEFAULT_COMMISSION` read from `.env`.
  - `backend/.env` — updated: appended the two marketplace settings.
  - `backend/.env.example` — updated: same two settings.
  - `backend/README.md` — updated: status note, the full `Vendor` field table and helpers, gap 4 marked done.
  - `backend/api.md` — updated: `vendor/store/` payloads use the three zone fees and `status_reason`; removed the now-solved `shipping_fee` gap row.
  - `readme.md` — updated: added this entry.
- **Notes**: Migration not applied yet (needs the PostgreSQL role). Default shipping fees are ৳60 / ৳100 / ৳120 per zone; vendors can change them.

### 2026-12-20 — Create the catalog app and its models
- **Request**: Implement the catalog app: first create the app and its models.
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - `python core\manage.py startapp catalog` — success.
  - `python core\manage.py check` — success: no issues.
  - `python core\manage.py makemigrations catalog` — success: created `catalog/migrations/0001_initial.py`.
  - `python core\manage.py shell -c "...member_unit_price..."` — success: `400.00 405.00 450.00 87.49` (member price used; 10% off 450; non-discount; 12.5% off 99.99 rounded).
  - `Remove-Item catalog\migrations\0001_initial.py`, then `makemigrations catalog` again — success: regenerated after making top-level category names unique (`nulls_distinct=False`). The first migration had never been applied.
  - `python core\manage.py check` — success.
- **Files changed**:
  - `backend/core/membership.py` — created: `get_active_subscription(user)` and `is_active_member(user)` (status `active`/`trialing` and period not ended). Returns non-member until the subscriptions app exists.
  - `backend/catalog/` — created by `startapp`. `models.py`: `Category` (tree, auto slug, active flag, sort position, loop check, `descendant_ids()`), `Product` (auto slug, price/member price with a DB check, stock, SKU unique per vendor, visibility, status, `published_at`, cached rating/review/sold counts, 6 indexes, `clean()` rules, `ProductQuerySet.visible_to(user)` and `for_vendor(vendor)`, `unit_price()`), `ProductVariant` (price and member-price overrides, stock, active flag, `unit_price()`), `ProductImage` (position, alt text), `ProductReport` (reason, status, one per user per product); helper `member_unit_price()`. `admin.py`: category, product (variant and image inlines), report admin.
  - `backend/core/settings.py` — updated: added `catalog` to `INSTALLED_APPS`.
  - `backend/README.md` — updated: status note, contents table, full catalog section (fields, indexes, rules, `visible_to`, price rule, `ProductReport`), gap 6 marked done.
  - `readme.md` — updated: added this entry.
- **Notes**: Migration not applied yet (needs the PostgreSQL role). The new-seller listing limit (FR-6) will be checked in the product API once orders exist.

### 2026-12-20 — Create the subscriptions app and its models
- **Request**: Implement the subscriptions app: first create the app and its models.
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - `python core\manage.py startapp subscriptions` — success.
  - PowerShell `Add-Content .env` — success: appended `MEMBERSHIP_GRACE_DAYS=3` (file not read).
  - `python core\manage.py check` — success: no issues.
  - `python core\manage.py makemigrations subscriptions` — success: created `subscriptions/migrations/0001_initial.py`.
  - Piped the scratchpad script `test_membership.py` into `manage.py shell` — the per-case lines were swallowed by the interactive shell, so it was re-run.
  - `python core\manage.py shell -c "exec(open(...test_membership.py).read())"` — success: 8/8 PASS (active, expired, trialing, past_due inside/outside grace, canceled, incomplete, anonymous/no subscription).
- **Files changed**:
  - `backend/subscriptions/` — created by `startapp`. `models.py`: `SubscriptionPlan` (auto slug, description, `benefits` list, interval, price, currency, member discount %, trial days, Stripe product/price IDs, active flag, position) and `CustomerSubscription` (1:1 user with `related_name="subscription"`, plan, Stripe subscription ID, Stripe status values, period start/end, trial end, cancel-at-period-end, `canceled_at`, `past_due_since`; `grants_benefits` and `grace_ends_at`). `admin.py`: plan admin and subscription admin (Stripe fields read-only, "Member now" column).
  - `backend/core/membership.py` — updated: now uses `grants_benefits` (past_due grace period included) and adds `member_discount_percent(user)`.
  - `backend/core/settings.py` — updated: added `subscriptions` app and `MEMBERSHIP_GRACE_DAYS` setting.
  - `backend/.env` — updated: appended `MEMBERSHIP_GRACE_DAYS=3`.
  - `backend/.env.example` — updated: same setting.
  - `backend/README.md` — updated: status note, full subscriptions section with the membership rule, catalog note now points to it, gap 10 marked done.
  - `readme.md` — updated: added this entry.
- **Notes**: Migration not applied yet (needs the PostgreSQL role). Plans need their Stripe price created (in the dashboard or by a later admin action) before customers can subscribe.

### 2026-12-20 — Create the cart app and its models
- **Request**: Implement the cart app: first create the app and its models.
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - `python core\manage.py startapp cart` — success.
  - `python core\manage.py check` — success: no issues.
  - `python core\manage.py makemigrations cart` — success: created `cart/migrations/0001_initial.py`.
  - Grep of the migration for the constraints — success: `unique_cart_line` (with `nulls_distinct=False`) and `cart_item_quantity_gte_1` are there.
- **Files changed**:
  - `backend/cart/` — created by `startapp`. `models.py`: `Cart` (optional 1:1 user, unique UUID `token` for guests; `is_guest`, `item_count`, `add()`, `merge_from()`, `clear()`) and `CartItem` (product, optional variant, quantity 1–99; one line per product+variant; variant must match product; `vendor_id`, `available_stock`). No prices are stored. `admin.py`: cart admin with an item inline.
  - `backend/core/settings.py` — updated: added `cart` to `INSTALLED_APPS`.
  - `backend/README.md` — updated: status note, cart section, gap 11 marked done.
  - `readme.md` — updated: added this entry.
- **Notes**: Migration not applied yet (needs the PostgreSQL role). The price calculation (grouping by vendor, member prices, shipping per zone) will be a service in the cart app when the API is built.

### 2026-12-20 — Create the orders app and its models
- **Request**: Implement the orders app: first create the app and its models.
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - `python core\manage.py startapp orders` — success.
  - `python core\manage.py shell -c "from orders.models import VendorOrder ..."` — failed (exit 1): `orders` was not in `INSTALLED_APPS` yet.
  - `python core\manage.py check` — success (showed the error was only the missing app registration).
  - PowerShell `Add-Content .env` — success: appended `RETURN_WINDOW_DAYS=7` (file not read).
  - `manage.py shell -c` status lookup test — success: plain strings match the choice values in dicts and sets (`True`, `True`, `True`).
  - `python core\manage.py check` — success: no issues.
  - `python core\manage.py makemigrations orders` — success: created `orders/migrations/0001_initial.py` (6 models, 3 indexes, 4 constraints).
  - `manage.py shell -c "exec(...test_orders.py...)"` (scratchpad script) — success: 9/9 PASS (allowed/blocked moves, cancel before shipping, COD confirm, final status, return window day 3 vs day 8).
- **Files changed**:
  - `backend/orders/` — created by `startapp`. `models.py`: `Order` (random readable number, optional customer + email/phone for guests, address snapshot, delivery zone, frozen totals with a DB check, member info, status, `payment_method` card/cod, `payment_status`; `recalculate_totals()`, `mark_placed()`, `refresh_status()`), `VendorOrder` (status flow with `TRANSITIONS`, new `confirmed` status for COD, frozen commission rate, commission on items only, earning, courier/tracking, timestamps; `calculate_totals()`, `set_status()`, `can_cancel`, `can_request_return`), `OrderItem` (snapshots, regular/unit price, auto discount and line total), `VendorOrderStatusLog`, `ReturnRequest`, `ReturnRequestItem`. `admin.py`: order, vendor order (items + timeline inlines, read-only money/status), return request admin.
  - `backend/core/settings.py` — updated: added `orders` app and `RETURN_WINDOW_DAYS` setting.
  - `backend/.env` — updated: appended `RETURN_WINDOW_DAYS=7`.
  - `backend/.env.example` — updated: same setting.
  - `backend/README.md` — updated: status note, contents table, full orders section with the status flow; gaps 1, 3, 8, 9 marked done.
  - `backend/api.md` — updated: new order number format, `confirmed` status in the vendor order rules, the gap table replaced by "none left".
  - `readme.md` — updated: added this entry.
- **Notes**: Migration not applied yet (needs the PostgreSQL role). The checkout service (cart → Order/VendorOrders/OrderItems, stock locking) and the auto-complete job come with the API.

### 2026-12-20 — Create the payments app and its models
- **Request**: Implement the payments app: first create the app and its models.
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - `python core\manage.py startapp payments` — success.
  - `python core\manage.py check` — success: no issues.
  - `python core\manage.py makemigrations payments` — success: created `payments/migrations/0001_initial.py` (4 models, 1 index, 3 constraints).
  - `manage.py shell -c` refund math test — success: `460.00 False`, `0.00 True`, `0.00` (partial refund, full refund, unpaid payment).
- **Files changed**:
  - `backend/payments/` — created by `startapp`. `models.py`: `Payment` (card/COD, status, amount, refunded amount with DB check, Stripe IDs; `refundable_amount`, `mark_succeeded()`, `mark_failed()`), `Refund` (new: payment, optional vendor order and return request, amount limited to what is refundable, Stripe refund ID, created by), `Payout` (vendor order + vendor, `stripe`/`manual` method, status incl. `failed`, transfer ID or manual reference, reversed amount; one live payout per vendor order), `WebhookEvent` (unique event ID, type, platform/connect source, raw payload, processed time, attempts, error). `admin.py`: admin for all four (Stripe fields read-only, webhook events fully read-only).
  - `backend/core/settings.py` — updated: added `payments` to `INSTALLED_APPS`.
  - `backend/README.md` — updated: status note, contents table, full payments section.
  - `readme.md` — updated: added this entry.
- **Notes**: Migration not applied yet (needs the PostgreSQL role). Stripe keys (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_CONNECT_WEBHOOK_SECRET`) are not in `.env` yet; they are needed when the payment API and webhooks are built.

### 2026-12-20 — Create the reviews app and its models
- **Request**: Implement the reviews app: first create the app and its models.
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - `python core\manage.py startapp reviews` (and printed `reviews\apps.py`) — success.
  - `python core\manage.py check` — success: no issues.
  - `python core\manage.py makemigrations reviews` — success: created `reviews/migrations/0001_initial.py`.
- **Files changed**:
  - `backend/reviews/` — created by `startapp`. `models.py`: `Review` (one per order item, rating 1–5 with DB check, text, hidden flag + reason; `clean()` checks product, buyer and delivered status; `update_product_rating()`), `SellerReview` (one per vendor order, vendor filled from the order, same checks; `update_vendor_rating()`), `Wishlist` (one per user + product). `signals.py` (new): recalculates cached ratings on Product and Vendor after save/delete, skipped during `loaddata`; uses `filter().update()` so cascade deletes do not fail. `apps.py`: connects the signals. `admin.py`: review and seller review admin with Hide/Show actions, wishlist admin.
  - `backend/core/settings.py` — updated: added `reviews` to `INSTALLED_APPS`.
  - `backend/README.md` — updated: status note (all models built), full reviews section with the cached-rating rules.
  - `readme.md` — updated: added this entry.
- **Notes**: Migration not applied yet (needs the PostgreSQL role). All model apps are now built; `notifications`, `dashboard` and `ai` have no models.

### 2026-12-20 — Implement the notifications, dashboard and ai apps
- **Request**: Implement the notifications, dashboard and ai apps. When asked how to call Gemini, the user chose the **google-genai SDK**.
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - `pip list` + `python -c` inspection of the google-genai SDK — rejected by the user ("use google-gemini API"); asked whether to use the SDK or plain REST; the user chose the SDK; re-run — success: celery 5.7.0, django-anymail 15.3, django-celery-beat 2.9.0, django-redis 7.0.0, google-genai 3.12.0, redis 8.2.0.
  - `python core\manage.py startapp notifications`, `dashboard`, `ai` — success.
  - Scratchpad `make_email_templates.py` with the venv Python — success: 24 templates (12 emails).
  - `manage.py shell -c exec(test_ai_tools.py)` — failed: `ImportError: cannot import name 'Celery'`, because `core/celery.py` hid the real `celery` package (manage.py is in `core/`).
  - `Move-Item core\celery.py core\celery_app.py` and fixed the import in `core/__init__.py` — success.
  - Re-ran `test_ai_tools.py` — success: all 3 tools build valid Gemini function declarations.
  - PowerShell `Add-Content .env` — success: appended the frontend/email, Celery/Redis and Gemini settings (file not read; `GEMINI_API_KEY` and `GEMINI_MODEL` left empty).
  - `python core\manage.py check` — success; `makemigrations --check --dry-run` — "No changes detected".
  - `manage.py shell -c exec(test_three_apps.py)` — failed: `DisallowedHost 'testserver'` (test client host); added it to `ALLOWED_HOSTS` inside the test script only.
  - Re-ran `test_three_apps.py` — success: 15/15 PASS (chat 503 without key, 400 validation, 200 with mocked Gemini and 3 tools sent, 503 on Gemini timeout, dashboard 401 for anonymous, 3 emails rendered and sent with HTML version).
- **Files changed**:
  - `backend/core/celery_app.py` (new) and `backend/core/__init__.py` — Celery app loaded with Django.
  - `backend/core/permissions.py` (new) — `IsApprovedVendor`. `backend/core/pagination.py` (new) — `StandardPagination` (`page`, `page_size`, max 100).
  - `backend/core/settings.py` — added the 3 apps; default pagination; `chat` throttle rate; `FRONTEND_URL`, email, Celery and Gemini settings.
  - `backend/core/urls.py` — included `dashboard.urls` and `ai.urls` under `api/v1/`; media files served in DEBUG.
  - `backend/orders/signals.py` (new) — `order_placed` signal; `backend/orders/models.py` — `Order.mark_placed()` sends it.
  - `backend/notifications/` — `emails.py` (render + send text/HTML), `tasks.py` (6 Celery tasks with retries), `signals.py` (when to send which email; queued on commit), `apps.py` (connects signals), `templates/notifications/email/` (24 files).
  - `backend/dashboard/` — `services.py` (vendor stats, admin report, active subscribers), `serializers.py`, `views.py` (3 endpoints), `urls.py`.
  - `backend/ai/` — `tools.py` (3 tools bound to the user), `services.py` (google-genai client with timeout, system instruction, automatic function calling, `ChatUnavailable`), `serializers.py` (request validation, product cards), `views.py` (`ChatView`, rate-limited), `urls.py`.
  - `backend/.env` — updated: appended the new settings. `backend/.env.example` — same keys.
  - `backend/README.md` — updated: status note and the "Apps without models" section (emails table, Celery, dashboard endpoints, chatbot tools and rules).
  - `backend/api.md` — updated: real response shapes for `vendor/stats/`, `admin/reports/` and `admin/reports/listings/`.
  - `readme.md` — updated: added this entry.
- **Notes**: Fill in `GEMINI_API_KEY` (Google AI Studio) and `GEMINI_MODEL` (a current Gemini Flash model) in `backend/.env`; until then `POST chat/` returns 503. The dashboard and chat with real data need the database (migrations still not applied).

### 2026-12-20 — Re-run the chatbot test with the real Gemini API key
- **Request**: Re-run the test with the API key (the user added `GEMINI_API_KEY` to `backend/.env`).
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - `manage.py shell -c` settings check — success: key set (length only shown, never the value); `GEMINI_MODEL` is still empty.
  - `manage.py shell -c` list models (`client.models.list()`, Flash models with `generateContent`) — success: 13 models, incl. `gemini-2.5-flash`, `gemini-3.5-flash`, `gemini-3.8-flash`.
  - Scratchpad `test_chat_live.py` (real Gemini; the 3 tools replaced by stand-ins with the same names/docstrings returning sample data, because the DB is not set up) with `gemini-3.8-flash` — failed 0/4: Google returned `504 DEADLINE_EXCEEDED` (×3) and `503 UNAVAILABLE` "model is currently experiencing high demand". The key was accepted; our 503 fallback reply worked each time.
  - Same test with `gemini-3.5-flash` — success 4/4: greeting (no tool, 11.0s), gift under ৳2000 (`search_products` called twice, 41.3s), "Is Rahim Fashion a good seller?" (`get_seller_reviews`, 22.2s), cotton t-shirt price (`get_price_range`, suggested ৳450, 27.2s). Replies used only tool data.
- **Files changed**:
  - `readme.md` — updated: added this entry. (No project code changed; the model was set only inside the test run.)
- **Notes**: `GEMINI_MODEL` in `backend/.env` is still empty, so the real endpoint still answers 503. Set `GEMINI_MODEL=gemini-3.5-flash`. Replies take 11–41s because each tool call is another round trip to Gemini; the frontend needs a "typing…" indicator. The SDK prints a warning recommending `Chat.send_message` for automatic function calling; it is only advice, and the calls work.

### 2026-12-21 — Explain the `.claude` folder
- **Request**: Why was the `.claude` folder created?
- **Commands run**: Read `.claude/settings.local.json` — success: 8 "always allow" permission rules, each one exact PowerShell command from this session.
- **Files changed**:
  - `readme.md` — updated: added this entry.
- **Notes**: `.claude/` is Claude Code's per-project settings folder. `settings.local.json` is written when "always allow" is chosen for a command. It is personal: don't commit it. Deleting it is safe; those commands will just ask for permission again.

### 2026-12-22 — Build all the APIs from backend/api.md
- **Request**: Make the APIs and list how many were made.
- **Commands run** (from `backend/`, with `PYTHONPATH=backend`):
  - Glob/Grep/Read of `api.md`, `plan.md`, all models, `core/`, `dashboard/`, `ai/`, `notifications/` — success.
  - `pip list` — success: stripe 17.1.0, djangorestframework 3.18.3, simplejwt 5.5.1, django-cors-headers 4.9.0 installed.
  - `python -c "import stripe ..."` — success (resource classes present); `manage.py showmigrations` — failed: PostgreSQL not reachable (DB still not set up).
  - `manage.py check` — success; `manage.py makemigrations accounts -n user_email_verified` — success.
  - PowerShell replace in `vendors/views.py` + `urls.py` (`action` → `vendor_action`) — success.
  - Scratchpad `test_all_apis.py` with `test_settings.py` (SQLite, emails in memory, Celery eager, Stripe mocked, webhooks really signed) — 1st run failed: `StripeObject` has no `.get()` in stripe-python 17; fixed `core/stripe_client.call()` to return plain dicts. 2nd run — success: **241/241 checks, all 85 endpoints called**; warning about unordered pagination fixed with `order_by`. 3rd run — 241/241, no warnings.
  - `manage.py check` — no issues; `makemigrations --check --dry-run` — "No changes detected".
  - `Select-String .env` (key names only, values not read) then `Add-Content .env` — success: appended empty Stripe/Google keys and limits.
- **Files changed**:
  - `backend/core/settings.py` — `corsheaders` app + middleware, CORS for `FRONTEND_URL` with `X-Cart-Token`; Stripe, Google, new-seller limit, email-verify and `auth` throttle settings.
  - `backend/core/urls.py` — rewritten: includes the `urls.py` of all 11 API apps under `api/v1/` (JWT routes moved into `accounts`).
  - `backend/core/permissions.py` — added `IsVendor` (any store status). New: `core/utils.py` (money, absolute URLs, "Rahim U." names), `core/stripe_client.py` (Stripe key check → 503, Stripe errors → 502, poisha conversion).
  - `backend/accounts/` — `models.py`: `User.email_verified`; `migrations/0002_user_email_verified.py`; new `tokens.py`, `serializers.py`, `urls.py`; `views.py` (16 endpoints).
  - `backend/locations/` — new `serializers.py`, `urls.py`; `views.py` (4 endpoints, cached 1 day).
  - `backend/vendors/` — new `services.py` (listing limit, Connect onboarding), `serializers.py`, `urls.py`; `views.py` (10 endpoints).
  - `backend/catalog/` — new `pricing.py` (price rule as a DB expression), `serializers.py`, `urls.py`; `views.py` (17 endpoints incl. CSV import/export).
  - `backend/subscriptions/` — new `services.py` (Checkout, Portal, `sync_subscription`), `serializers.py`, `urls.py`; `views.py` (4).
  - `backend/cart/` — new `services.py` (cart lookup, server pricing, stock fixes), `serializers.py`, `urls.py`; `views.py` (6).
  - `backend/orders/` — new `services.py` (checkout, stock reserve/release, cancel + refund, returns), `serializers.py`, `urls.py`; `views.py` (9).
  - `backend/payments/` — new `services.py` (refunds, COD collection, earnings), `webhooks.py` (9 platform + 1 Connect event handlers), `urls.py`; `views.py` (4).
  - `backend/reviews/` — new `serializers.py`, `urls.py`; `views.py` (11).
  - `backend/notifications/tasks.py` — added `send_verification_email`, `send_password_reset`; 4 new templates (`verify_email`, `password_reset` + subjects).
  - `backend/.env.example` and `backend/.env` — new keys (Stripe, Google, limits), values empty.
  - `backend/api.md` — status changed to built, small shape additions listed.
  - `readme.md` — updated: added this entry.
- **Notes**: 85 endpoints in total (locations 4, accounts 16, vendors 10, catalog 17, subscriptions 4, cart 6, orders 9, payments 4, reviews 11, dashboard 3, ai 1) + `auth/verify/`. Not tested on PostgreSQL yet (DB not set up), and real Stripe calls are untested until test keys are added. Still to build (not APIs): the Celery job that marks vendor orders `completed` after the return window and sends Stripe transfers (FR-35); it should subtract refunds from `vendor_earning`.

### 2026-12-22 — Run the API test on PostgreSQL
- **Request**: Run the test on PostgreSQL, or say what is needed to run it.
- **Commands run** (from `backend/`):
  - `Get-Service` / `Test-NetConnection` — success: service `postgresql-x64-18` running, port 5432 open; `psql` not on PATH; no Docker.
  - Reading the `DB_*` values of `.env` — rejected by the user twice; the user gave the `postgres` password instead (not written anywhere).
  - `psql.exe` from `C:\Program Files\PostgreSQL\18\bin` — failed: not found there.
  - Scratchpad `pg_probe.py` (psycopg) — success as `postgres`: server 18.6, only role `postgres`, databases `postgres`, `ostadbatch-11`, `django_database`, `portfolio`, `personal_portfolio`, `portfolio_site`, `multi_store`. As `marketplace_user` — failed: password authentication failed (the role does not exist).
  - Scratchpad `pg_testdb.py create` — created the throwaway database `marketplace_api_test`.
  - `manage.py check` with scratchpad `test_settings_pg.py` (PostgreSQL, user `postgres`, password from the `PGPASSWORD` env var) — no issues (the PostgreSQL-only `nulls_distinct` constraints are active, no warning).
  - `test_all_apis.py` on PostgreSQL — success: all migrations applied, **241/241 checks, all 85 endpoints**.
  - `pg_testdb.py drop` — dropped `marketplace_api_test`. The existing databases were not touched.
- **Files changed**:
  - `readme.md` — updated: added this entry. (No project code changed; test files are in the scratchpad.)
- **Notes**: The app itself still cannot connect with the settings in `backend/.env` because role `marketplace_user` / database `marketplace` do not exist. Either create them, or point `DB_USER`/`DB_PASSWORD`/`DB_NAME` at an existing role and an empty database, then run `python core\manage.py migrate`.

### 2026-12-23 — Frontend page list and designs
- **Request**: Read the project, list which pages the frontend needs and how many, and show some advanced designs.
- **Commands run**: Read `plan.md` (sections 3.11–3.14, 9), `frontend/multi-shop/package.json` and `src/App.jsx` — success: the React app is still the Vite starter (no router, no Tailwind, no pages).
- **Result**: 35 pages: Public 7, Sign-in 5, Shopping & account 10, Seller center 10, Admin (optional, Django admin covers it) 3. Shared components: header, Ask AI chat box, price block, address picker, footer/toasts.
- **Files changed**:
  - Private design canvas (claude.ai artifact) created; its starter board was filled with the page map (35 pages, route and API for each). A Home page board was written in the scratchpad, but its upload was stopped by the user ("show me a demo"), so it is not on the canvas.
  - `readme.md` — updated: added this entry. (No project code changed.)

### 2026-12-23 — 5 design options for the sign-in pages
- **Request**: Create the sign-in pages (Log in, Create account, Verify email, Forgot password, Reset password) with the APIs and a modern design, with all colours in a `constant.js`; first show 5 demo designs to approve.
- **Commands run**: Artifact read of the design canvas index — success: the user had added "Page 2" with their own artboard (kept); five stale board entries from the earlier stopped upload (Home, Product, Checkout, Seller dashboard, Order tracking: never uploaded) were removed from the index.
- **Files changed**:
  - Design canvas (private claude.ai artifact) — new page "Sign-in options" with 5 Log in designs: 1 Teal split, 2 Quiet card, 3 Night market (dark), 4 Nakshi stitch, 5 Big type.
  - `readme.md` — updated: added this entry. (No project code changed yet; the React pages wait for the user's choice.)

### 2026-12-23 — Build the sign-in pages (design option 1, "Teal split")
- **Request**: Option 1 approved: build Log in, Create account, Verify email, Forgot password and Reset password with the APIs, colours in one `constant.js`.
- **Commands run**:
  - `npm install react-router-dom` (in `frontend/multi-shop`) — success: 7.18.8, 0 vulnerabilities.
  - `Remove-Item src\App.css` — the Vite starter's stylesheet, no longer used.
  - `npx eslint .` — 1st run failed: `react-hooks/set-state-in-effect` in `AuthContext.jsx`; fixed (state set only in promise callbacks). 2nd run — clean.
  - `npx vite build` — success: 46 modules, JS 283 kB (89 kB gzip), CSS 7 kB.
  - Live test: throwaway PostgreSQL DB `marketplace_api_test` + `runserver 127.0.0.1:8765` (scratchpad settings, emails printed to a log) + scratchpad `test_signin_frontend.mjs`, which loads the real `src/api/auth.js` through Vite. 1st run: weak password came back as `non_field_errors` (backend fix below) and the test read the verify link wrongly (HTML copy). 2nd run: emails are quoted-printable; the test now decodes them like a mail client. 3rd run — **26/26 checks**: register, duplicate email, weak password, verify (bad/good key), resend, wrong password 401, login, guest cart merge, auth/me, 401 → refresh → retry with rotated refresh token, forgot/reset (unknown email, bad token, common password, success), logout + blacklisted refresh, old/new password, CORS for `http://localhost:5173` with `X-Cart-Token`. The test DB was dropped.
  - Backend `test_all_apis.py` (SQLite) after the serializer fix — 241/241.
- **Files changed** (`frontend/multi-shop/`):
  - `src/constant.js` (new) — the colour palette (`COLORS`), `FONTS`, `BRAND`, `API_BASE_URL`, `GOOGLE_CLIENT_ID`, `STORAGE_KEYS`, `ROUTES`, password minimum.
  - `src/theme.js` (new) — copies `COLORS`/`FONTS` into CSS variables (`--color-primary-dark` …) at start-up.
  - `src/api/client.js` (new) — `fetch` wrapper: base URL, JSON, JWT, `X-Cart-Token`, one refresh + retry on 401 (saves the rotated refresh token), `ApiError` with `status`, `fields` and the server's message.
  - `src/api/auth.js` (new) — login (+ guest cart merge), Google login, logout, register, verify email, resend, password reset + confirm, `getMe`.
  - `src/context/AuthContext.jsx`, `auth-context.js`, `useAuth.js` (new) — logged-in user for the whole app.
  - `src/components/` (new) — `Logo.jsx`, `auth/AuthLayout.jsx` (teal split), `auth/GoogleButton.jsx` (Google Identity Services), `auth/ResendVerification.jsx` (60 s cooldown), `ui/TextField.jsx` (show/hide password, errors), `ui/Button.jsx` (spinner), `ui/Alert.jsx`; `src/hooks/useCooldown.js`.
  - `src/pages/auth/` (new) — `LoginPage`, `RegisterPage`, `VerifyEmailPage`, `ForgotPasswordPage`, `ResetPasswordPage`; `src/pages/HomePage.jsx` (temporary: shows who is logged in, Log out) and `NotFoundPage.jsx`.
  - `src/App.jsx` — rewritten: React Router routes; Log in / Create account redirect logged-in users home. `src/main.jsx` — applies the theme, loads the CSS. `src/index.css` — rewritten base styles on the theme variables. `src/styles/auth.css` (new). `index.html` — title "MultiShop", Inter + Space Grotesk fonts. `.env.example` (new) — `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`.
  - `backend/accounts/serializers.py` — password rule errors at registration are now returned on the `password` field instead of `non_field_errors`.
  - `readme.md` — updated: added this entry.
- **Notes**: Google login needs `VITE_GOOGLE_CLIENT_ID` (frontend) and `GOOGLE_CLIENT_ID` (backend); until then the button says it is not set up. Running the app against the real database still needs the `backend/.env` DB fix from 2026-12-22.

### 2026-12-23 — Move manage.py so the backend runs from backend/
- **Request**: `python manage.py runserver` failed in `backend/` ("can't open file ... backend\manage.py"); fix `manage.py` so it runs from the backend folder.
- **Commands run** (from `backend/`):
  - Read `core/manage.py`; Grep for `manage.py` mentions — `manage.py` was in `backend/core/`, not `backend/`.
  - Wrote `backend/manage.py`, `Remove-Item core\manage.py` — success.
  - `python manage.py check` with no `PYTHONPATH` — no issues; `makemigrations --check --dry-run` — "No changes detected"; `import celery` resolves to the real package.
  - `python manage.py runserver 127.0.0.1:8000 --noreload` (6 s, then stopped) — system checks pass, then it stops: `password authentication failed for user "marketplace_user"` (the role in `backend/.env` does not exist on the PostgreSQL server).
- **Files changed**:
  - `backend/manage.py` (new, moved from `backend/core/manage.py`, which was deleted) — Django's standard launcher; `sys.path` now starts at `backend/`, so no `PYTHONPATH` is needed.
  - `backend/README.md` — "Run the backend" commands; the Celery note no longer says `manage.py` is in `core/`.
  - `readme.md` — updated: added this entry. Older entries keep `core\manage.py` because that is what was run then.
- **Notes**: Commands are now `python manage.py …` from `backend/`. The server starts once `backend/.env` has a working DB user (see 2026-12-22).

### 2026-12-23 — Create the app database and run the backend
- **Request**: Asked how to set up the database; the user chose "Create app user".
- **Commands run** (from `backend/`):
  - Scratchpad `setup_app_db.py` as `postgres` (password from `PGPASSWORD`, not saved) — success: role `marketplace_user` created with a random password, database `marketplace` created (owner `marketplace_user`); `backend/.env` `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` lines updated in place (values never printed; other lines untouched).
  - `python manage.py migrate` — success: all migrations applied (0 left).
  - `python manage.py loaddata seeders/locations/divisions.json seeders/locations/districts.json seeders/locations/upazilas.json` — success: 635 objects.
  - `python manage.py runserver 127.0.0.1:8000 --noreload` (stopped after the test) — success: `locations/divisions/`, `plans/`, `products/`, `categories/` all 200 (empty lists except locations).
- **Files changed**:
  - `backend/.env` — DB_* lines set for the new role and database.
  - `readme.md` — updated: added this entry.
- **Notes**: There is no admin user yet: run `python manage.py createsuperuser`. Categories and plans are empty; add them in the Django admin (`/admin/`).

### 2026-12-23 — Why `npm run dev` fails in frontend/
- **Request**: `npm run dev` in `frontend/` failed with `ENOENT ... frontend\package.json`; explain the problem first.
- **Commands run**: Glob `frontend/**/package.json` — the only project `package.json` is `frontend/multi-shop/package.json` (the rest are inside `node_modules`).
- **Files changed**: `readme.md` — updated: added this entry. (No code changed.)
- **Notes**: The React app lives in `frontend/multi-shop/`. Run `cd multi-shop` then `npm run dev`.

### 2026-12-23 — 5 design options for the public pages
- **Request**: Build the public pages (Home, Shop & search, Product, Store, Membership plans, Track an order, Page not found) with the APIs and a modern design, colours in `constant.js`; first show 5 demo designs to approve.
- **Commands run**: Artifact read of the design canvas index — success (the user's earlier move of sign-in option 1 kept).
- **Files changed**:
  - Design canvas (private claude.ai artifact) — new page "Public pages options" with 5 Home page designs, all on the existing teal/marigold palette: 1 Classic marketplace, 2 Bazaar shelves, 3 Search first, 4 Bento grid, 5 Members night (dark). Frame heights adjusted once after checking.
  - `readme.md` — updated: added this entry. (No project code changed; the React pages wait for the user's choice.)

### 2026-12-23 — Build the public pages (design option 1, "Classic marketplace")
- **Request**: Option 1 approved: build Home, Shop & search, Product, Store, Membership plans, Track an order and Page not found with the APIs; all colours in `constant.js`.
- **Commands run**:
  - `npx eslint .` — 1st run failed: `react-refresh/only-export-components` (`categoryIcon` exported from `Icon.jsx`); moved it to `src/utils/categoryIcon.js`. 2nd run — clean.
  - `npx vite build` — success: JS 336 kB (103 kB gzip), CSS 38 kB.
  - PowerShell regex replace in `shop.css` — 1st try failed (.NET used the backend folder as the current directory); re-run with the full path — success: shadow/overlay colours now come from `constant.js`; 0 colour literals left in any CSS file.
  - Live test on a throwaway PostgreSQL DB (`marketplace_api_test`): `migrate`, location `loaddata` (635 objects), `seed_demo` twice (14 products, then 0 new — safe to repeat), `runserver 127.0.0.1:8765`, scratchpad `test_public_frontend.mjs` loading the real `src/api/*.js` through Vite — **34/34 checks**: BD money format, categories tree, 12 public products (members-only hidden), home lists, search, category with children, price filter + sort, vendor filter, pagination, bad sort 400, product detail/variants, members-only 404, reviews, store + reviews + 404, guest cart (token kept, sold-out and missing-size errors), login merges guest cart, wishlist add/remove, report once, membership checkout without a Stripe price (400 message), subscriptions/me, COD checkout then guest tracking (any case, address hidden, wrong email 404), Ask AI 503 with a reply. Test DB dropped.
- **Files changed** (`frontend/multi-shop/src/`):
  - `constant.js` — new colours (`onInk`, `onInkMuted`, `onInkLink`, `imageTile`, `chatGround`, `rating`, `shadow`, `primaryShadow`, `onPrimaryOverlay`), routes (`shop`, `product()`, `store()`, `membership`, `cart`, `wishlist`, `sell`), `PAGE_SIZE`, `PRODUCT_SORTS`, `REPORT_REASONS`, `ORDER_STATUS_LABELS`, chat history limit.
  - `api/catalog.js` (new) — categories, products, product, reviews, report, store, store reviews, plans, my subscription, checkout, billing portal, order tracking, chat. `api/cart.js` (new) — cart (keeps the guest cart token), add to cart, wishlist.
  - `hooks/useApi.js` (new) — loading/error/data for pages, ignores stale answers. `utils/format.js` (new) — `taka()` with Bangladeshi grouping, dates, ratings. `utils/categoryIcon.js` (new).
  - `context/ShopContext.jsx`, `shop-context.js`, `useShop.js` (new) — cart count, wishlist hearts, toasts, Ask AI messages (kept in sessionStorage, last 10 sent).
  - `components/layout/` (new) — `ShopLayout` (route layout), `SiteHeader` (member strip, categories menu, search, wishlist, cart count, log in/out), `SiteFooter`. `components/chat/` (new) — `ChatWidget` (floating button + panel), `ChatMessages`, `ChatInput`. `components/shop/` (new) — `ProductCard`, `PriceTag` (member price rule), `ProductImage`, `Stars`, `States` (skeletons, empty, error, pagination). `components/ui/Icon.jsx` (new).
  - `pages/` — `HomePage` (rewritten: hero + Ask AI card, categories, "New this week" with sort, membership band, top sellers), `ShopPage`, `ProductPage`, `StorePage`, `MembershipPage` (+ `/membership/success`), `TrackOrderPage` (new), `NotFoundPage` (rewritten inside the shop layout).
  - `App.jsx` — `ShopProvider`; public pages under `ShopLayout`. `main.jsx` — loads `styles/shop.css` (new). `styles/auth.css` — removed the old placeholder styles.
  - `backend/catalog/management/commands/seed_demo.py` (new) — sample categories, plans, 7 approved demo stores (unusable passwords), 14 products; refuses when DEBUG is off unless `--force`. `backend/README.md` — mentions it.
  - `readme.md` — updated: added this entry.
- **Notes**: Your real database is still empty; run `python manage.py seed_demo` in `backend/` to fill it with the demo data (or add real data in `/admin/`). The pages were checked through the API and the build, not yet by eye in a browser. Cart, Wishlist and Sell links point to pages built later.

### 2026-12-23 — 5 design options for the shopping & account pages
- **Request**: Build Cart, Checkout, Order placed, Membership welcome, My orders, Order detail, Profile & password, Addresses, Wishlist and My membership with the APIs and a modern design, colours in `constant.js`; first show 5 demo designs to approve.
- **Commands run**: Artifact read of the design canvas index — success (unchanged since the last upload).
- **Files changed**:
  - Design canvas (private claude.ai artifact) — new page "Shopping & account options" with 5 Checkout designs, all on the approved palette and header: 1 Classic two-column, 2 Step by step, 3 Receipt column (with the Division → District → Upazila picker and area search), 4 Teal summary panel, 5 Shipment cards (sticky total bar). Frames 2, 4 and 5 were made shorter after checking their content height.
  - `readme.md` — updated: added this entry. (No project code changed; the React pages wait for the user's choice.)

### 2026-12-23 — Combine checkout options 2 and 4 into one demo
- **Request**: Use option 2 (Step by step) and option 4 (Teal summary panel); combine both and show a demo before approving.
- **Commands run**: Artifact read of the canvas index — success (same content, reformatted by the editor).
- **Files changed**:
  - Design canvas — new clickable board "Combined — Steps + teal summary" under a "Combined: options 2 + 4" title on the "Shopping & account options" page: white side with the step line (Address → Items → Payment), one open step at a time, finished steps folded into one line with "Change", "Back" buttons; teal side with the order summary, member savings, per-seller delivery and the Pay button, which unlocks only at the payment step and changes label for card or cash on delivery; placing the order shows the "Order placed" message with a replay button.
  - `readme.md` — updated: added this entry. (No project code changed; waiting for approval.)

### 2026-12-23 — 5 design options for the Seller center
- **Request**: Build the Seller center pages (Open a store, Dashboard, Products, Product form, Import & export CSV, Orders, Order detail, Earnings & payouts, Payout setup, Store settings) with the APIs and a modern design, colours in `constant.js`; first show 5 demo designs to approve. (The combined checkout design from the previous entry is still waiting for approval.)
- **Commands run**: Artifact read of the canvas index — success (unchanged since the last upload).
- **Files changed**:
  - Design canvas — new page "Seller center options" with 5 Dashboard designs on the approved palette, all with "orders to ship" and a one-tap "Mark shipped" (plan.md 3.12): 1 Sidebar classic (dark menu, number tiles, orders table, teal earnings card, low stock, 30-day sales chart), 2 To-do first (top tabs, "3 things need you today": orders as cards, connect payouts, restock), 3 Teal rail + earnings (icon rail, sales + earnings hero with chart, orders list, best-seller bars), 4 Phone first (390×844, big buttons, bottom tabs), 5 Analytics (light menu, tiles with trend lines, large chart, best-sellers table, earnings split bar, recent payouts). Sample numbers follow the `vendor/stats/` example in api.md. After checking: option 1's orders/side row made to wrap on phones; frames 1, 2, 3 and 5 shortened; option 5's sales trend uses real 5-day totals instead of a projected last week.
  - `readme.md` — updated: added this entry. (No project code changed; waiting for approval.)

### 2026-12-23 — Combine seller options 2 + 3; build the shopping & account pages
- **Request**: Combine seller dashboard options "To-do first" and "Teal rail + earnings" into a demo; approve "Combined: options 2 + 4" for the shopping & account pages (so build them).
- **Commands run**:
  - Artifact read of the canvas index — success (unchanged).
  - `npm install @stripe/stripe-js` (in `frontend/multi-shop`) — success: 10.5.1, 0 vulnerabilities.
  - `npx eslint .` — clean. `npx vite build` — success: JS 392 kB (117 kB gzip), CSS 59 kB. Colour-literal scan of all CSS — 0.
  - Live test on a throwaway PostgreSQL DB (migrate, locations, `seed_demo`, `runserver 127.0.0.1:8765`) with scratchpad `test_account_frontend.mjs` loading the real `src/api/*.js` and `src/utils/address.js` through Vite: 1st run stopped at the avatar upload — the test's hand-written 1×1 PNG was corrupt (the server was right to refuse it); 2nd run with a valid PNG — **38/38 checks**: guest cart add/update/remove + zone-based delivery, location lists + area search, address checks, guest COD checkout (missing email 400, cart emptied, empty-cart 400), profile + phone error + avatar, password change, addresses (first default, round trip, make default, wrong district 400, delete), checkout with a saved address, orders list/detail, cancel one part, delivered part (set in Django) → return (too many 400, success), product review, seller review, review buttons gone, card checkout without Stripe → 502/503 with the cart kept, wishlist, membership (none), billing portal 400. The public-pages test re-run afterwards — 34/34. Test DBs dropped.
- **Files changed**:
  - Design canvas — new clickable board "Combined — To-do + teal rail" under "Combined: options 2 + 3" on "Seller center options": teal icon rail, "N things need you today" (orders to ship as cards with Mark shipped that move out of the list, connect payouts, restock), sales + earnings hero with chart, best-seller bars.
  - `frontend/multi-shop/src/constant.js` — colour `onPrimaryLine`; `STRIPE_PUBLISHABLE_KEY`; routes (membershipWelcome, checkout, orderPlaced, account, orders, order, addresses, myMembership); `DELIVERY_ZONES`, `PHONE_PATTERN`, `RETURN_REASONS`, `ORDER_STATUS_TONE`. `.env.example` — `VITE_STRIPE_PUBLISHABLE_KEY`.
  - `src/api/cart.js` (zone estimate, update, remove, clear), `src/api/orders.js` (new: checkout, orders, cancel, return, product and seller reviews), `src/api/account.js` (new: profile with avatar, password, addresses, location lists + search), `src/lib/stripe.js` (new: loads Stripe.js only when a key is set).
  - `src/context/ShopContext.jsx` / `useShop.js` — `syncCart()` for the header count, `wishLoaded`.
  - `src/components/` — `RequireAuth.jsx`, `account/AccountLayout.jsx` (teal side menu), `account/AddressForm.jsx` (name, phone, area search, Division → District → Upazila, delivery zone), `checkout/TealSummary.jsx`, `shop/OrderProgress.jsx` (moved out of the Track page), `ui/Button.jsx` (keeps extra class names), `ui/Icon.jsx` (card, cash, pin, receipt, return, logout), `layout/SiteHeader.jsx` ("Hi, name" links to My orders). `src/utils/address.js` (new).
  - `src/pages/shop/` (new) — `CartPage`, `CheckoutPage` (steps + teal summary, saved or new address, guest email, card via Stripe Card Element or cash on delivery, retry for a failed card, cart-changed warnings), `OrderPlacedPage` (guest tracking link + account offer), `MembershipWelcomePage` (checks until Stripe's webhook switches membership on). `src/pages/account/` (new) — `MyOrdersPage`, `OrderDetailPage` (progress per seller, tracking, cancel, return, reviews), `ProfilePage`, `AddressesPage`, `WishlistPage`, `MyMembershipPage` (Stripe Customer Portal).
  - `src/App.jsx` — checkout route on its own layout; cart, order placed, membership welcome in the shop layout; account pages behind `RequireAuth` + `AccountLayout`. `src/pages/MembershipPage.jsx` — removed the old welcome option. `src/pages/TrackOrderPage.jsx` — uses `OrderProgress`. `src/main.jsx` — loads `styles/account.css` (new).
  - `readme.md` — updated: added this entry.
- **Notes**: Card payment needs `VITE_STRIPE_PUBLISHABLE_KEY` (frontend) plus `STRIPE_SECRET_KEY` and the webhook secret (backend); without them checkout offers cash on delivery only. Checked through the API and the build, not yet by eye in a browser. The combined seller dashboard is waiting for approval.

### 2026-12-24 — Build the Seller center (design "Combined: options 2 + 3")
- **Request**: Approved the combined seller dashboard; build Open a store, Dashboard, Products, Product form, Import & export CSV, Orders, Order detail, Earnings & payouts, Payout setup and Store settings with the APIs.
- **Commands run** (in `frontend/multi-shop` unless noted):
  - `npx eslint .` — clean. `npx vite build` — success: JS 451 kB (131 kB gzip), CSS 72 kB. Colour scan: 0 literals in CSS; 0 hex colours in any `.js`/`.jsx` except `constant.js` (re-checked with a recursive `Get-ChildItem` because the first `Select-String` path pattern was not recursive).
  - Live test on a throwaway PostgreSQL DB (migrate, locations, `seed_demo`, `runserver 127.0.0.1:8765`) with scratchpad `test_seller_frontend.mjs` — **34/34 checks**: no store → 403, open a store with a logo (approved, is_vendor), second store 400, listing limit + commission, store fees + banner, negative fee 400, member price > price 400, draft → published, options (duplicate 400), photos (upload, make main, delete), list filter + SKU search, CSV import (created/updated/bad row) and export download, buyer places two COD orders, Mark shipped from "confirmed" through "processing" with tracking + courier, timeline, allowed next, backwards 400, delivered, order money (earning = items + delivery − commission), seller cancel returns stock, tab filter, stats (sales, today, top product, low stock), bad period 400, earnings on hold, payout status, Stripe connect without keys 502/503, delete → archive when ordered / gone when not. Then the public (34/34) and shopping & account (38/38) tests re-run on a fresh DB. Test DBs dropped.
- **Files changed** (`frontend/multi-shop/src/`):
  - `constant.js` — seller routes, `STATS_PERIODS`, `PRODUCT_STATUS`, `VISIBILITY_LABELS`, `TO_SHIP_STATUSES`, `VENDOR_ORDER_TABS`, `COURIERS`, `PRODUCT_CSV_COLUMNS`, `LOW_STOCK_AT`.
  - `api/vendor.js` (new) — store, Stripe Connect, stats, earnings, products + options + photos, CSV import/export, orders, `markShipped()` (goes through "processing" when needed). `api/client.js` — `apiBlob()` for logged-in file downloads. `utils/download.js` (new) — `saveBlob()`. `hooks/useApi.js` — `keepPrevious` option (no loading flash on reload).
  - `components/seller/` (new) — `SellerLayout` (teal icon rail with a "to ship" badge, store bar, approval notice, Ask AI), `useSeller.js`, `ShipCard` (Mark shipped with optional tracking + courier), `SalesChart` (daily bars, empty days filled, today in marigold, tidy scale). `components/ui/Icon.jsx` — dashboard, csv, bank, upload, download, trash, image, plus. `components/layout/SiteHeader.jsx` — "Seller center" link for sellers.
  - `pages/seller/` (new) — `OpenStorePage`, `SellerDashboardPage` ("N things need you today", ship cards, payouts + restock to-dos, earnings + chart with period switch, best sellers), `SellerProductsPage`, `ProductFormPage` (details, Ask AI price help, photos, sizes/colours), `ImportExportPage` (template, import result table, export), `SellerOrdersPage` (status tabs), `SellerOrderDetailPage` (next allowed steps, tracking, cancel with reason, address, money), `EarningsPage`, `PayoutSetupPage`, `StoreSettingsPage` (logo, banner, delivery fee per zone).
  - `App.jsx` — `/sell` in the shop layout (login needed); `/vendor/*` under `RequireAuth` + `SellerLayout`. `main.jsx` — loads `styles/seller.css` (new).
  - `readme.md` — updated: added this entry.
- **Notes**: Payout setup needs real Stripe keys (Connect) to open Stripe's form. Checked through the API and the build, not yet by eye in a browser. Remaining from the page map: the 3 optional admin pages (the Django admin covers them).

### 2026-12-24 — Used products, and commission set only by the admin
- **Request**: (1) Sellers can sell used products too: add buying and selling of used items. (2) Only the admin sets the commission: no fixed rate; the admin can give 0% platform-wide and to single sellers. Update all requirements.
- **Decisions**: conditions `new`, `like_new`, `good`, `fair` (+ optional note, required in the form for `fair`); platform rate in a one-row `MarketplaceSettings` table starting at **0%**; per-store override where 0 means 0% and empty means the platform rate; the rate stays frozen per vendor order.
- **Commands run**:
  - Grep for `PLATFORM_DEFAULT_COMMISSION`, `commission_rate`, "10%" and "condition" across the project (no used-product concept existed).
  - PowerShell line filter on `backend/.env` — removed the 1 `PLATFORM_DEFAULT_COMMISSION=10` line without printing the file.
  - `python manage.py makemigrations vendors catalog orders` — created `catalog/0002_product_condition_product_condition_note`, `orders/0002_orderitem_condition_snapshot`, `vendors/0002_marketplacesettings_alter_vendor_commission_rate`; `manage.py check` — no issues.
  - Backend test on SQLite — stopped by the user ("run api test on postgreSQL"); then the user asked to delete the temporary data after the test and connect to the main database.
  - Backend `test_all_apis.py` on a temporary PostgreSQL DB — 1st run 281/282 (the test reused a Python user object with a cached store; real requests load the user fresh); the cache is cleared in the test; 2nd run — **282/282, 89 routes**. Temporary DB dropped.
  - Main database: `python manage.py migrate` — the 3 migrations applied to `marketplace`; platform commission there = 0.00; `migrate --check` — up to date.
  - Frontend: `npx eslint .` — clean; `npx vite build` — success; colour scans — 0 literals in CSS, 0 hex colours outside `constant.js`.
  - Live frontend tests on a temporary PostgreSQL DB (`seed_demo` now 17 products, 3 used): seller **46/46** (incl. 0% start, terms, admin 8% then store 0%, old order keeps 8%, used item + filter, CSV condition columns), account **38/38**, public 33/34 → the hard-coded "12 products" check was replaced by the visibility rule + a used-filter check → **35/35**. Temporary DBs dropped.
- **Files changed**:
  - `backend/vendors/models.py` — `MarketplaceSettings` (one row, `default_commission_rate` 0–100, default 0, cannot be deleted); `Vendor.commission_rate` admin-only, `effective_commission_rate` uses the platform row (no settings fallback), `has_own_commission`. `vendors/admin.py` — Marketplace settings admin; commission editable in the vendor list; actions "Set 0% commission" and "Use the platform commission rate". `vendors/serializers.py` — `commission_source`; admin vendor list shows own + effective rate; `CommissionSerializer`, `MarketplaceSettingsSerializer`. `vendors/views.py` + `urls.py` — `GET vendor/terms/`, `GET/PATCH admin/settings/`, `PATCH admin/vendors/{id}/commission/`.
  - `backend/core/settings.py` — removed `PLATFORM_DEFAULT_COMMISSION`. `backend/.env.example`, `backend/.env` — removed the line.
  - `backend/catalog/models.py` — `Product.condition`, `condition_note`, `USED_CONDITIONS`, `is_used`; note emptied for new items. `catalog/admin.py` — condition column + filter. `catalog/serializers.py` — condition fields on cards, detail and vendor products. `catalog/views.py` — `?condition=new|used|like_new|good|fair` (400 otherwise); CSV import/export columns `condition`, `condition_note`. `catalog/management/commands/seed_demo.py` — 3 used demo products.
  - `backend/orders/models.py` — `OrderItem.condition_snapshot`; `orders/services.py` fills it; `orders/serializers.py` returns `condition` per item. `backend/cart/services.py` — `product.condition` in the cart.
  - `backend/ai/tools.py` — `search_products(..., condition)` returns the condition; `get_price_range(..., condition)` compares used with used. `ai/services.py` — the assistant says when an item is used.
  - `frontend/multi-shop/src/constant.js` — colours `used`, `usedTint`; `PRODUCT_CONDITIONS`, `CONDITION_FILTERS`; CSV columns + condition. `utils/format.js` — `usedLabel()`, `commissionText()`. `api/vendor.js` — `getSellerTerms()`.
  - Frontend pages/components — `ProductCard` (Used badge), `ProductPage` (grade, hint, seller's note), `ShopPage` (Condition filter, "Used & pre-owned" title), `HomePage` ("Used & pre-owned" link), `CartPage`, `CheckoutPage`, `TealSummary`, `OrderDetailPage`, `SellerOrderDetailPage` (condition per item; commission "None" when 0 and "keeps the rate it was placed with"), `ProductFormPage` (condition picker, note, Ask AI price for used items), `SellerProductsPage`, `ImportExportPage` (template with a used row, column help), `OpenStorePage` (live terms instead of "10%"), `SellerDashboardPage`, `EarningsPage`, `StoreSettingsPage` (commission set by MultiShop, 0% shown as none). `styles/shop.css`, `styles/seller.css` — used badge, condition box, condition picker.
  - `plan.md` — FR-10, FR-14, FR-34 (admin-only commission, 0% allowed, frozen per order), FR-35, new FR-56 (used products), easy-selling summary, data model, env list.
  - `backend/api.md` — status (89 endpoints), new endpoints and shapes, `condition` filter, product fields, CSV columns, order item `condition`. `backend/README.md` — Vendor commission, `MarketplaceSettings`, Product condition fields, `OrderItem.condition_snapshot`, seed_demo count.
  - `readme.md` — updated: added this entry.
- **Notes**: On your main database every store now has 0% commission until you set a rate in the Django admin (Marketplace settings) or per store. Orders placed earlier keep the rate they had (they were frozen at 10%). Not yet checked by eye in a browser.

### 2026-12-24 — 5 design options for the admin pages
- **Request**: Build the optional admin pages (Reports, Seller approvals, Reported listings) with the APIs and a modern design, colours in `constant.js`; first show 5 demo designs to approve.
- **Commands run**: Artifact read of the canvas index — success (unchanged). PowerShell text replace in the scratchpad copies — shortened frames 1, 2, 3 and 5 to fit their content.
- **Files changed**:
  - Design canvas (private claude.ai artifact) — new page "Admin options" with 5 Reports designs, using the `admin/reports/` example numbers plus the platform commission: 1 Sidebar console (dark menu with badges, date range, 8 number tiles, sellers waiting with Approve/Reject, teal commission card), 2 Review queue first ("5 things to review": new sellers and reported listings with Hide / Dismiss / Suspend, numbers below), 3 Teal rail + money (same rail as the Seller center, GMV hero, "where the money goes" bar), 4 Report sheet (printable document with a figures table, Download CSV and Print), 5 Control room (dark, marigold commission card, one "Needs a decision" list).
  - `readme.md` — updated: added this entry. (No project code changed; waiting for approval.)

### 2026-12-24 — 5 combined admin designs
- **Request**: Combine all 5 admin options, stylish and simple to use; show 5 more demos before approving.
- **Commands run**: Artifact read of the canvas index — success (unchanged). PowerShell edit of the scratchpad canvas index — added 5 boards and a title (34 boards in total).
- **Files changed**:
  - Design canvas — "Combined: 5 more options (all clickable)" row on the "Admin options" page. In every demo Approve / Reject / Hide listing / Dismiss remove the item and update counts and badges, with a "Replay the demo" button. A Teal rail, queue + money (rail from 3, review cards from 2, money bar from 3, tiles from 1, CSV/Print from 4); B Split (dark top bar, filter chips All / Sellers / Listings, decision list, report sheet on the right that updates); C Light / dark switch (sidebar from 1 with a theme button, marigold commission card from 5); D Today + Report tabs (two big tabs: grouped queue, or the printable report with period chips and the money bar); E Command card (dark number band with money bar, one decision at a time with progress dots, "Later", and an "Up next" list).
  - `readme.md` — updated: added this entry. (No project code changed; waiting for approval.)

### 2026-12-24 — Admin pages built (approved design A "Teal rail, queue + money")
- **Request**: "A: Teal rail, queue + money. approve" — build the 3 admin pages (Reports, Seller approvals, Reported listings) with the APIs; colours in `constant.js`.
- **Commands run**:
  - `python manage.py check` — no issues.
  - `npx eslint .` — 1st run: 1 error (`no-irregular-whitespace`, a literal BOM character in the CSV code of `AdminTodayPage.jsx`); replaced with the escaped `﻿` — clean.
  - `npx vite build` — success. Colour scans — 0 literals in CSS, 0 hex colours outside `constant.js`.
  - Backend `test_all_apis.py` on a temporary PostgreSQL DB (new checks: report shows vendor id + store slug, customer 403, dismiss with note, bad status 400, hide listing → archived + actioned, hidden for buyers, republish, `is_staff` on `auth/me/`) — **295/295, 90 routes**. Temporary DB dropped.
  - Live frontend test on a temporary PostgreSQL DB (migrate, `seed_demo`, `runserver 127.0.0.1:8765`) with scratchpad `test_admin_frontend.mjs` loading the real `src/api/admin.js` — 1st attempt used a product slug that is not in the demo data, changed to `clay-water-jug` before running; run — **25/25 checks**: `is_staff` false/true, non-admin 403, report figures, bad date range 400, queue counts (2 sellers + 2 reports), platform rate 0% → 7.5%, over 100% 400, store 0% and back to platform rate, approve, reject + reason, suspend + reason, re-approve clears the reason, hide listing (404 in the shop), dismiss with note, reopen, suspend store from a report (store page 404), open reports 0, admin without a store 403 in the Seller center. Temporary DB dropped.
- **Files changed**:
  - `backend/dashboard/serializers.py` — reported listing shows status, condition, store slug, vendor id and vendor status; new `ReportUpdateSerializer`. `dashboard/views.py` + `urls.py` — `PATCH admin/reports/listings/{id}/` (status, admin note, `hide_product` archives the listing and closes all its open reports).
  - `backend/accounts/serializers.py` — `is_staff` on the login user and `auth/me/`.
  - `frontend/multi-shop/src/constant.js` — routes `/admin`, `/admin/sellers`, `/admin/listings`; `ADMIN_SELLER_TABS`, `ADMIN_REPORT_TABS`, `VENDOR_STATUS`.
  - New: `src/api/admin.js`; `src/components/admin/AdminLayout.jsx` (staff only, teal rail Today / Sellers / Listings with badges, Django admin link), `useAdmin.js`, `ReviewCards.jsx` (seller card: Approve / Reject with reason; report card: Hide listing / Dismiss / Suspend store / Reopen), `PlatformCommission.jsx` (teal tile, 0% shown as off, inline change); `src/pages/admin/AdminTodayPage.jsx` ("N things to review" queue, date range, GMV + "where the money goes" bar, tiles, Download CSV, Print), `AdminSellersPage.jsx` (status tabs, table, commission per store incl. 0% / platform rate, approve / reject / suspend with reason), `AdminListingsPage.jsx` (Open / Actioned / Dismissed tabs, report cards); `src/styles/admin.css` (incl. print styles).
  - `src/components/ui/Icon.jsx` — `gear`, `printer` icons. `src/App.jsx` — admin routes. `src/components/layout/SiteHeader.jsx` — "Admin" link for staff. `src/main.jsx` — imports `admin.css`.
  - `backend/api.md` — 90 endpoints, the new PATCH endpoint and report shape, `is_staff`.
  - `readme.md` — updated: added this entry.
- **Notes**: Your main database has no admin user yet; run `python manage.py createsuperuser` in `backend/`, then log in on the site and use the "Admin" link (or `/admin`). Not yet checked by eye in a browser.

### 2026-12-24 — Where the admin logs in
- **Request**: Show the admin login page.
- **Commands run**: Port check — 8000 (Django) and 5173 (Vite) already running; `GET /api/v1/plans/` → 200, `GET /login` → 200. `manage.py shell` count of staff accounts in the main DB — 1.
- **Files changed**: `readme.md` — updated: added this entry. (No code changed: admins use the normal `/login` page; `/admin` sends logged-out visitors to `/login?next=/admin`.)

### 2026-12-24 — Admin site not showing: found and fixed
- **Request**: Re-run and check the admin backend + frontend API integration; the admin site isn't showing.
- **Commands run**:
  - Process check — Vite (5173) and Django `runserver` (8000) running; Django started 1:45:30, `accounts/serializers.py` saved 1:45:32.
  - Read-only calls to the live API as the existing admin account (short-lived token made in `manage.py shell`): `admin/reports/`, `admin/vendors/`, `admin/reports/listings/`, `admin/settings/` → 200; no token → 401; CORS preflight from 5173 → 200. **`auth/me/` had no `is_staff`** although the code has it → the running server held the old serializer (its auto-reloader missed the save 2 s after start), so the frontend saw a non-admin and showed "Admins only" / no Admin link.
  - Fix: touched `accounts/serializers.py` to make `runserver` reload — `auth/me/` now returns `is_staff: true`. `PATCH admin/reports/listings/999999/` → 404 (route live, no data changed).
  - Vite: all 12 admin modules + `admin.css` served 200 (compile fine); every icon name used by the admin pages exists.
  - Re-run on a temporary PostgreSQL DB: backend `test_all_apis.py` **295/295, 90 routes**; `test_admin_frontend.mjs` **25/25**. Temporary DB dropped.
- **Files changed**: `backend/accounts/serializers.py` — timestamp only (no content change). `readme.md` — updated: added this entry.
- **Notes**: In the browser, log out and log in again (or reload the page) so the site fetches `auth/me/` with `is_staff`.

### 2026-12-24 — Three benefits of the project
- **Request**: Read the project and give 3 points on its benefits.
- **Commands run**: Glob of the project; PowerShell `Get-ChildItem -Recurse` (excluding venv/node_modules) — success. Read `plan.md`, `readme.md`, `backend/README.md` — success.
- **Files changed**: `readme.md` — updated: added this entry. (No code changed.)
- **Notes**: Benefits given: easy selling for anyone, safe multi-vendor payments with admin-set commission, and an AI assistant grounded in real shop data (plus member perks and local Bangladesh fit).
