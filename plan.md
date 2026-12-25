# Multi-Vendor Marketplace — Project Plan

A marketplace where **anyone** can open a store, list products and sell, and anyone can buy, with as few
steps as possible.
The platform takes payment from the customer, keeps a commission, and pays out each vendor.
Customers can buy a **membership subscription** that unlocks **member discounts** and
**members-only products** that are hidden from everyone else.

**AI chatbot (Google Gemini API)**: a simple chat box on the site. Buyers ask it for **product suggestions** and
**what other buyers say about a seller**; sellers ask it **what price to set**. It answers from the shop's real data.
See section 3.11.

**No Google Maps / location services.** Addresses are typed into a normal form, and shipping uses flat or
zone rates picked from a list. There is no map, geolocation or distance search (section 3.14).

---

## 0. Working rule — activity log

**Every** user command, every terminal command that is run, and every change to the project
(file created, edited or deleted; package installed; migration run; config changed) **must be recorded in
[readme.md](readme.md)** under the "Project Activity Log" section.

The entry is written after each user command, as part of carrying out that command, before the work is
reported as done. Nothing is skipped, including read-only commands (listing folders, reading files) and
commands that fail.

Each log entry records:
- **Date** (YYYY-MM-DD)
- **Request**: what the user asked for, in short
- **Commands run**: the exact terminal commands, with a one-line result (success / error)
- **Files changed**: each file path with `created` / `updated` / `deleted` and what changed
- **Notes**: decisions made, problems found, follow-ups

Entries are appended newest-last and are never removed or rewritten, so the log is a full project history.

---

## 1. Tech stack

| Layer | Choice |
|---|---|
| Backend API | Django + Django REST Framework (Python 3.14, venv in `backend/myvenv`) |
| Database | PostgreSQL |
| Cache / queue broker | Redis |
| Background jobs | Celery + django-celery-beat |
| Payments | Stripe Checkout / PaymentIntents |
| Vendor payouts | Stripe Connect (Express accounts) |
| Subscriptions | Stripe Billing (recurring prices) |
| Media storage | Local in dev, S3-compatible in production (django-storages) |
| Auth | JWT (simplejwt) + django-allauth (signup, email verification, password reset) |
| Frontend | React (Vite), React Router, Tailwind CSS, Stripe.js |
| API calls (frontend) | The browser's built-in **`fetch`**, with no axios or other HTTP library. One small wrapper is in `src/api/client.js` (see section 9.1). |
| API docs | drf-spectacular (Swagger UI at `/api/docs/`) |
| AI chatbot | Google Gemini API through the official `google-genai` Python SDK, one "Flash" model with function calling. The model name is set in `.env`. |
| Maps | **None.** No Google Maps or geolocation APIs. |
| Deployment | Docker Compose (web, worker, beat, postgres, redis) → Render / Railway / VPS |

Python dependencies: [backend/requirements.txt](backend/requirements.txt).

---

## 2. User roles

| Role | Can do |
|---|---|
| **Guest** | Browse public products and stores, search, view the cart |
| **Customer** | Everything a guest can do, plus checkout, order history, reviews, wishlist, addresses |
| **Subscriber (member)** | Everything a customer can do, plus member prices and members-only products |
| **Vendor** | Manage their own store, products, inventory, orders, payouts and analytics |
| **Admin (platform)** | Approve vendors, moderate products/reviews, set commission, manage plans, refunds, reports |

One `User` account can be a customer **and** own a vendor store.

---

## 3. Functional requirements

### 3.1 Accounts & authentication
- FR-1 Register with email and password, then verify the email.
- FR-2 Log in or log out with JWT (access + refresh tokens). Password reset by email.
- FR-3 Profile management: name, phone, avatar, and multiple shipping addresses.
- FR-4 Optional Google login (allauth).

### 3.2 Vendor onboarding & store
- FR-5 **Any** logged-in user can open a store in one short form: store name and, optionally, a logo. Description, banner
  and business info can be added later.
