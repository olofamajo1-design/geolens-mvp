// GeoLens news, plans and sign-up mock-ups: a few lines, no libraries.
// Everything here only makes the static screens feel real. The real build checks the plan,
// the code and the payment on the server.
(() => {
  const root = document.documentElement;
  const body = document.body;

  // ---- Theme (light / dark), remembered on this device
  const themeButton = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("geolens-theme");
  if (savedTheme) root.dataset.theme = savedTheme;
  if (themeButton) {
    const label = () => { themeButton.textContent = root.dataset.theme === "dark" ? "Switch to light theme" : "Switch to dark theme"; };
    label();
    themeButton.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("geolens-theme", root.dataset.theme);
      label();
    });
  }

  // ---- "View as Free / Plus / Pro" (design preview only)
  const setTier = (tier) => {
    body.dataset.tier = tier;
    sessionStorage.setItem("geolens-tier", tier);
    document.querySelectorAll("[data-tier-btn]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tierBtn === tier)));
  };
  setTier(sessionStorage.getItem("geolens-tier") || "free");
  document.querySelectorAll("[data-tier-btn]").forEach((b) => b.addEventListener("click", () => setTier(b.dataset.tierBtn)));

  const mask = (email) => {
    const [name, domain] = email.split("@");
    return name ? `${name[0]}•••@${domain}` : email;
  };

  // ---- Register / sign-in: email only
  const emailForm = document.getElementById("email-form");
  if (emailForm) {
    emailForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = emailForm.querySelector("input[type=email]");
      const field = input.closest(".field");
      const message = field.querySelector(".field__error");
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      field.classList.toggle("field--error", !ok);
      message.hidden = ok;
      input.setAttribute("aria-invalid", String(!ok));
      if (!ok) { input.focus(); return; }
      sessionStorage.setItem("geolens-email", input.value.trim());
      location.href = "verify.html";
    });
  }

  // ---- Code entry: digits only, a wrong-code example (000000), resend countdown
  const codeForm = document.getElementById("code-form");
  if (codeForm) {
    const target = document.getElementById("email-masked");
    if (target) target.textContent = mask(sessionStorage.getItem("geolens-email") || "you@example.com");

    const input = codeForm.querySelector("input");
    const field = input.closest(".field");
    const error = document.getElementById("code-error");
    input.addEventListener("input", () => { input.value = input.value.replace(/\D/g, "").slice(0, 6); });
    codeForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const wrong = input.value.length !== 6 || input.value === "000000";
      field.classList.toggle("field--error", wrong);
      error.hidden = !wrong;
      input.setAttribute("aria-invalid", String(wrong));
      if (wrong) { input.focus(); return; }
      location.href = "pricing.html?welcome=1";
    });

    const resend = document.getElementById("resend");
    const note = document.getElementById("resend-note");
    let left = 30;
    const tick = () => {
      if (left > 0) { resend.disabled = true; note.textContent = `You can ask for a new code in ${left}s.`; left -= 1; setTimeout(tick, 1000); }
      else { resend.disabled = false; note.textContent = ""; }
    };
    tick();
    resend.addEventListener("click", () => { left = 30; tick(); note.setAttribute("role", "status"); });
  }

  // ---- Pricing: welcome message after a verified code
  const welcome = document.getElementById("welcome");
  if (welcome && new URLSearchParams(location.search).has("welcome")) welcome.hidden = false;
})();
