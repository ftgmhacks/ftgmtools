/* FTGM Tools — Firebase live data: online presence, notifications, settings */
(function () {
  "use strict";

  var viewsEl = document.getElementById("viewsCount");
  function showInfinity() { if (viewsEl) viewsEl.innerHTML = "&infin;"; }

  /* No Firebase? -> always show the infinity symbol, never a fake count. */
  if (typeof firebase === "undefined") { showInfinity(); return; }

  try {
    firebase.initializeApp({ databaseURL: "https://ftgmtools-b85e5-default-rtdb.firebaseio.com/" });
  } catch (e) { showInfinity(); return; }

  var db = firebase.database();
  var settingsRef = db.ref("settings");
  var notificationsRef = db.ref("notifications");

  /* ---- live online users (real presence; falls back to infinity) ---- */
  try {
    var onlineRef = db.ref("online");
    var connRef = db.ref(".info/connected");
    var myPresence = null;

    connRef.on("value", function (snap) {
      if (snap.val() === true) {
        if (!myPresence) myPresence = onlineRef.push(true);
        myPresence.onDisconnect().remove();
      }
    });

    var hadOnlineValue = false;
    onlineRef.on("value", function (snap) {
      var n = snap.numChildren();
      if (n > 0) {
        hadOnlineValue = true;
        if (viewsEl) viewsEl.textContent = String(n);
      } else if (!hadOnlineValue) {
        showInfinity();
      }
    }, function () { showInfinity(); });
  } catch (e) { showInfinity(); }

  /* ---- daily user history (one count per device per day, for admin panel) ---- */
  try {
    var dayKey = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem("ftgmDailyVisit") !== dayKey) {
      localStorage.setItem("ftgmDailyVisit", dayKey);
      db.ref("dailyUsers/" + dayKey).transaction(function (c) { return (c || 0) + 1; });
    }
  } catch (e) {}

  /* ---- notifications ---- */
  var lastSeen = Number(localStorage.getItem("lastSeenNotificationTime") || 0);
  var notifications = [];

  function updateBadge() {
    var badge = document.getElementById("notification-badge");
    var bellBtn = document.getElementById("notification-poda");
    var unread = notifications.filter(function (n) {
      return new Date(n.timestamp).getTime() > lastSeen;
    }).length;
    if (badge) {
      badge.style.display = unread ? "flex" : "none";
      badge.textContent = unread > 9 ? "9+" : String(unread);
    }
    if (bellBtn) {
      bellBtn.classList.toggle("has-unread", unread > 0);
    }
  }

  window.ftgmMarkNotificationsRead = function () {
    lastSeen = Date.now();
    localStorage.setItem("lastSeenNotificationTime", lastSeen);
    updateBadge();
  };

  notificationsRef.on("value", function (snap) {
    var data = snap.val();
    var list = document.getElementById("notifications-list");
    if (!list) return;
    notifications = [];
    list.innerHTML = "";
    if (!data) {
      list.innerHTML = '<div class="no-notifications">No notifications yet</div>';
      updateBadge();
      return;
    }
    Object.keys(data).forEach(function (k) {
      if (data[k]) notifications.push(Object.assign({ id: k }, data[k]));
    });
    notifications.sort(function (a, b) {
      return new Date(b.timestamp || 0) - new Date(a.timestamp || 0);
    });
    notifications.forEach(function (n) {
      var div = document.createElement("div");
      div.className = "notification-item";
      if (new Date(n.timestamp).getTime() > lastSeen) div.classList.add("unread");

      var msg = document.createElement("div");
      msg.className = "notification-message";
      msg.textContent = n.message || "";

      var title = document.createElement("div");
      title.className = "notification-title";
      title.textContent = n.title || "Notification";

      var time = document.createElement("div");
      time.className = "notification-time";
      time.textContent = n.timestamp ? new Date(n.timestamp).toLocaleString() : "";

      div.appendChild(title);
      div.appendChild(msg);

      var link = window.ftgmFindLink ? window.ftgmFindLink(n) : null;
      var actions = document.createElement("div");
      actions.className = "notification-actions";

      if (link) {
        var openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "notification-action-btn open-link";
        openBtn.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-link"/></svg> Open Link';
        openBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          window.open(link, "_blank", "noopener");
        });
        actions.appendChild(openBtn);
      }

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "notification-action-btn copy-text";
      copyBtn.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-copy"/></svg> Copy';
      copyBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var text = (n.title ? n.title + "\n" : "") + (n.message || "") + (link ? "\n" + link : "");
        window.ftgmCopyText && window.ftgmCopyText(text, copyBtn);
      });
      actions.appendChild(copyBtn);

      div.appendChild(actions);
      div.appendChild(time);
      list.appendChild(div);
    });
    updateBadge();
  });

  /* ---- helpers for safe Firebase popups & ads ---- */
  function safeUrl(raw) {
    if (typeof raw !== "string") return null;
    var trimmed = raw.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return null;
  }

  function hasUrdu(str) {
    return /[\u0600-\u06FF]/.test(String(str || ""));
  }

  var popupQueue = [];
  var activeOverlay = null;
  var popupShownThisLoad = false;
  var adShownThisLoad = false;
  var adQueueTimer = null;

  function closeActiveModal(overlay, onAfterClose) {
    if (!overlay || overlay !== activeOverlay) return;
    overlay.classList.remove("is-open");
    activeOverlay = null;
    setTimeout(function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (typeof onAfterClose === "function") onAfterClose();
      flushPopupQueue();
    }, 240);
  }

  function flushPopupQueue() {
    if (activeOverlay || !popupQueue.length) return;
    var next = popupQueue.shift();
    if (next) renderModal(next);
  }

  function enqueueModal(cfg) {
    if (activeOverlay) {
      var exists = popupQueue.some(function (q) { return q.id === cfg.id; });
      if (!exists) popupQueue.push(cfg);
      return;
    }
    renderModal(cfg);
  }

  function renderModal(cfg) {
    var overlay = document.createElement("div");
    overlay.className = "ftgm-modal-overlay";
    overlay.id = cfg.id;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", cfg.id + "-title");

    var card = document.createElement("div");
    card.className = "ftgm-modal-card";
    if (cfg.isAd) card.classList.add("ftgm-modal-ad");

    var closeX = document.createElement("button");
    closeX.type = "button";
    closeX.className = "ftgm-modal-close";
    closeX.setAttribute("aria-label", "Close");
    closeX.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

    var isUrduContent = hasUrdu(cfg.title) || hasUrdu(cfg.message);

    var titleEl = document.createElement("h3");
    titleEl.className = "ftgm-modal-title" + (isUrduContent ? " is-urdu" : "");
    titleEl.id = cfg.id + "-title";
    titleEl.dir = isUrduContent ? "rtl" : "ltr";
    titleEl.textContent = cfg.title || "Notice";

    var msgEl = document.createElement("p");
    msgEl.className = "ftgm-modal-message" + (isUrduContent ? " is-urdu" : "");
    msgEl.dir = isUrduContent ? "rtl" : "ltr";
    msgEl.textContent = cfg.message || "";

    var actionsEl = document.createElement("div");
    actionsEl.className = "ftgm-modal-actions";

    if (cfg.primaryUrl && cfg.primaryLabel) {
      var primaryBtn = document.createElement("a");
      primaryBtn.href = cfg.primaryUrl;
      primaryBtn.target = "_blank";
      primaryBtn.rel = "noopener noreferrer";
      primaryBtn.className = "ftgm-modal-btn ftgm-modal-btn-primary" + (hasUrdu(cfg.primaryLabel) ? " is-urdu" : "");
      primaryBtn.textContent = cfg.primaryLabel;
      primaryBtn.addEventListener("click", function () {
        closeActiveModal(overlay, cfg.onClose);
      });
      actionsEl.appendChild(primaryBtn);
    }

    var secondaryLabel = cfg.secondaryLabel || "Close";
    var secondaryBtn = document.createElement("button");
    secondaryBtn.type = "button";
    secondaryBtn.className = "ftgm-modal-btn ftgm-modal-btn-secondary" + (hasUrdu(secondaryLabel) ? " is-urdu" : "");
    secondaryBtn.textContent = secondaryLabel;
    actionsEl.appendChild(secondaryBtn);

    function dismiss() { closeActiveModal(overlay, cfg.onClose); }
    closeX.addEventListener("click", dismiss);
    secondaryBtn.addEventListener("click", dismiss);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) dismiss();
    });

    card.appendChild(closeX);
    card.appendChild(titleEl);
    if (cfg.message) card.appendChild(msgEl);
    card.appendChild(actionsEl);
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    activeOverlay = overlay;
    requestAnimationFrame(function () {
      overlay.classList.add("is-open");
    });
  }

  var activeAdEl = null;
  var pendingAdCfg = null;

  function closeAdSheet(el) {
    if (!el || el !== activeAdEl) return;
    el.classList.remove("is-open");
    activeAdEl = null;
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 320);
  }

  function flushPendingAd() {
    if (activeOverlay || activeAdEl || !pendingAdCfg) return;
    var cfg = pendingAdCfg;
    pendingAdCfg = null;
    renderAdSheet(cfg);
  }

  function renderAdSheet(cfg) {
    var dock = document.createElement("div");
    dock.className = "ftgm-ad-dock";
    dock.id = "ftgm-ad-popup";
    dock.setAttribute("role", "dialog");
    dock.setAttribute("aria-modal", "false");
    dock.setAttribute("aria-labelledby", "ftgm-ad-popup-title");

    var card = document.createElement("div");
    card.className = "ftgm-ad-sheet";

    var closeX = document.createElement("button");
    closeX.type = "button";
    closeX.className = "ftgm-modal-close";
    closeX.setAttribute("aria-label", "Close");
    closeX.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

    var isUrduContent = hasUrdu(cfg.title) || hasUrdu(cfg.message);

    var titleEl = document.createElement("h3");
    titleEl.className = "ftgm-modal-title ftgm-ad-title" + (isUrduContent ? " is-urdu" : "");
    titleEl.id = "ftgm-ad-popup-title";
    titleEl.dir = isUrduContent ? "rtl" : "ltr";
    titleEl.textContent = cfg.title || "Sponsored";

    var msgEl = document.createElement("p");
    msgEl.className = "ftgm-modal-message ftgm-ad-message" + (isUrduContent ? " is-urdu" : "");
    msgEl.dir = isUrduContent ? "rtl" : "ltr";
    msgEl.textContent = cfg.message || "";

    var actionsEl = document.createElement("div");
    actionsEl.className = "ftgm-modal-actions ftgm-ad-actions";
    actionsEl.dir = "ltr";

    if (cfg.primaryUrl) {
      var primaryBtn = document.createElement("a");
      primaryBtn.href = cfg.primaryUrl;
      primaryBtn.target = "_blank";
      primaryBtn.rel = "noopener noreferrer";
      primaryBtn.className = "ftgm-modal-btn ftgm-modal-btn-primary";
      primaryBtn.textContent = "Contact Now";
      primaryBtn.addEventListener("click", function () {
        closeAdSheet(dock);
      });
      actionsEl.appendChild(primaryBtn);
    }

    var secondaryBtn = document.createElement("button");
    secondaryBtn.type = "button";
    secondaryBtn.className = "ftgm-modal-btn ftgm-modal-btn-secondary";
    secondaryBtn.textContent = "Close";
    actionsEl.appendChild(secondaryBtn);

    function dismiss() { closeAdSheet(dock); }
    closeX.addEventListener("click", dismiss);
    secondaryBtn.addEventListener("click", dismiss);

    card.appendChild(closeX);
    card.appendChild(titleEl);
    if (cfg.message) card.appendChild(msgEl);
    card.appendChild(actionsEl);
    dock.appendChild(card);
    document.body.appendChild(dock);

    activeAdEl = dock;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        dock.classList.add("is-open");
      });
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (activeOverlay) {
      closeActiveModal(activeOverlay, flushPendingAd);
    } else if (activeAdEl) {
      closeAdSheet(activeAdEl);
    }
  });

  function removeModalById(id) {
    popupQueue = popupQueue.filter(function (q) { return q.id !== id; });
    if (activeOverlay && activeOverlay.id === id) {
      closeActiveModal(activeOverlay, flushPendingAd);
    }
    if (id === "ftgm-ad-popup") {
      pendingAdCfg = null;
      if (activeAdEl) closeAdSheet(activeAdEl);
    }
  }

  /* ---- settings / dynamic subtitle & admin startup popup ---- */
  var lastSubtitle = "";
  settingsRef.on("value", function (snap) {
    var s = snap.val();
    if (!s) return;
    var sub = s.subtitle || "Developed By Rana Faisal Ali | FTGM";
    if (sub !== lastSubtitle) {
      window.animateSubtitle && window.animateSubtitle(sub);
      lastSubtitle = sub;
    }

    var popup = s.popup;
    if (popup && popup.show === true) {
      if (!popupShownThisLoad) {
        popupShownThisLoad = true;
        var primaryLink = safeUrl(popup.button1Link);
        setTimeout(function () {
          enqueueModal({
            id: "ftgm-startup-popup",
            isAd: false,
            title: popup.title || "Notice",
            message: popup.message || "",
            primaryLabel: primaryLink ? (popup.button1Name || "Open") : "",
            primaryUrl: primaryLink,
            secondaryLabel: popup.button2Name || "Close",
            onClose: flushPendingAd
          });
        }, 400);
      }
    } else {
      popupShownThisLoad = false;
      removeModalById("ftgm-startup-popup");
    }
  });

  /* ---- ads / website promo bottom sheet (Firebase /ads, after 10 sec) ---- */
  var adsRef = db.ref("ads");
  adsRef.on("value", function (snap) {
    var ad = snap.val();
    if (ad && ad.show === true && (ad.title || ad.description)) {
      if (!adShownThisLoad) {
        adShownThisLoad = true;
        var adUrl = safeUrl(ad.url);
        if (adQueueTimer) clearTimeout(adQueueTimer);
        adQueueTimer = setTimeout(function () {
          var cfg = {
            title: ad.title || "Sponsored",
            message: ad.description || "",
            primaryUrl: adUrl
          };
          if (activeOverlay) {
            pendingAdCfg = cfg;
          } else {
            renderAdSheet(cfg);
          }
        }, 10000);
      }
    } else {
      adShownThisLoad = false;
      if (adQueueTimer) { clearTimeout(adQueueTimer); adQueueTimer = null; }
      removeModalById("ftgm-ad-popup");
    }
  });
})();