- FR-6 New stores are **approved automatically** (`status=approved`) so the seller can publish at once. Safety comes from
  limits for new sellers (e.g. max 20 active listings until the first 3 orders are completed), holding payouts until the
  payout account is verified, a "Report listing" button for buyers, and admin suspension (FR-9). Admins can switch to
  manual approval with a setting.
- FR-7 The vendor connects a Stripe Express account (onboarding link) so they can receive payouts.
- FR-8 Public store page: logo, banner, description, rating, product list.
- FR-9 Vendors can be suspended by the admin. A suspended vendor's products are hidden from everyone.

### 3.3 Product catalog
- FR-10 The vendor creates, edits and deletes products: title, description, category, images (several), price,
  optional **member price**, stock, SKU, **condition** (new or used, see FR-56), and variants (e.g. size/colour) with
  their own stock and price.
- FR-11 Product status: `draft` → `published` → `archived`.
- FR-12 **Visibility**: `public` or `members_only`.
- FR-13 Admin-managed category tree. Vendors choose a category; they cannot create one.
- FR-14 Search by keyword. Filter by category, vendor, price range, rating and **condition** (new / used / one used
  grade). Sort by newest, price or popularity.
- FR-15 Bulk product import/export by CSV.

### 3.4 Membership subscription
- FR-16 The admin defines subscription plans (e.g. Monthly, Yearly) with a price and benefits.
- FR-17 A customer subscribes through Stripe Checkout (subscription mode). Renewals are automatic.
- FR-18 While the subscription is `active` or `trialing`, the customer:
  - sees and can buy **members-only** products,
  - pays the **member price** where a vendor set one, or the platform-wide member discount % otherwise.
- FR-19 A customer can cancel. Access lasts until the end of the paid period. Failed renewal payments
  move the account to `past_due`, and member benefits stop after a grace period.
- FR-20 Customer self-service: view plan, next billing date and invoices, and update the card (Stripe Customer Portal).
- FR-21 **Members-only products must be invisible** to non-members everywhere: listing, search, store page,
  product detail URL (return 404), cart and checkout. This is enforced on the **server**, not only hidden in the UI.

### 3.5 Cart & checkout
- FR-22 One cart can hold items from **several vendors**.
- FR-23 Prices are recalculated on the server at checkout (never trust client prices). Membership and stock are
  re-checked at payment time.
- FR-24 Shipping fee per vendor (flat rate per vendor in v1).
- FR-25 *(Removed: no coupon codes. Discounts come only from membership pricing.)*
- FR-26 Payment by card through Stripe. Optional cash-on-delivery or SSLCommerz as a later extension.

### 3.6 Orders
- FR-27 A checkout creates one **Order** (what the customer sees) split into one **VendorOrder** per vendor
  (what each vendor sees and fulfils).
- FR-28 VendorOrder status: `pending_payment` → `paid` → `processing` → `shipped` → `delivered` → `completed`,
  plus `cancelled` and `refunded`.
- FR-29 The vendor updates the status and adds a tracking number. The customer gets an email on each change.
- FR-30 Order items keep a snapshot of title, price and member-discount at purchase time.
- FR-31 Stock is reserved when payment succeeds and returned on cancel/refund.
- FR-32 Customer can request cancellation (before shipping) or a return/refund (within N days after delivery).

### 3.7 Payments, commission & payouts
- FR-33 The platform charges the customer once for the whole order (Stripe "separate charges and transfers").
- FR-34 **Commission is set only by the admin. There is no fixed rate in the code.**
  - The admin sets a **platform rate** (Django admin → Marketplace settings, or `PATCH admin/settings/`). It starts
    at **0%** until the admin sets it.
  - The admin can give any store its **own rate** (`PATCH admin/vendors/{id}/commission/`, or the Vendor admin).
    **0% is allowed** both platform-wide and per store. An empty store rate means "use the platform rate".
  - Sellers can see their rate (store settings, dashboard, earnings) but can never change it.
  - The rate is **frozen on each VendorOrder at checkout**: changing a rate later only affects new orders.
  - Commission is taken on the item subtotal only, not on the delivery fee.
