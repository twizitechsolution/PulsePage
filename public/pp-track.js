(function () {
  var cfg = window.PULSEPAGE_RUNTIME || {};
  if (!cfg.pageId) return;

  function getCookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }

  var vid = "";
  try {
    vid = localStorage.getItem("pp_vid") || "";
    if (!vid) {
      vid = "v_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("pp_vid", vid);
    }
  } catch (e) {
    vid = "v_" + Math.random().toString(36).slice(2);
  }

  var qs = new URLSearchParams(location.search);
  var utmSource = qs.get("utm_source") || "";
  var utmMedium = qs.get("utm_medium") || "";
  var utmCampaign = qs.get("utm_campaign") || "";
  var fbp = getCookie("_fbp");
  var fbc = getCookie("_fbc") || (qs.get("fbclid") ? "fb.1." + Date.now() + "." + qs.get("fbclid") : "");

  // 1. Record PageView
  fetch("/api/public/visit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      pageId: cfg.pageId,
      visitorId: vid,
      utmSource: utmSource,
      utmMedium: utmMedium,
      utmCampaign: utmCampaign,
      fbp: fbp,
      fbc: fbc,
    }),
  }).catch(function () {});

  // 2. Load Meta Pixel for PageView only (never fires conversion on click when Smart Tracking is active)
  if (cfg.pixelId) {
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", cfg.pixelId);
    window.fbq("track", "PageView");
  }

  function showJoinNotice(msg) {
    var existing = document.getElementById("pp-join-notice");
    if (existing) existing.remove();
    var box = document.createElement("div");
    box.id = "pp-join-notice";
    box.textContent = msg;
    box.style.cssText =
      "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:99999;background:#18181B;color:#fff;padding:10px 16px;border-radius:10px;font-size:13px;font-family:system-ui,sans-serif;box-shadow:0 10px 25px rgba(0,0,0,0.25);";
    document.body.appendChild(box);
    setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 3500);
  }

  // 3. Intercept Telegram Join Button clicks -> mint unique invite link or fallback to Target URL
  async function handleJoin(btn) {
    var fallbackHref = btn ? btn.getAttribute("href") : "";
    var targetBlank = btn ? btn.getAttribute("target") === "_blank" : false;
    try {
      var res = await fetch("/api/public/join-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageId: cfg.pageId,
          visitorId: vid,
          utmSource: utmSource,
          utmMedium: utmMedium,
          utmCampaign: utmCampaign,
          fbp: fbp,
          fbc: fbc,
        }),
      });
      var data = await res.json();
      if (data && data.inviteLink) {
        if (targetBlank) window.open(data.inviteLink, "_blank", "noopener,noreferrer");
        else location.href = data.inviteLink;
      } else if (fallbackHref && fallbackHref !== "#join" && fallbackHref !== "#") {
        if (targetBlank) window.open(fallbackHref, "_blank", "noopener,noreferrer");
        else location.href = fallbackHref;
      } else {
        showJoinNotice((data && data.message) || "Telegram channel is not connected to this page yet.");
      }
    } catch (e) {
      if (fallbackHref && fallbackHref !== "#join" && fallbackHref !== "#") {
        location.href = fallbackHref;
      } else {
        showJoinNotice("Unable to open Telegram invite link right now.");
      }
    }
  }

  document.addEventListener("click", function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-pb-join], a[href*="/t/"]') : null;
    if (!btn) return;
    ev.preventDefault();
    handleJoin(btn);
  });

  if (cfg.instantRedirect && cfg.trackingMode === "TELEGRAM") {
    handleJoin(null);
  }

  // 4. Evergreen countdown widgets
  document.querySelectorAll('[data-pb-kind="countdown"]').forEach(function (el) {
    var mins = Number(el.getAttribute("data-pb-minutes") || "15");
    var remaining = mins * 60;
    var mEl = el.querySelector("[data-cd-m]");
    var sEl = el.querySelector("[data-cd-s]");
    setInterval(function () {
      if (remaining > 0) remaining--;
      if (mEl) mEl.textContent = String(Math.floor(remaining / 60)).padStart(2, "0");
      if (sEl) sEl.textContent = String(remaining % 60).padStart(2, "0");
    }, 1000);
  });
})();
