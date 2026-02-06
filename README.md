# OnlyUsedTesla – Conversion Flow Demo (Static Prototype)

This repo is a **grayscale, no-backend** prototype that demonstrates a conversion journey:

**Homepage → Create Ad → Choose Package → Sign in → Checkout → Success**

It’s meant for **demoing the funnel to devs** and giving them clean starting-point files to wire into your real stack.

---

## Quick start (local)

From the repo root:

```bash
python -m http.server 8080
```

Then open:

- `http://localhost:8080/index.html`

> Works as a static site (GitHub Pages / Netlify / Vercel static output).

---

## What’s included

- `index.html` – simple landing with CTAs
- `create-ad.html` – ad creation form (stores draft in `localStorage`)
- `auth.html` – passwordless + password sign in (simulated)
- `packages.html` – package selection (Basic / Featured / Premium)
- `checkout.html` – summary + “Pay now” button (opens your demo checkout URL)
- `success.html` – confirmation + summary

Shared assets:

- `assets/style.css`
- `assets/app.js` (state + routing logic + tracking stub)

---

## Checkout demo URL

This prototype uses:

`https://adamqureshi.com/onlyusedtesla-checkout-demo/`

In `assets/app.js` you can change:

```js
const CHECKOUT_DEMO_URL = "https://adamqureshi.com/onlyusedtesla-checkout-demo/";
```

---

## Funnel logic (important)

This demo intentionally reduces friction:

1. **User starts as a guest** and completes the *ad draft* first
2. **Package selection** next (commitment step)
3. Only when they click **Continue to Checkout** do we ask them to **sign in**
4. Then they arrive at checkout with their draft + package already saved

That pattern often converts better than “force auth immediately”.

---

## Tracking stub (replace with your analytics)

Every step calls:

```js
track("event_name", { ...props })
```

Right now it logs to console. Replace `track()` with GA4 / Segment / PostHog / etc.

Suggested events:
- `flow_started`
- `ad_draft_saved`
- `ad_details_completed`
- `package_selected`
- `checkout_intent`
- `auth_magic_link_sent`
- `auth_completed`
- `checkout_open_demo`
- `payment_simulated_success`

---

## How to hand this to your devs

Tell them:

- Replace `localStorage` draft storage with real DB (create/update listing draft)
- Replace `auth.html` with Auth0 flow + return URL
- Replace checkout with Stripe Checkout / Payment Intent (server created)
- Add webhook to mark listing paid + publish

---

## Notes

- This is intentionally **unstyled** beyond basic grayscale UI.
- No real payment processing is included.
- No real email is sent for “magic link” (it auto-signs in after a toast).

