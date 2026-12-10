/* FTGM Tools — Firebase live data: online presence, notifications, settings, ads */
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
  var adsRef = db.ref("ads");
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
    var dayKey = new Date().toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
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
    var unread = notifications.filter(function (n) {
      return new Date(n.timestamp).getTime() > lastSeen;
    }).length;
    badge.style.display = unread ? "flex" : "none";
    badge.textContent = unread > 9 ? "9+" : unread;
  }

  window.ftgmMarkNotificationsRead = function () {
    lastSeen = Date.now();
    localStorage.setItem("lastSeenNotificationTime", lastSeen);
    updateBadge();
  };

  notificationsRef.on("value", function (snap) {
    var data = snap.val();
    var list = document.getElementById("notifications-list");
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

      /* message box: text wraps, never crosses width/height */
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

      /* action buttons: open link (if any) + copy text */
      var link = window.ftgmFindLink ? window.ftgmFindLink(n) : null;
      var actions = document.createElement("div");
      actions.className = "notification-actions";

      if (link) {
        var openBtn = document.createElement("button");
        openBtn.className = "notification-action-btn open-link";
        openBtn.innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-link"/></svg> Open Link';
        openBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          window.open(link, "_blank", "noopener");
        });
        actions.appendChild(openBtn);
      }

      var copyBtn = document.createElement("button");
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

  /* ---- settings / subtitle / premium popup ---- */
  var lastSubtitle = "";
  settingsRef.on("value", function (snap) {
    var s = snap.val();
    if (!s) return;
    var sub = s.subtitle || "A G.O.A.T Tool By Rana Faisal Ali";
    if (sub !== lastSubtitle) {
      window.animateSubtitle && window.animateSubtitle(sub);
      lastSubtitle = sub;
    }
    if (s.popup) {
      document.getElementById("popup-title").innerText = s.popup.title || "FTGM Tools Premium";
      document.getElementById("popup-message").innerText = s.popup.message || "Unlock the full potential of our toolkit.";
      document.getElementById("popup-btn1").innerText = s.popup.button1Name || "Get Premium";
      document.getElementById("popup-btn1").onclick = function () {
        window.open(s.popup.button1Link || "#", "_blank");
      };
      if (s.popup.show && !sessionStorage.getItem("popupShown")) {
        setTimeout(function () {
          document.getElementById("popup-overlay").style.display = "flex";
          sessionStorage.setItem("popupShown", "true");
        }, 1000);
      }
    }
  });

  /* ---- ads ---- */
  adsRef.on("value", function (snap) {
    var ad = snap.val();
    if (!ad) return;
    document.getElementById("ad-popup-title").innerText = ad.title || "Special Offer";
    document.getElementById("ad-popup-description").innerText = ad.description || "Check out our latest updates!";
    document.getElementById("ad-load-btn").onclick = function () { window.open(ad.url || "#", "_blank"); };
    if (ad.show && !sessionStorage.getItem("adShown")) {
      setTimeout(function () {
        document.getElementById("ad-popup-overlay").style.display = "flex";
        sessionStorage.setItem("adShown", "true");
      }, 20000);
    }
  });

})();