- FR-35 Vendor earnings = item subtotal + shipping − commission (commission may be 0). Held until the VendorOrder is `completed`
  (delivered + return window passed), then transferred to the vendor's Stripe account by a Celery job.
- FR-36 Refunds reverse the charge (full or partial) and adjust or reverse the vendor transfer.
- FR-37 All Stripe events arrive through **webhooks** that are signature-verified and idempotent (event IDs stored).

### 3.8 Reviews & engagement
- FR-38 Only customers who bought a product (delivered order) can review it: 1–5 stars and text.
- FR-39 Store rating is the average of its product ratings. The admin can hide abusive reviews.
- FR-40 Wishlist.

### 3.9 Dashboards
- FR-41 **Vendor dashboard**: sales summary, orders to fulfil, low-stock alerts, earnings (pending / paid out), products.
- FR-42 **Admin dashboard** (Django admin + a few custom API reports): vendors awaiting approval, GMV,
  commission earned, active subscribers, refunds.
- FR-43 **Customer area**: orders, subscription, addresses, wishlist, reviews.

### 3.10 Notifications
- FR-44 Emails for: verification, order confirmation, status changes, vendor new order, vendor approval,
  subscription started/renewed/failed/cancelled, payout sent.

### 3.11 AI chatbot (Google Gemini API)

One **chat box**: a floating "Ask AI" button at the bottom-right of every page. The user types a question in plain words,
and the bot answers in a few sentences, with product cards or a price where it fits. This is the only AI feature.

**What it can do**
- FR-45 **Suggest products** (buyers): *"I need a birthday gift for my sister under ৳2000"* → the bot searches the shop
  and shows 3–5 real products with a short reason for each and a link or an "Add to cart" button.
- FR-46 **Tell about seller reviews** (buyers): *"Is Rahim Fashion a good seller?"* → the bot reads that store's reviews
  and replies with the average rating, the number of reviews, and what buyers liked and disliked.
- FR-47 **Suggest a price** (sellers): *"What price should I set for a cotton T-shirt?"* → the bot looks at the prices of
  similar products in the shop and replies, for example: *"Similar items sell for ৳350–600, most around ৳450. I suggest ৳450."*
  The seller decides and sets the price in the normal product form.

