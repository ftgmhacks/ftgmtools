/* FTGM Tools — UI logic: rendering, search, click sound, notifications drawer */
(function () {
  "use strict";

  var grid = document.getElementById("tools");
  var searchInput = document.getElementById("searchInput");
  var audio = document.getElementById("hackerClick");

  function slug(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---- click sound on interactive clicks ---- */
  function playClick() {
    try {
      if (!audio) return;
      var a = audio.cloneNode(true);
      a.volume = 0.55;
      a.play().catch(function () {});
    } catch (e) {}
  }
  document.addEventListener("click", playClick, true);
  window.ftgmPlayClick = playClick;

  /* ---- non-blocking toast (user-triggered feedback only) ---- */
  window.ftgmToast = function (msg, icon, duration) {
    duration = duration || 3200;
    var container = document.getElementById("ftgm-toast-container");
    if (!container) return;
    var toast = document.createElement("div");
    toast.className = "ftgm-toast";
    toast.innerHTML =
      '<div class="ftgm-toast-icon"><i class="fas ' + (icon || "fa-bolt") + '"></i></div>' +
      '<div class="ftgm-toast-text">' + msg + "</div>";
    container.appendChild(toast);
    requestAnimationFrame(function () { toast.classList.add("show"); });
    setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () { toast.remove(); }, 300);
    }, duration);
  };

  /* ---- copy helper (used by notification action buttons) ---- */
  window.ftgmCopyText = function (text) {
    function done() { window.ftgmToast("Notification copied to clipboard", "fa-copy"); }
    function legacy() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); }
      catch (e) { window.ftgmToast("Copy failed", "fa-exclamation-circle"); }
      ta.remove();
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(legacy);
    } else legacy();
  };

  /* ---- extract first URL from a notification ---- */
  window.ftgmFindLink = function (n) {
    if (n && n.link && /^https?:\/\//i.test(n.link)) return n.link;
    var m = ((n && n.message) || "").match(/https?:\/\/[^\s"'<>]+/i);
    return m ? m[0] : null;
  };

  function playAndGo(event, url) {
    event.preventDefault();
    playClick();
    setTimeout(function () { window.location.href = url; }, 220);
  }

  function renderTools() {
    var term = (searchInput.value || "").toLowerCase().trim();
    var list = FTGM_TOOLS.filter(function (t) {
      return !term || t.name.toLowerCase().indexOf(term) !== -1;
    });

    grid.innerHTML = "";
    if (!list.length) {
      grid.innerHTML = '<div class="no-results">No tools found.</div>';
      return;
    }

    var frag = document.createDocumentFragment();
    list.forEach(function (tool, idx) {
      var card = document.createElement("div");
      card.className = "tool-card";
      card.setAttribute("role", "link");
      card.setAttribute("tabindex", "0");
      card.style.setProperty("--stagger", Math.min(idx * 18, 260) + "ms");

      var safeName = escapeHtml(tool.name);
      var iconSrc = FTGM_ICON_DIR + (tool.icon || slug(tool.name) + ".png");

      card.innerHTML =
        '<div class="tool-card-border"></div>' +
        '<div class="loader"></div>' +
        '<img src="' + iconSrc + '" class="tool-icon" loading="lazy" decoding="async" referrerpolicy="no-referrer" ' +
        'width="120" height="120" alt="' + safeName + ' icon" ' +
        "onload=\"if(this.previousElementSibling)this.previousElementSibling.style.display='none'\" " +
        "onerror=\"if(this.previousElementSibling)this.previousElementSibling.style.display='none'; this.onerror=null; this.src='" + FTGM_FALLBACK_ICON + "'\"/>" +
        '<div class="tool-name">' + safeName + "</div>";

      card.onclick = function (e) { playAndGo(e, tool.url); };
      card.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") playAndGo(e, tool.url); };
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  searchInput.addEventListener("input", renderTools);
  renderTools();

  /* ---- total tools button (dynamic count + scroll to grid) ---- */
  var totalToolsCountEl = document.getElementById("totalToolsCount");
  if (totalToolsCountEl && typeof FTGM_TOOLS !== "undefined") {
    totalToolsCountEl.textContent = String(FTGM_TOOLS.length);
  }
  var totalToolsBtn = document.getElementById("totalToolsBtn");
  if (totalToolsBtn && grid) {
    totalToolsBtn.addEventListener("click", function () {
      grid.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---- footer "Get More Free Tools" link (from tools.config.js) ---- */
  var moreBtn = document.getElementById("more-tools-btn");
  if (moreBtn && typeof FTGM_MORE_TOOLS_LINK === "string") moreBtn.href = FTGM_MORE_TOOLS_LINK;

  /* ---- subtitle letter animation (used by firebase.js too) ---- */
  window.animateSubtitle = function (text) {
    var c = document.getElementById("mainSubtitle");
    if (!c) return;
    c.innerHTML = "";
    text.split("").forEach(function (ch, i) {
      var s = document.createElement("span");
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.className = "letter";
      s.style.animationDelay = Math.min(i * 0.03, 0.75) + "s";
      c.appendChild(s);
    });
  };

  /* ---- notifications drawer open/close ---- */
  var panel = document.getElementById("notifications-panel");
  var backdrop = document.getElementById("drawer-backdrop");
  var bell = document.getElementById("notification-poda");
  var closeBtn = document.getElementById("close-notifications");

  function openDrawer() {
    if (!panel) return;
    panel.classList.add("active");
    panel.setAttribute("aria-hidden", "false");
    if (backdrop) backdrop.classList.add("active");
    if (bell) bell.setAttribute("aria-expanded", "true");
    window.ftgmMarkNotificationsRead && window.ftgmMarkNotificationsRead();
  }

  function closeDrawer() {
    if (!panel) return;
    panel.classList.remove("active");
    panel.setAttribute("aria-hidden", "true");
    if (backdrop) backdrop.classList.remove("active");
    if (bell) bell.setAttribute("aria-expanded", "false");
  }

  if (bell) {
    bell.addEventListener("click", function () {
      if (panel && panel.classList.contains("active")) closeDrawer();
      else openDrawer();
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel && panel.classList.contains("active")) {
      closeDrawer();
    }
  });
})();
