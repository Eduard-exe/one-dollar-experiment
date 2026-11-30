// ============================================================
// SITE CONFIGURATION — edit these values, nothing else needed.
// ============================================================
const CONFIG = {
  // Your Ko-fi username: the part after https://ko-fi.com/
  kofiUsername: "onedollarexp",
  // Public contact address shown on the site
  contactEmail: "YOUR_EMAIL@example.com",
  // Name of the person operating the experiment (shown in Transparency and legal pages)
  operatorName: "[Operator name]",
};
// ============================================================

const PLACEHOLDERS = ["YOUR_KOFI_USERNAME", "YOUR_EMAIL@example.com", "[Operator name]"];

// Ko-fi page names are letters, digits and underscores.
function isValidKofiUsername(name) {
  return /^[A-Za-z0-9_]{1,64}$/.test(name) && !PLACEHOLDERS.includes(name);
}

console.assert(isValidKofiUsername("onedollar_2026"), "valid name rejected");
console.assert(!isValidKofiUsername("YOUR_KOFI_USERNAME"), "placeholder accepted");
console.assert(!isValidKofiUsername("bad/name?x=1"), "unsafe name accepted");
console.assert(!isValidKofiUsername(""), "empty name accepted");

function applyConfig() {
  const kofiOk = isValidKofiUsername(CONFIG.kofiUsername);
  const kofiUrl = "https://ko-fi.com/" + CONFIG.kofiUsername;

  document.querySelectorAll("[data-kofi]").forEach((link) => {
    if (kofiOk) {
      link.href = kofiUrl;
      link.removeAttribute("aria-disabled");
      link.classList.remove("is-disabled");
    } else {
      // Never send visitors to a wrong page: keep the button inert until configured.
      link.removeAttribute("href");
      link.setAttribute("aria-disabled", "true");
      link.classList.add("is-disabled");
    }
  });
  document.querySelectorAll("[data-kofi-note]").forEach((el) => {
    el.hidden = kofiOk;
  });
  if (!kofiOk) console.warn("Ko-fi username is not configured. Edit CONFIG in script.js.");

  document.querySelectorAll("[data-contact]").forEach((el) => {
    // Only replace text that shows an address; links labelled "Contact" keep their label.
    if (el.textContent.includes("@")) el.textContent = CONFIG.contactEmail;
    if (el.tagName === "A") el.href = "mailto:" + CONFIG.contactEmail;
  });
  document.querySelectorAll("[data-operator]").forEach((el) => {
    el.textContent = CONFIG.operatorName;
  });
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

function setupShare() {
  const btn = document.querySelector("[data-share]");
  const status = document.querySelector("[data-share-status]");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    const data = {
      title: "The One Dollar Experiment",
      text: "Would you give a stranger one dollar?",
      url: location.origin + location.pathname,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(data.url);
      status.textContent = "Link copied to clipboard.";
    } catch (err) {
      if (err && err.name === "AbortError") return; // user closed the share sheet
      status.textContent = "Copy this link: " + data.url;
    }
  });
}

function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach((el) => io.observe(el));
}

document.documentElement.classList.add("js");
applyConfig();
setupShare();
setupReveal();
