(function () {
  "use strict";

  var d = document;
  var grid = d.getElementById("tools");
  var input = d.getElementById("searchInput");
  var clearBtn = d.getElementById("searchClear");
  var searchBox = d.getElementById("poda");
  var bar = d.getElementById("filterBar");
  var ink = d.getElementById("filterInk");
  var empty = d.getElementById("noResults");
  var audio = d.getElementById("hackerClick");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var activeCat = "all";
  var cards = [];
  var applyQueued = 0;
  var io = null;
  var pool = [];
  var poolIndex = 0;

  function slug(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  }

  function initials(name) {
    var s = name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join("");
    return (s || "F").toUpperCase();
  }

  function warmAudio() {
    if (pool.length || !audio) return;
    audio.preload = "auto";
    audio.load();
    pool.push(audio);
    for (var i = 0; i < 3; i++) pool.push(audio.cloneNode(true));
  }

  function playClick() {
    try {
      if (!pool.length) warmAudio();
      var a = pool[poolIndex++ % pool.length];
      a.volume = 0.55;
      a.currentTime = 0;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  d.addEventListener("click", playClick, true);
  window.ftgmPlayClick = playClick;

  window.ftgmToast = function (msg, icon, duration) {
    duration = duration || 3500;
    var container = d.getElementById("ftgm-toast-container");
    if (!container) return;
    var name = String(icon || "fa-bolt").replace(/^fa-/, "");
    var toast = d.createElement("div");
    toast.className = "ftgm-toast";
    toast.style.setProperty("--dur", duration + "ms");
    toast.innerHTML =
      '<div class="ftgm-toast-icon"><svg class="ico" aria-hidden="true"><use href="#i-' + name + '"/></svg></div>' +
      '<div class="ftgm-toast-text">' + msg + "</div>";
    container.appendChild(toast);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { toast.classList.add("show"); });
    });
    setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () { toast.remove(); }, 600);
    }, duration);
  };

  window.ftgmCopyText = function (text) {
    function done() { window.ftgmToast("Notification copied to clipboard", "fa-copy"); }
    function legacy() {
      var ta = d.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      d.body.appendChild(ta);
      ta.select();
      try { d.execCommand("copy"); done(); }
      catch (e) { window.ftgmToast("Copy failed", "fa-exclamation-circle"); }
      ta.remove();
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(legacy);
    } else legacy();
  };

  window.ftgmFindLink = function (n) {
    if (n && n.link && /^https?:\/\//i.test(n.link)) return n.link;
    var m = ((n && n.message) || "").match(/https?:\/\/[^\s"'<>]+/i);
    return m ? m[0] : null;
  };

  window.animateSubtitle = function (text) {
    var c = d.getElementById("mainSubtitle");
    if (c.dataset.text === text) return;
    c.dataset.text = text;
    c.textContent = "";
    var frag = d.createDocumentFragment();
    text.split("").forEach(function (ch, i) {
      var s = d.createElement("span");
      s.textContent = ch === " " ? " " : ch;
      s.className = "letter";
      s.style.animationDelay = 0.4 + i * 0.03 + "s";
      frag.appendChild(s);
    });
    c.appendChild(frag);
  };

  function makeCard(tool, i) {
    var a = d.createElement("a");
    a.className = "tool-card";
    a.href = tool.url;
    a.dataset.cat = tool.category;
    a.dataset.name = tool.name.toLowerCase();
    a.setAttribute("aria-label", tool.name);

    var wrap = d.createElement("span");
    wrap.className = "icon-wrap";
    var loader = d.createElement("span");
    loader.className = "loader";

    var img = new Image();
    var retried = false;
    img.className = "tool-icon";
    img.width = 104;
    img.height = 104;
    img.alt = "";
    img.decoding = "async";
    img.loading = i < 9 ? "eager" : "lazy";
    img.draggable = false;
    img.addEventListener("load", function () { wrap.classList.add("loaded"); });
    img.addEventListener("error", function () {
      if (!retried) {
        retried = true;
        img.src = FTGM_FALLBACK_ICON;
        return;
      }
      img.remove();
      var f = d.createElement("span");
      f.className = "icon-fallback";
      f.textContent = initials(tool.name);
      wrap.appendChild(f);
      wrap.classList.add("loaded");
    });
    img.src = FTGM_ICON_DIR + (tool.icon || slug(tool.name) + ".png");

    wrap.appendChild(loader);
    wrap.appendChild(img);

    var name = d.createElement("span");
    name.className = "tool-name";
    name.textContent = tool.name;

    a.appendChild(wrap);
    a.appendChild(name);
    return a;
  }

  function reveal(list) {
    list.forEach(function (c) { c.classList.remove("in"); });
    if (!io) {
      list.forEach(function (c) { c.classList.add("in"); });
      return;
    }
    io.disconnect();
    list.forEach(function (c) { io.observe(c); });
  }

  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.setProperty("--d", Math.min(n++, 14));
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0.05 });
  }

  function apply() {
    var term = input.value.toLowerCase().trim();
    var shown = [];
    cards.forEach(function (c) {
      var ok = (activeCat === "all" || c.dataset.cat === activeCat) && (!term || c.dataset.name.indexOf(term) !== -1);
      c.hidden = !ok;
      if (ok) shown.push(c);
    });
    empty.hidden = shown.length > 0;
    clearBtn.hidden = !input.value;
    searchBox.classList.toggle("filled", !!input.value);
    reveal(shown);
  }

  function queueApply() {
    if (applyQueued) return;
    applyQueued = requestAnimationFrame(function () {
      applyQueued = 0;
      apply();
    });
  }

  function moveInk() {
    var c = bar.querySelector(".filter-chip.active");
    if (!c) return;
    ink.style.width = c.offsetWidth + "px";
    ink.style.transform = "translateX(" + c.offsetLeft + "px)";
    if (!bar.classList.contains("ready")) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { bar.classList.add("ready"); });
      });
    }
  }

  var frag = d.createDocumentFragment();
  FTGM_TOOLS.forEach(function (tool, i) {
    var c = makeCard(tool, i);
    cards.push(c);
    frag.appendChild(c);
  });
  grid.insertBefore(frag, empty);

  grid.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".tool-card");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var url = a.href;
    setTimeout(function () { window.location.href = url; }, 240);
  });

  input.addEventListener("input", queueApply);
  clearBtn.addEventListener("click", function () {
    input.value = "";
    input.focus();
    queueApply();
  });

  d.addEventListener("keydown", function (e) {
    var t = e.target;
    var typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
    if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      input.focus();
    } else if (e.key === "Escape") {
      if (t === input) {
        if (input.value) { input.value = ""; queueApply(); }
        else input.blur();
      }
      panel.classList.remove("active");
    }
  });

  bar.addEventListener("click", function (e) {
    var chip = e.target.closest(".filter-chip");
    if (!chip) return;
    activeCat = chip.dataset.cat;
    [].forEach.call(bar.querySelectorAll(".filter-chip"), function (c) { c.classList.remove("active"); });
    chip.classList.add("active");
    moveInk();
    apply();
  });

  window.addEventListener("resize", moveInk);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(moveInk);
  moveInk();

  try {
    var q = new URLSearchParams(window.location.search).get("q");
    if (q) input.value = q;
  } catch (e) {}
  apply();

  if (fine) {
    var last = null;
    var target = null;
    var px = 0;
    var py = 0;
    var pending = 0;

    var resetCard = function (c) {
      if (!c) return;
      c.style.removeProperty("--rx");
      c.style.removeProperty("--ry");
    };

    var tilt = function () {
      pending = 0;
      if (last && last !== target) resetCard(last);
      last = target;
      if (!target) return;
      var r = target.getBoundingClientRect();
      var x = px - r.left;
      var y = py - r.top;
      target.style.setProperty("--mx", x + "px");
      target.style.setProperty("--my", y + "px");
      target.style.setProperty("--ry", ((x / r.width - 0.5) * 10).toFixed(2) + "deg");
      target.style.setProperty("--rx", ((0.5 - y / r.height) * 10).toFixed(2) + "deg");
    };

    grid.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      target = e.target.closest ? e.target.closest(".tool-card") : null;
      if (!pending) {
        pending = 1;
        requestAnimationFrame(tilt);
      }
    });

    grid.addEventListener("pointerleave", function () {
      resetCard(last);
      last = null;
      target = null;
    });

    var spot = d.getElementById("spot");
    var sx = 0;
    var sy = 0;
    var sq = 0;
    window.addEventListener("pointermove", function (e) {
      sx = e.clientX;
      sy = e.clientY;
      spot.classList.add("on");
      if (!sq) {
        sq = 1;
        requestAnimationFrame(function () {
          sq = 0;
          spot.style.transform = "translate3d(" + sx + "px," + sy + "px,0)";
        });
      }
    }, { passive: true });
    d.documentElement.addEventListener("mouseleave", function () { spot.classList.remove("on"); });
  }

  var progress = d.getElementById("progress");
  var pq = 0;
  function drawProgress() {
    pq = 0;
    var h = d.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = "scaleX(" + (h > 0 ? Math.min(window.scrollY / h, 1) : 0) + ")";
  }
  window.addEventListener("scroll", function () {
    if (!pq) {
      pq = 1;
      requestAnimationFrame(drawProgress);
    }
  }, { passive: true });

  var moreBtn = d.getElementById("more-tools-btn");
  if (moreBtn && typeof FTGM_MORE_TOOLS_LINK === "string") moreBtn.href = FTGM_MORE_TOOLS_LINK;

  window.animateSubtitle(d.getElementById("mainSubtitle").textContent);

  var panel = d.getElementById("notifications-panel");
  var bell = d.getElementById("notification-poda");
  bell.addEventListener("click", function () {
    panel.classList.add("active");
    if (window.ftgmMarkNotificationsRead) window.ftgmMarkNotificationsRead();
  });
  d.getElementById("close-notifications").addEventListener("click", function () {
    panel.classList.remove("active");
  });
  d.addEventListener("click", function (e) {
    if (panel.classList.contains("active") && !panel.contains(e.target) && !bell.contains(e.target)) {
      panel.classList.remove("active");
    }
  });

  d.getElementById("popup-close-btn").addEventListener("click", function () {
    d.getElementById("popup-overlay").style.display = "none";
  });
  d.getElementById("ad-close-btn").addEventListener("click", function () {
    d.getElementById("ad-popup-overlay").style.display = "none";
  });

  window.addEventListener("load", function () {
    if ("requestIdleCallback" in window) requestIdleCallback(warmAudio, { timeout: 3000 });
    else setTimeout(warmAudio, 1500);
  });
})();
