# Funnel Spec (Developer Notes)

## Routes in this demo

- `/index.html`  
  CTA: Start as Private Seller / Dealer

- `/create-ad.html`  
  Saves a draft listing to localStorage.

- `/packages.html`  
  Select package. Click “Continue to Checkout”.

- `/auth.html?redirect=checkout.html`  
  Simulates auth, then returns to checkout.

- `/checkout.html`  
  Shows order summary. “Pay now” opens your existing checkout demo page.

- `/success.html`  
  Shown after “Simulate payment success”.

---

## Conversion improvements you can test in production

### 1) Don’t force auth immediately
Let users start the ad draft first. Ask for email right before checkout/publish.

### 2) Reduce decision friction
- Preselect “Featured” (most popular)
- Keep 3 plans max
- Keep copy short (benefit-led bullets)

### 3) Add progress + reassurance
- Show a 3-step progress bar (already in this demo)
- “Takes ~3 minutes”
- “You won’t be charged until you publish”

### 4) Capture leads early
On the form step, consider:
- “Save and continue later” → ask email after draft save (low friction)

### 5) Make checkout atomic
Your real backend should:
- Create listing draft
- Create checkout session with SKU + listing ID
- On webhook success: mark listing paid + publish

---

## Suggested data model (simple)

Listing:
- id
- ownerUserId
- headline
- model / year / mileage / price / location / description
- photos
- status: draft | pending_payment | active | expired
- package: basic | featured | premium
- payment:
  - provider
  - sessionId
  - status

