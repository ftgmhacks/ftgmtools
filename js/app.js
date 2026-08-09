/* FTGM Tools — UI logic: rendering, search, filters, click sound */
(function () {
  "use strict";

  var grid = document.getElementById("tools");
  var searchInput = document.getElementById("searchInput");
  var audio = document.getElementById("hackerClick");
  var activeCat = "all";

  function slug(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  }

  /* ---- click sound on EVERY click ---- */
  function playClick() {
    try {
      var a = audio.cloneNode(true);
      a.volume = 0.55;
      a.play().catch(function () {});
    } catch (e) {}
  }
  document.addEventListener("click", playClick, true);
  window.ftgmPlayClick = playClick;

  /* ---- top drop-down toast (non-blocking, auto-dismiss) ---- */
  window.ftgmToast = function (msg, icon, duration) {
    duration = duration || 3500;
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
      setTimeout(function () { toast.remove(); }, 450);
    }, duration);
  };

  /* ---- copy helper (used by notification action buttons) ---- */
  window.ftgmCopyText = function (text, btn) {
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

  /* ---- extract first URL from a notification (link field or inside text) ---- */
  window.ftgmFindLink = function (n) {
    if (n && n.link && /^https?:\/\//i.test(n.link)) return n.link;
    var m = ((n && n.message) || "").match(/https?:\/\/[^\s"'<>]+/i);
    return m ? m[0] : null;
  };

  /* ---- one-time welcome toast on page load (3.5s, never blocks UI) ---- */
  window.addEventListener("load", function () {
    setTimeout(function () {
      window.ftgmToast(
        "<strong>Welcome to FTGM Tools</strong><small>All 40+ tools are free \u2014 no signup needed.</small>",
        "fa-bolt",
        3500
      );
    }, 700);
  });

  function playAndGo(event, url) {
    event.preventDefault();
    playClick();
    setTimeout(function () { window.location.href = url; }, 260);
  }

  function renderTools() {
    var term = (searchInput.value || "").toLowerCase().trim();
    var list = FTGM_TOOLS.filter(function (t) {
      var okCat = activeCat === "all" || t.category === activeCat;
      var okTerm = !term || t.name.toLowerCase().indexOf(term) !== -1;
      return okCat && okTerm;
    });

    grid.innerHTML = "";
    if (!list.length) {
      grid.innerHTML = '<div class="no-results">No tools found.</div>';
      return;
    }

    var frag = document.createDocumentFragment();
    list.forEach(function (tool) {
      var card = document.createElement("div");
      card.className = "tool-card";
      card.setAttribute("role", "link");
      card.setAttribute("tabindex", "0");
      card.innerHTML =
        '<div class="tool-card-border"></div>' +
        '<div class="loader"><span></span></div>' +
        '<img src="' + FTGM_ICON_DIR + (tool.icon || slug(tool.name) + ".png") + '" class="tool-icon" loading="lazy" decoding="async" ' +
        'width="88" height="88" alt="' + tool.name + ' icon" ' +
        "onload=\"this.previousElementSibling.style.display='none'\" " +
        "onerror=\"this.previousElementSibling.style.display='none'; this.onerror=null; this.src='" + FTGM_FALLBACK_ICON + "'\"/>" +
        '<div class="tool-name">' + tool.name + "</div>";
      card.onclick = function (e) { playAndGo(e, tool.url); };
      card.onkeydown = function (e) { if (e.key === "Enter") playAndGo(e, tool.url); };
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  searchInput.addEventListener("input", renderTools);

  document.getElementById("filterBar").addEventListener("click", function (e) {
    var chip = e.target.closest(".filter-chip");
    if (!chip) return;
    activeCat = chip.dataset.cat;
    [].forEach.call(this.querySelectorAll(".filter-chip"), function (c) { c.classList.remove("active"); });
    chip.classList.add("active");
    renderTools();
  });

  renderTools();

  /* ---- footer "Get More Free Tools" link (from tools.config.js) ---- */
  var moreBtn = document.getElementById("more-tools-btn");
  if (moreBtn && typeof FTGM_MORE_TOOLS_LINK === "string") moreBtn.href = FTGM_MORE_TOOLS_LINK;

  /* ---- subtitle letter animation (used by firebase.js too) ---- */
  window.animateSubtitle = function (text) {
    var c = document.getElementById("mainSubtitle");
    c.innerHTML = "";
    text.split("").forEach(function (ch, i) {
      var s = document.createElement("span");
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.className = "letter";
      s.style.animationDelay = i * 0.05 + "s";
      c.appendChild(s);
    });
  };

  /* ---- notifications panel open/close ---- */
  var panel = document.getElementById("notifications-panel");
  var bell = document.getElementById("notification-poda");
  bell.addEventListener("click", function () {
    panel.classList.add("active");
    window.ftgmMarkNotificationsRead && window.ftgmMarkNotificationsRead();
  });
  document.getElementById("close-notifications").addEventListener("click", function () {
    panel.classList.remove("active");
  });
  document.addEventListener("click", function (e) {
    if (panel.classList.contains("active") && !panel.contains(e.target) && !bell.contains(e.target)) {
      panel.classList.remove("active");
    }
  });

  /* ---- popup close buttons ---- */
  document.getElementById("popup-close-btn").addEventListener("click", function () {
    document.getElementById("popup-overlay").style.display = "none";
  });
  document.getElementById("ad-close-btn").addEventListener("click", function () {
    document.getElementById("ad-popup-overlay").style.display = "none";
  });
})();
