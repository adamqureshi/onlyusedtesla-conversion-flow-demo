/* OnlyUsedTesla • Conversion Flow Demo
   - No framework
   - No backend
   - State stored in localStorage
   - Replace track() with your analytics stack
*/

(() => {
  const STORAGE_KEY = "out_conversion_demo_v1";
  const CHECKOUT_DEMO_URL = "https://adamqureshi.com/onlyusedtesla-checkout-demo/";

  const PACKAGE_CATALOG = {
    basic:    { id: "basic",    name: "Basic",    price: 0 },
    featured: { id: "featured", name: "Featured", price: 49 },
    premium:  { id: "premium",  name: "Premium",  price: 99 },
  };

  const DEFAULT_STATE = {
    user: null, // { email, accountType }
    listing: {
      accountType: "private",   // private | dealer
      listingType: "for-sale",  // for-sale | lease-takeover
      model: "",
      year: "",
      mileage: "",
      price: "",
      location: "",
      headline: "",
      description: "",
      photos: [] // array of file names (demo only)
    },
    pkg: null, // package id
    payment: {
      status: "unpaid", // unpaid | pending | paid
      paidAt: null
    }
  };

  function clone(obj) {
    if (typeof structuredClone === "function") return structuredClone(obj);
    return JSON.parse(JSON.stringify(obj));
  }

  // -----------------------------
  // Utilities
  // -----------------------------
  const $ = (sel, root = document) => root.querySelector(sel);

  function safeJsonParse(raw, fallback) {
    try { return JSON.parse(raw); } catch { return fallback; }
  }

  function deepMerge(target, patch) {
    if (typeof patch !== "object" || patch === null) return target;
    const out = Array.isArray(target) ? [...target] : { ...target };
    for (const [k, v] of Object.entries(patch)) {
      if (v && typeof v === "object" && !Array.isArray(v) && typeof out[k] === "object" && out[k] !== null && !Array.isArray(out[k])) {
        out[k] = deepMerge(out[k], v);
      } else {
        out[k] = v;
      }
    }
    return out;
  }

  function getState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = safeJsonParse(raw, {});
    return deepMerge(clone(DEFAULT_STATE), parsed);
  }

  function setState(patch) {
    const next = deepMerge(getState(), patch);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  }

  function resetState() {
    localStorage.removeItem(STORAGE_KEY);
  }

  function getParams() {
    const params = new URLSearchParams(window.location.search);
    const out = {};
    params.forEach((v, k) => out[k] = v);
    return out;
  }

  function formatMoney(n) {
    const num = Number(n);
    if (!Number.isFinite(num)) return "—";
    return "$" + num.toFixed(0);
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  // -----------------------------
  // Tracking (placeholder)
  // -----------------------------
  function track(event, props = {}) {
    // Replace this with GA4/Segment/PostHog/etc.
    // Example:
    // window.dataLayer?.push({ event, ...props });
    console.log("[track]", event, props);
  }

  // -----------------------------
  // UI helpers
  // -----------------------------
  let toastTimer = null;

  function showToast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove("show"), 2400);
  }

  function renderUserChip() {
    const chip = $("#userChip");
    if (!chip) return;

    const state = getState();
    const current = window.location.pathname.split("/").pop() || "index.html";
    const redirect = encodeURIComponent(current + window.location.search);

    if (state.user && state.user.email) {
      chip.innerHTML = `Signed in: <span class="mono">${escapeHtml(state.user.email)}</span> · <a href="#" id="signOutLink">Sign out</a>`;
      const link = $("#signOutLink", chip);
      link?.addEventListener("click", (e) => {
        e.preventDefault();
        setState({ user: null });
        track("auth_signed_out");
        showToast("Signed out (demo)");
        renderUserChip();
      });
    } else {
      chip.innerHTML = `Guest · <a href="auth.html?redirect=${redirect}">Sign in</a>`;
    }
  }

  function bindReset() {
    const reset = $("#resetDemo");
    if (!reset) return;
    reset.addEventListener("click", (e) => {
      e.preventDefault();
      resetState();
      track("demo_reset");
      showToast("Demo reset");
      window.location.href = "index.html";
    });
  }

  function requireAuth(nextUrl) {
    const state = getState();
    if (state.user && state.user.email) {
      window.location.href = nextUrl;
      return;
    }
    const redirect = encodeURIComponent(nextUrl);
    window.location.href = `auth.html?redirect=${redirect}`;
  }

  function renderListingSummary(targetId) {
    const box = document.getElementById(targetId);
    if (!box) return;

    const state = getState();
    const l = state.listing || DEFAULT_STATE.listing;

    if (!l.model || !l.year || !l.headline) {
      box.innerHTML = `<div class="muted">No draft found yet. Start on <a href="create-ad.html">Create Ad</a>.</div>`;
      return;
    }

    const lines = [
      ["Headline", l.headline],
      ["Model", l.model],
      ["Year", l.year],
      ["Listing type", l.listingType === "lease-takeover" ? "Lease takeover" : "For sale"],
      ["Location", l.location || "—"],
      ["Mileage", l.mileage ? `${l.mileage} mi` : "—"],
      ["Price", l.price ? formatMoney(l.price) : "—"],
      ["Photos", l.photos?.length ? `${l.photos.length} file(s)` : "0"],
    ];

    box.innerHTML = `
      <div class="summary">
        ${lines.map(([k, v]) => `
          <div class="line">
            <div class="key">${escapeHtml(k)}</div>
            <div class="value">${escapeHtml(String(v))}</div>
          </div>
        `).join("")}
      </div>
    `;
  }

  // -----------------------------
  // Page initializers
  // -----------------------------
  function initLanding() {
    const ctaPrivate = $("#ctaPrivate");
    const ctaDealer = $("#ctaDealer");

    ctaPrivate?.addEventListener("click", () => {
      track("flow_started", { accountType: "private", source: "home" });
      setState({ listing: { accountType: "private" } });
    });

    ctaDealer?.addEventListener("click", () => {
      track("flow_started", { accountType: "dealer", source: "home" });
      setState({ listing: { accountType: "dealer" } });
    });

    track("page_view", { page: "landing" });
  }

  function initCreateAd() {
    const params = getParams();
    const state = getState();

    // If the user came from a CTA with accountType, store it.
    if (params.accountType === "private" || params.accountType === "dealer") {
      setState({ listing: { accountType: params.accountType } });
    }

    const form = $("#adForm");
    const previewHeadline = $("#prevHeadline");
    const previewMeta = $("#prevMeta");
    const previewPrice = $("#prevPrice");
    const previewDesc = $("#prevDesc");

    if (!form) return;

    // Prefill from state
    const s = getState();
    const l = s.listing;

    $("#accountType").value = l.accountType || "private";
    $("#listingType").value = l.listingType || "for-sale";
    $("#model").value = l.model || "";
    $("#year").value = l.year || "";
    $("#mileage").value = l.mileage || "";
    $("#price").value = l.price || "";
    $("#location").value = l.location || "";
    $("#headline").value = l.headline || "";
    $("#description").value = l.description || "";

    function updatePreview() {
      const model = $("#model").value || "Model";
      const year = $("#year").value || "Year";
      const location = $("#location").value || "Location";

      previewHeadline.textContent = $("#headline").value || "Your headline…";
      previewMeta.textContent = `${model} • ${year} • ${location}`;
      previewPrice.textContent = $("#price").value ? formatMoney($("#price").value) : "$—";
      previewDesc.textContent = $("#description").value || "Your description preview will appear here.";
    }

    updatePreview();

    form.addEventListener("input", (e) => {
      updatePreview();
    });

    $("#saveDraft")?.addEventListener("click", () => {
      saveListingFromForm(form);
      track("ad_draft_saved");
      showToast("Draft saved (demo)");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = saveListingFromForm(form);
      if (!ok) {
        showToast("Please complete required fields");
        return;
      }
      track("ad_details_completed");
      showToast("Saved. Next: choose a package");
      window.location.href = "packages.html";
    });

    track("page_view", { page: "create_ad" });
  }

  function saveListingFromForm(form) {
    const model = $("#model").value.trim();
    const year = $("#year").value.trim();
    const headline = $("#headline").value.trim();

    if (!model || !year || !headline) return false;

    const photosInput = $("#photos");
    const photoNames = [];
    if (photosInput && photosInput.files && photosInput.files.length) {
      for (const f of photosInput.files) photoNames.push(f.name);
    } else {
      // Keep existing photos list if nothing selected
      const existing = getState().listing.photos || [];
      existing.forEach(n => photoNames.push(n));
    }

    setState({
      listing: {
        accountType: $("#accountType").value,
        listingType: $("#listingType").value,
        model,
        year,
        mileage: $("#mileage").value.trim(),
        price: $("#price").value.trim(),
        location: $("#location").value.trim(),
        headline,
        description: $("#description").value.trim(),
        photos: photoNames
      }
    });

    return true;
  }

  function initAuth() {
    const params = getParams();
    const redirect = params.redirect ? decodeURIComponent(params.redirect) : "index.html";
    const redirectLabel = $("#redirectLabel");
    if (redirectLabel) redirectLabel.textContent = redirect;

    const email = $("#email");
    const sendMagic = $("#sendMagic");
    const togglePassword = $("#togglePassword");
    const passwordBox = $("#passwordBox");
    const passwordSignIn = $("#passwordSignIn");
    const regPrivate = $("#regPrivate");
    const regDealer = $("#regDealer");

    function setAccountType(type) {
      if (type !== "private" && type !== "dealer") return;
      setState({ listing: { accountType: type } });
      showToast(`Set account type: ${type}`);
    }

    regPrivate?.addEventListener("click", (e) => {
      e.preventDefault();
      setAccountType("private");
      track("auth_register_intent", { accountType: "private" });
    });

    regDealer?.addEventListener("click", (e) => {
      e.preventDefault();
      setAccountType("dealer");
      track("auth_register_intent", { accountType: "dealer" });
    });

    togglePassword?.addEventListener("click", () => {
      if (!passwordBox) return;
      const hidden = passwordBox.hasAttribute("hidden");
      if (hidden) passwordBox.removeAttribute("hidden");
      else passwordBox.setAttribute("hidden", "");
      track("auth_password_toggle", { open: hidden });
    });

    function completeAuth(method) {
      const emailVal = (email?.value || "").trim();
      if (!emailVal) {
        showToast("Enter your email");
        return;
      }
      const state = getState();
      const accountType = state.listing.accountType || "private";

      setState({
        user: { email: emailVal, accountType },
        payment: { status: state.payment.status, paidAt: state.payment.paidAt } // keep payment
      });

      track("auth_completed", { method, accountType });
      showToast("Signed in (demo)");
      window.location.href = redirect;
    }

    sendMagic?.addEventListener("click", () => {
      const emailVal = (email?.value || "").trim();
      if (!emailVal) {
        showToast("Enter your email first");
        return;
      }
      track("auth_magic_link_sent", { email: emailVal.replace(/(.).+(@.+)/, "$1***$2") });
      showToast("Magic link sent (simulated)");
      // For demo: immediately complete auth
      window.setTimeout(() => completeAuth("magic_link"), 400);
    });

    passwordSignIn?.addEventListener("click", () => {
      track("auth_password_signin_clicked");
      completeAuth("password");
    });

    track("page_view", { page: "auth" });
  }

  function initPackages() {
    renderListingSummary("listingSummary");

    // Restore selection if present
    const state = getState();
    if (state.pkg) {
      const radio = document.querySelector(`input[name="pkg"][value="${state.pkg}"]`);
      if (radio) radio.checked = true;
    }

    // Save selection on change
    document.querySelectorAll('input[name="pkg"]').forEach((r) => {
      r.addEventListener("change", () => {
        setState({ pkg: r.value });
        track("package_selected", { pkg: r.value });
      });
    });

    $("#toCheckout")?.addEventListener("click", () => {
      const selected = document.querySelector('input[name="pkg"]:checked')?.value;
      if (!selected) {
        showToast("Select a package to continue");
        return;
      }
      setState({ pkg: selected });
      track("checkout_intent", { pkg: selected });

      // Ask for auth right before checkout (better conversion than forcing auth earlier)
      requireAuth("checkout.html");
    });

    track("page_view", { page: "packages" });
  }

  function initCheckout() {
    // Checkout requires auth
    const state = getState();
    if (!(state.user && state.user.email)) {
      requireAuth("checkout.html");
      return;
    }

    // Checkout requires a selected package
    if (!state.pkg) {
      showToast("Choose a package first");
      window.location.href = "packages.html";
      return;
    }

    const pkg = PACKAGE_CATALOG[state.pkg] || { name: "—", price: "—" };
    $("#pkgName").textContent = pkg.name;
    $("#pkgPrice").textContent = formatMoney(pkg.price);

    $("#billingEmail").value = state.user.email;

    renderListingSummary("listingSummary");

    $("#openCheckoutDemo")?.addEventListener("click", () => {
      track("checkout_open_demo", { pkg: state.pkg, url: CHECKOUT_DEMO_URL });
      setState({ payment: { status: "pending", paidAt: null } });
      window.open(CHECKOUT_DEMO_URL, "_blank", "noopener,noreferrer");
      showToast("Opened checkout demo in new tab");
    });

    $("#simulatePaid")?.addEventListener("click", () => {
      track("payment_simulated_success", { pkg: state.pkg });
      setState({ payment: { status: "paid", paidAt: new Date().toISOString() } });
      window.location.href = "success.html";
    });

    track("page_view", { page: "checkout" });
  }

  function initSuccess() {
    const state = getState();
    const box = $("#successSummary");
    if (!box) return;

    const pkg = PACKAGE_CATALOG[state.pkg] || { name: "—", price: "—" };

    box.innerHTML = `
      <div class="summary">
        <div class="line"><div class="key">Status</div><div class="value">${escapeHtml(state.payment.status)}</div></div>
        <div class="line"><div class="key">Package</div><div class="value">${escapeHtml(pkg.name)}</div></div>
        <div class="line"><div class="key">Total</div><div class="value">${escapeHtml(formatMoney(pkg.price))}</div></div>
        <div class="line"><div class="key">Email</div><div class="value">${escapeHtml(state.user?.email || "—")}</div></div>
        <div class="line"><div class="key">Listing</div><div class="value">${escapeHtml(state.listing?.headline || "—")}</div></div>
        <div class="line"><div class="key">Paid at</div><div class="value">${escapeHtml(state.payment.paidAt ? new Date(state.payment.paidAt).toLocaleString() : "—")}</div></div>
      </div>
    `;

    track("page_view", { page: "success" });
  }

  // -----------------------------
  // Boot
  // -----------------------------
  document.addEventListener("DOMContentLoaded", () => {
    bindReset();
    renderUserChip();

    const page = document.body?.dataset?.page;

    switch (page) {
      case "landing": initLanding(); break;
      case "create-ad": initCreateAd(); break;
      case "auth": initAuth(); break;
      case "packages": initPackages(); break;
      case "checkout": initCheckout(); break;
      case "success": initSuccess(); break;
      default:
        track("page_view", { page: "unknown" });
    }
  });
})();