**How it works (simple)**
- FR-48 The frontend sends the new message and the last few chat messages to `POST /api/v1/chat/`.
- FR-49 Django sends them to Gemini with a short instruction ("You are the shop assistant. Only suggest products
  returned by the tools. Keep answers short.") and **3 tools** (Gemini function calling):

  | Tool | What it does in our DB |
  |---|---|
  | `search_products(keywords, category, max_price)` | Normal product search through `visible_to(user)`; returns up to 5 products (id, title, price, rating, store) |
  | `get_seller_reviews(store_name)` | Returns the store's average rating, review count and the latest 30 review texts |
  | `get_price_range(keywords, category)` | Returns the lowest, typical (median) and highest price of similar published products |

  Gemini picks a tool, Django runs it, and Gemini writes the reply. With the `google-genai` SDK, the tools are
  ordinary Python functions passed in `tools=[...]`.
- FR-50 The bot uses only tool results, so it **cannot invent products or prices**. If nothing is found, it says so.
- FR-51 The reply returns text plus product IDs, and the frontend shows those as small product cards.

**Simple rules**
- FR-52 No personal data (names, emails, phones, addresses) is sent to Gemini.
- FR-53 A limit of 20 messages per user per hour, and a timeout. If Gemini fails, the bot replies
  "Sorry, the assistant is not available right now."
- FR-54 In v1, chat history is kept only in the browser, not in the DB.
- FR-55 Seller reviews: after delivery, the buyer gives the **seller** 1–5 stars and a short comment
  (`SellerReview`, one per VendorOrder). They are shown on the store page and used by the bot.

### 3.11b Used (second-hand) products
- FR-56 Sellers can sell **used products** as well as new ones, and buyers can buy them through the same cart,
  checkout, payment, returns and reviews.
  - Each product has a `condition`: `new` (default), `like_new` ("Used – like new"), `good` ("Used – good") or
    `fair` ("Used – fair").
  - A used product has an optional `condition_note` (wear, marks, missing parts). The seller form asks for it,
    and requires it for `fair`.
  - Buyers see a "Used – …" badge on cards and in the cart, the grade and the seller's note on the product page,
    and can filter the shop by `condition` (new only / used only / one grade). The home page links to
    "Used & pre-owned".
  - The condition is frozen on each order line (`OrderItem.condition_snapshot`), so the order shows what was bought.
  - CSV import/export has optional `condition` and `condition_note` columns (empty = new).
  - The chatbot says when a product is used. `search_products` and `get_price_range` take a `condition`, so price
    advice for a used item compares it with other used items.

### 3.12 Easy selling (summary)
- Open a store in 1 form (FR-5) → publish at once (FR-6).
- Not sure about the price? Ask the chatbot (FR-47).
- Simple product form: only title, price, stock, category and one photo are required. Variants are optional ("Add sizes/colours").
- New or used: one tap picks the condition; used items get a short "what buyers should know" note (FR-56).
- No surprise fees: the commission is whatever the admin set (it can be 0%), and the seller sees it before opening a store.
- Mobile-friendly seller dashboard: "orders to ship" first, with one-tap "Mark shipped".
- Payout setup can wait until the first sale.

### 3.13 Easy buying (summary)
- **Guest checkout** with email only. An account is offered after payment ("save your details").
- One-page checkout: address, delivery and payment on one screen, with saved addresses for logged-in users.
- Payment by card (Stripe) and **cash on delivery**. Local wallets (bKash/Nagad via SSLCommerz) are optional (FR-26).
- The chatbot suggests products (FR-45) and explains a seller's reviews (FR-46).
- Order tracking page with a status timeline. The tracking number is shown as text or a courier link.

### 3.14 No map integration
- Addresses: name, phone, then **Division → District → Upazila/Thana** dropdowns filled from our own database
  (new `locations` app), plus free text for area and house/road, and an optional postcode. A type-ahead box
  (`GET locations/search/?q=`) suggests matching areas and fills all three dropdowns. No map pin and no Google Places autocomplete.
- Location data is seeded from `backend/seeders/locations/*.json`: 8 divisions, 64 districts, and 563 areas
  (495 upazilas, 66 Dhaka/Chattogram metro thanas, 2 city corporations).
- Shipping: a flat rate per seller in v1, then **zone rates** chosen from a list. Every upazila has a `delivery_zone`
  (`inside_dhaka` / `sub_dhaka` / `outside_dhaka`), the same zones local couriers use.
- No "near me" search, no store locator, no geolocation in the browser.

---

## 4. Non-functional requirements

- **Security**: HTTPS only; JWT stored safely (short-lived access token, refresh rotation); object-level permission
  checks (a vendor can only touch their own products/orders); rate limiting on auth endpoints; secrets in `.env`
  (never committed); Stripe webhook signature check; card data never touches our server (Stripe Elements/Checkout).
- **Data integrity**: money stored as `DecimalField` (never float); stock changes inside DB transactions with
  `select_for_update`; idempotent webhook handling.
- **Performance**: paginated APIs; `select_related`/`prefetch_related`; Redis cache for category tree and
  popular listings; DB indexes on slug, status, vendor, category, price.
- **Reliability**: emails, payouts and expiries run in Celery with retries.
- **Testability**: ≥ 80% backend coverage on orders, payments, subscriptions and visibility rules.
- **Usability**: responsive (mobile first), accessible forms, clear error messages.

---

## 5. Architecture

```
React (Vite) SPA ──HTTPS/JSON──► Django REST API ──► PostgreSQL
      │                               │  │
      │ Stripe.js / Checkout           │  └──► Redis ◄── Celery worker + beat
      ▼                               ▼
   Stripe  ──────── webhooks ───────► /api/payments/webhook/
   (Payments, Connect, Billing)
```

### Django apps (`backend/`)

| App | Responsibility |
|---|---|
| `core` | Base models (timestamps), settings helpers, common permissions, pagination |
| `locations` | `Division`, `District`, `Upazila` (Bangladesh areas, seeded from JSON), dropdown and search endpoints |
| `accounts` | Custom `User`, profile, addresses, auth endpoints |
| `vendors` | `Vendor` store, application/approval, Stripe Connect onboarding, commission rate |
| `catalog` | `Category`, `Product`, `ProductVariant`, `ProductImage`, visibility logic, search/filter |
| `subscriptions` | `SubscriptionPlan`, `CustomerSubscription`, membership checks |
| `cart` | `Cart`, `CartItem`, price calculation service |
| `orders` | `Order`, `VendorOrder`, `OrderItem`, status workflow, refunds/returns |
| `payments` | `Payment`, `Payout`, `WebhookEvent`, Stripe service layer, webhook view |
| `reviews` | `Review`, `Wishlist` |
| `notifications` | Email templates + Celery tasks |
| `dashboard` | Vendor/admin report endpoints |
| `ai` | The chatbot: `POST chat/` view, Gemini client, and the 3 tool functions |

```
Chat box (React) ──► POST /api/v1/chat/ ──► Gemini (decides which tool to call)
                                │                    │
                                └── runs the tool ◄──┘   (search_products / get_seller_reviews / get_price_range)
                                     on PostgreSQL, sends the result back → Gemini writes the reply
```

---

## 6. Data model (main tables)

```
User(id, email, password, first_name, last_name, phone, is_staff, stripe_customer_id)
Division(name, bn_name, slug)   District(division→Division, name, bn_name, slug)
Upazila(district→District, name, bn_name, kind[upazila|metro_thana|city_corporation],
        delivery_zone[inside_dhaka|sub_dhaka|outside_dhaka])
Address(user→User, full_name, phone, division→Division, district→District, upazila→Upazila, area, line1,
        postcode, is_default)

Vendor(user→User 1:1, store_name, slug, logo, banner, description, status[pending|approved|rejected|suspended],
       stripe_account_id, payouts_enabled, commission_rate NULL (admin only; NULL = platform rate), rating_avg)
MarketplaceSettings(one row: default_commission_rate, set by the admin, 0 allowed)

Category(name, slug, parent→Category)
Product(vendor→Vendor, category→Category, title, slug, description, price, member_price NULL,
        condition[new|like_new|good|fair], condition_note,
        visibility[public|members_only], status[draft|published|archived], stock, sku, rating_avg, created_at)
ProductVariant(product→Product, name, sku, price_override NULL, member_price_override NULL, stock)
ProductImage(product→Product, image, position)

SubscriptionPlan(name, stripe_price_id, interval[month|year], price, member_discount_percent, is_active)
CustomerSubscription(user→User 1:1, plan→SubscriptionPlan, stripe_subscription_id,
                     status[trialing|active|past_due|canceled|incomplete], current_period_end, cancel_at_period_end)

Cart(user→User NULL, session_key NULL)   CartItem(cart, product, variant NULL, quantity)

Order(customer→User, number, shipping_address(JSON snapshot), subtotal, discount_total, shipping_total,
      grand_total, status, is_member_order, created_at)
VendorOrder(order→Order, vendor→Vendor, status, subtotal, shipping, commission_rate (frozen), commission,
            vendor_earning, tracking_number, completed_at)
OrderItem(vendor_order→VendorOrder, product, variant, title_snapshot, condition_snapshot, unit_price, member_discount,
          quantity, line_total)

Payment(order→Order, stripe_payment_intent_id, amount, status, refunded_amount)
Payout(vendor_order→VendorOrder, vendor, amount, stripe_transfer_id, status[pending|paid|reversed])
WebhookEvent(stripe_event_id UNIQUE, type, processed_at)

Review(product, customer, order_item, rating, text, is_hidden)   Wishlist(user, product)
SellerReview(vendor_order→VendorOrder 1:1, vendor, customer, rating, text, is_hidden)
# The chatbot needs no extra tables in v1.
```

### Core rule: who sees a product

All product queries go through one place: `Product.objects.visible_to(user)`.

```python
def visible_to(self, user):
    qs = self.filter(status="published", vendor__status="approved")
    if not is_active_member(user):
        qs = qs.filter(visibility="public")
    return qs
```
`is_active_member(user)` = subscription status in (`active`, `trialing`) **and** `current_period_end > now`.
The same check runs again when adding to the cart and when creating the payment.

### Price rule
```
if buyer is member:
    unit_price = variant/product member_price  OR  price × (1 − plan.member_discount_percent)
else:
    unit_price = price
```

---

## 7. Main API endpoints (`/api/v1/`)

| Area | Endpoints |
|---|---|
| Auth | `POST auth/register`, `auth/login`, `auth/refresh`, `auth/logout`, `auth/password-reset`, `GET/PATCH auth/me` |
| Addresses | `GET/POST/PATCH/DELETE addresses/` |
| Catalog | `GET products/` (filter/search/sort), `GET products/{slug}`, `GET categories/`, `GET stores/{slug}` |
| Vendor | `POST vendor/apply`, `GET/PATCH vendor/store`, `POST vendor/stripe/onboard`, `CRUD vendor/products/`, `POST vendor/products/import`, `GET vendor/orders/`, `PATCH vendor/orders/{id}`, `GET vendor/earnings`, `GET vendor/stats` |
| Subscriptions | `GET plans/`, `POST subscriptions/checkout`, `GET subscriptions/me`, `POST subscriptions/portal` |
| Cart | `GET cart/`, `POST cart/items`, `PATCH/DELETE cart/items/{id}` |
| Checkout | `POST checkout/` → creates Order + Stripe PaymentIntent/Checkout Session |
| Orders | `GET orders/`, `GET orders/{number}`, `POST orders/{number}/cancel`, `POST orders/{number}/return` |
| Reviews | `GET/POST products/{slug}/reviews`, `GET/POST/DELETE wishlist/` |
| Payments | `POST payments/webhook/` (Stripe) |
| Seller reviews | `GET stores/{slug}/reviews`, `POST orders/{number}/seller-review` |
| AI chatbot | `POST chat/` — body `{message, history[]}` → `{reply, products[]}` |
| Admin | `GET admin/vendors?status=pending`, `POST admin/vendors/{id}/approve|reject|suspend`, `GET admin/reports` (plus Django admin) |

---

## 8. Key flows

**Checkout (multi-vendor)**
1. The customer clicks Checkout. The server rebuilds prices from the DB, and checks stock and membership.
2. Inside a DB transaction: create `Order` + one `VendorOrder` per vendor + `OrderItem`s (status `pending_payment`).
3. Create a Stripe PaymentIntent for `grand_total` with metadata `order_id`, and return the `client_secret`.
4. The frontend confirms payment with Stripe Elements.
5. Webhook `payment_intent.succeeded` → mark paid, decrement stock (`select_for_update`), email the customer and vendors.
6. When a VendorOrder becomes `completed`, a Celery job creates a Stripe **Transfer** of `vendor_earning` to the
   vendor's connected account (`transfer_group = order.number`) and records a `Payout`.

**Subscription**
1. `POST subscriptions/checkout` → Stripe Checkout Session (mode=subscription) → redirect.
2. Webhooks `checkout.session.completed`, `customer.subscription.created/updated/deleted`,
   `invoice.paid`, `invoice.payment_failed` → keep `CustomerSubscription` in sync.
3. A daily Celery beat task double-checks expired subscriptions as a safety net.

**Chatbot**
1. The user types *"gift for my sister under 2000"* → the frontend sends it to `POST chat/`.
2. Django sends the message and the 3 tools to Gemini → Gemini asks for `search_products(keywords="gift", max_price=2000)`.
3. Django runs the search (members-only rules still apply) and sends the 5 products back to Gemini.
4. Gemini writes a short reply → Django returns `{reply, products[]}` → the chat box shows the text and product cards.

**Vendor onboarding**
1. The user opens a store → `Vendor(status=approved)` (or `pending` if the admin turned on manual approval).
2. The vendor clicks "Connect payouts" → Stripe Account Link → `account.updated` webhook sets `payouts_enabled`.
3. Products can be published only when `approved`. Payouts happen only when `payouts_enabled`.

---

## 9. Frontend pages (`frontend/`)

- **Public**: Home (featured / new / categories), Product list + filters, Product detail, Store page, Search,
  Membership plans page (shows a teaser such as "X members-only products").
- **Auth**: Login, Register, Verify email, Forgot/Reset password.
- **Customer**: Cart, Checkout, Order success, My orders, Order detail, My subscription, Addresses, Wishlist.
- **Vendor**: Apply, Dashboard, Products (list/create/edit/import), Orders (list/detail/update status),
  Earnings & payouts, Store settings, Stripe connect.
- **Admin**: Django admin, plus an optional small React admin for vendor approval and reports.
- UI shows a "Member price" badge and the crossed-out normal price for members, and a "Join to save X" hint for non-members.

### 9.1 Calling the API with `fetch`

All API calls use the browser's built-in `fetch`, with no extra library. One wrapper does what every call needs:
- it adds the base URL from `.env` (`VITE_API_URL=http://localhost:8000/api/v1`);
- it sends and reads JSON, but lets `FormData` (image uploads) through without a `Content-Type` header;
- it adds the JWT access token (`Authorization: Bearer …`);
- on a `401` response, it refreshes the token once and tries again;
- it throws an error with the server's message, so pages can show it.

```js
// src/api/client.js
const BASE = import.meta.env.VITE_API_URL;

export async function api(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  const isForm = body instanceof FormData;
  if (body && !isForm) headers["Content-Type"] = "application/json";
  const token = localStorage.getItem("access");
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res = await fetch(BASE + path, {
    method, headers, body: isForm ? body : body && JSON.stringify(body),
  });

  if (res.status === 401 && auth && (await refreshToken())) {
    return api(path, { method, body, auth });          // retry once with the new token
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.detail || "Something went wrong");
  return data;
}

async function refreshToken() {
  const refresh = localStorage.getItem("refresh");
  if (!refresh) return false;
  const res = await fetch(BASE + "/auth/refresh/", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) { localStorage.removeItem("access"); localStorage.removeItem("refresh"); return false; }
  const { access } = await res.json();
  localStorage.setItem("access", access);
  return true;
}
```

There is one small file per area in `src/api/` (`products.js`, `cart.js`, `orders.js`, `vendor.js`, `chat.js` …), for example:

```js
// src/api/products.js
import { api } from "./client";
export const getProducts = (params) => api("/products/?" + new URLSearchParams(params), { auth: false });
export const getProduct  = (slug)   => api(`/products/${slug}/`, { auth: false });

// src/api/chat.js
export const sendChat = (message, history) => api("/chat/", { method: "POST", body: { message, history } });
```

Pages load data with `useEffect` + `useState` (loading / error / data). A small `useApi(fn, deps)` hook in
`src/hooks/useApi.js` avoids repeating that pattern.

---

## 10. Project structure

```
capstone_project/
├── plan.md
├── readme.md
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── requirements.txt
│   ├── manage.py
│   ├── config/            # settings/{base,dev,prod}.py, urls.py, celery.py
│   ├── apps/
│   │   ├── core/ accounts/ vendors/ catalog/ subscriptions/
│   │   ├── cart/ orders/ payments/ reviews/ ai/
│   │   └── notifications/ dashboard/
│   └── tests/
└── frontend/
    ├── package.json
    └── src/  (api/ ← fetch wrapper + one file per area, components/, pages/, hooks/, routes/)
```

---

## 11. Roadmap / milestones

| Phase | Scope | Est. |
|---|---|---|
| **0. Setup** | Django project + settings split, Postgres, Redis, `.env`, Docker Compose, Vite React app, linting, CI (GitHub Actions running pytest + ruff) | 1 wk |
| **1. Accounts** | Custom User, JWT auth, email verification, profile, addresses, frontend auth pages | 1 wk |
| **2. Vendors & catalog** | Vendor apply/approve, store page, categories, products/variants/images, search & filters, vendor product CRUD, catalog pages | 2 wk |
| **3. Cart & orders (no payment)** | Multi-vendor cart, price service, Order/VendorOrder split, vendor order management, status emails | 1.5 wk |
| **4. Payments** | Stripe PaymentIntent checkout, webhooks, stock handling, refunds | 1.5 wk |
| **5. Subscriptions** | Plans, Stripe Billing checkout, webhook sync, `visible_to` rules, member pricing, customer portal | 1.5 wk |
| **6. Vendor payouts** | Stripe Connect onboarding, commission calc, Celery payout job, earnings page | 1 wk |
| **7. Extras** | Product + seller reviews, wishlist, CSV import, guest checkout, cash on delivery, dashboards & reports | 2 wk |
| **8. AI chatbot** | `ai` app, `POST chat/` with Gemini + 3 tools, rate limit, React chat box with product cards | 1 wk |
| **9. Hardening & deploy** | Tests to ≥80% on critical apps, security review, rate limiting, Sentry, production deploy, seed demo data | 1 wk |

**MVP for a capstone demo** = phases 0–4, plus guest checkout, seller reviews and the chatbot (8). That demo shows
anyone selling, anyone buying, and the chatbot suggesting products, prices and sellers.
Subscriptions (5), payouts (6) and the rest of 7 make it a complete marketplace.

---

## 12. Testing plan

- **Unit**: price calculation (member vs. non-member), commission/earning math, `visible_to` queryset.
- **API**: permissions (vendor A cannot edit vendor B's product; non-member gets 404 on a members-only product).
- **Webhooks**: replay Stripe fixture events; duplicate events are ignored (idempotency).
- **Integration**: full checkout with Stripe test mode + `stripe listen --forward-to localhost:8000/api/v1/payments/webhook/`.
- **Frontend**: component tests with Vitest + React Testing Library; one Playwright happy-path (browse → member checkout).
- **Chatbot**: test the 3 tool functions directly (e.g. a non-member never gets members-only products from
  `search_products`). Mock Gemini in the view tests, and test the "assistant not available" reply when Gemini fails.
  Before a demo, try about 10 real questions by hand.

---

## 13. Environment variables (`.env.example`)

```
DJANGO_SECRET_KEY=
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
DB_NAME=marketplace
DB_USER=marketplace_user
DB_PASSWORD=
DB_HOST=localhost
DB_PORT=5432
JWT_SIGNING_KEY=                     # Simple JWT; separate from DJANGO_SECRET_KEY
JWT_ACCESS_MINUTES=15
JWT_REFRESH_DAYS=7
REDIS_URL=redis://localhost:6379/0
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_CONNECT_WEBHOOK_SECRET=whsec_...
# (no commission setting: the admin sets it in the Django admin, FR-34)
GEMINI_API_KEY=                      # from Google AI Studio; never commit
GEMINI_MODEL=                        # a current Gemini "Flash" model name
CHATBOT_ENABLED=True
VENDOR_AUTO_APPROVE=True
FRONTEND_URL=http://localhost:5173
EMAIL_BACKEND / ANYMAIL settings
AWS_STORAGE_BUCKET_NAME= (prod only)
SENTRY_DSN= (prod only)
```

---

## 14. Open decisions

1. **Who pays for the member discount?** Recommended: the vendor (vendor sets `member_price`, with the platform %
   as a fallback only if the vendor opts in). The alternative is that the platform absorbs it from its commission.
2. **Payment gateway region**: Stripe Connect is not available to vendors in every country (e.g. Bangladesh).
   If vendors are local, use SSLCommerz for customer payments and do **manual/bank payouts** recorded in `Payout`.
3. **Shipping**: flat rate per vendor (v1) vs. weight/zone-based rates (later).
4. **Free trial** for the membership: yes/no and length.
5. **Gemini cost/quota**: the free tier is enough for development. For production, choose a paid tier and set a monthly
   budget alert.
6. **Auto-approve vs. manual approval** of new sellers (default: auto, with new-seller limits).
7. **Currency**: prices and AI price text in one currency (e.g. BDT ৳) for v1.
