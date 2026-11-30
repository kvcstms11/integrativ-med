/* ==========================================================================
   Praxis für integrative Medizin – shared script (no framework, no build step)
   Visible texts live in the HTML only; this file contains behaviour only.
   ========================================================================== */
const IS_TEST = true; // TEST phase: GA4 is never loaded while true. Set to false at go-live (see README).
const GA4_ID = ""; // TODO: GA4 ID from practice Google account (format G-XXXXXXXXXX). Empty = GA4 never loads.

(function () {
  "use strict";

  /* ---------- Active navigation state ---------- */
  function norm(p) { return p.replace(/\.html$/, "").replace(/\/index$/, "/").replace(/\/$/, ""); }
  var path = norm(location.pathname);
  document.querySelectorAll("[data-nav] a[href]").forEach(function (a) {
    var href = a.getAttribute("href").split("#")[0];
    if (href.charAt(0) === "/" && norm(href) === path) a.setAttribute("aria-current", "page");
  });
  if (document.querySelector(".dd-panel a[aria-current='page']")) {
    var ddBtn = document.querySelector(".dd > .nav-link");
    if (ddBtn) ddBtn.classList.add("is-active");
  }

  /* ---------- Desktop dropdown (click + keyboard) ---------- */
  document.querySelectorAll(".dd").forEach(function (dd) {
    var btn = dd.querySelector("button");
    var panel = dd.querySelector(".dd-panel");
    var links = panel.querySelectorAll("a");
    function setOpen(open) {
      dd.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    btn.addEventListener("click", function () {
      setOpen(btn.getAttribute("aria-expanded") !== "true");
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); links[0].focus(); }
    });
    panel.addEventListener("keydown", function (e) {
      var i = Array.prototype.indexOf.call(links, document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); links[Math.min(i + 1, links.length - 1)].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); if (i <= 0) btn.focus(); else links[i - 1].focus(); }
    });
    dd.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && dd.classList.contains("is-open")) { setOpen(false); btn.focus(); }
    });
    dd.addEventListener("focusout", function (e) {
      if (!dd.contains(e.relatedTarget)) setOpen(false);
    });
    document.addEventListener("click", function (e) {
      if (!dd.contains(e.target)) setOpen(false);
    });
  });

  /* ---------- Mobile full-screen menu ---------- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mmenu");
  var mclose = document.getElementById("mclose");
  function menuOpen(open) {
    if (!menu) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) menu.removeAttribute("inert"); else menu.setAttribute("inert", "");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("menu-open", open);
    if (open) mclose.focus(); else burger.focus();
  }
  if (burger && menu && mclose) {
    burger.addEventListener("click", function () { menuOpen(true); });
    mclose.addEventListener("click", function () { menuOpen(false); });
    menu.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { menuOpen(false); return; }
      if (e.key !== "Tab") return;
      var f = menu.querySelectorAll("a[href],button:not([disabled])");
      var vis = Array.prototype.filter.call(f, function (el) { return el.offsetParent !== null; });
      if (!vis.length) return;
      var first = vis[0], last = vis[vis.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    menu.querySelectorAll("a[href]").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("is-open");
        document.body.classList.remove("menu-open");
      });
    });
  }
  document.querySelectorAll(".macc-btn").forEach(function (b) {
    var list = document.getElementById(b.getAttribute("aria-controls"));
    if (list && list.querySelector("a[aria-current='page']")) {
      b.setAttribute("aria-expanded", "true"); list.hidden = false;
    }
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", open ? "true" : "false");
      if (list) list.hidden = !open;
    });
  });

  /* ---------- Consent (Consent Mode v2 defaults are set inline in <head>: all denied) ---------- */
  var CC_COOKIE = "im_consent";
  var cc = document.getElementById("cc");
  var ccSettings = document.getElementById("cc-settings");
  var ccAnalytics = document.getElementById("cc-analytics");
  var ccSettingsBtn = document.querySelector("[data-cc='settings']");
  var gaLoaded = false;

  function readConsent() {
    var m = document.cookie.match(/(?:^|;\s*)im_consent=([^;]*)/);
    if (!m) return null;
    return { analytics: m[1] === "analytics" };
  }
  function writeConsent(analytics) {
    var secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = CC_COOKIE + "=" + (analytics ? "analytics" : "necessary") +
      "; Max-Age=31536000; Path=/; SameSite=Lax" + secure;
  }
  function deleteGaCookies() {
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (/^_ga/.test(name)) {
        var host = location.hostname.split(".");
        for (var i = 0; i < host.length - 1; i++) {
          var dom = host.slice(i).join(".");
          document.cookie = name + "=; Max-Age=0; Path=/; Domain=." + dom;
        }
        document.cookie = name + "=; Max-Age=0; Path=/";
      }
    });
  }
  function loadGA() {
    if (gaLoaded || IS_TEST || !GA4_ID) return; // never load without ID or during the test phase
    gaLoaded = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_ID);
    document.head.appendChild(s);
    window.gtag("js", new Date());
    window.gtag("config", GA4_ID);
  }
  function applyConsent(analytics) {
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: analytics ? "granted" : "denied",
        ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"
      });
    }
    if (analytics) loadGA(); else deleteGaCookies();
  }
  function showBanner(withSettings) {
    if (!cc) return;
    var cur = readConsent();
    if (ccAnalytics) ccAnalytics.checked = !!(cur && cur.analytics);
    if (ccSettings) ccSettings.hidden = !withSettings;
    if (ccSettingsBtn) ccSettingsBtn.setAttribute("aria-expanded", withSettings ? "true" : "false");
    cc.hidden = false;
    var h = cc.querySelector("h2");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
  }
  function decide(analytics) {
    writeConsent(analytics);
    applyConsent(analytics);
    if (cc) cc.hidden = true;
  }
  if (cc) {
    cc.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cc]");
      if (!b) return;
      var act = b.getAttribute("data-cc");
      if (act === "all") decide(true);
      if (act === "necessary") decide(false);
      if (act === "save") decide(!!(ccAnalytics && ccAnalytics.checked));
      if (act === "settings") {
        var open = ccSettings.hidden;
        ccSettings.hidden = !open;
        b.setAttribute("aria-expanded", open ? "true" : "false");
      }
    });
  }
  document.querySelectorAll("[data-cc-open]").forEach(function (b) {
    b.addEventListener("click", function () { showBanner(true); });
  });
  var initial = readConsent();
  if (initial) applyConsent(initial.analytics); else showBanner(false);

  /* ---------- Google Maps: click-to-load (no request to Google before the click) ---------- */
  document.querySelectorAll("[data-map-load]").forEach(function (b) {
    b.addEventListener("click", function () {
      var box = b.closest("[data-map-src]");
      if (!box) return;
      var f = document.createElement("iframe");
      f.src = box.getAttribute("data-map-src");
      f.title = box.getAttribute("data-map-title") || "";
      f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade";
      f.allowFullscreen = true;
      box.innerHTML = "";
      box.appendChild(f);
    });
  });
})();
