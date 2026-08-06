/* FTGM Tools — Firebase live data: views, notifications, settings, ads, ratings, reports */
(function () {
  "use strict";
  if (typeof firebase === "undefined") return;

  firebase.initializeApp({ databaseURL: "https://ftgmtools-b85e5-default-rtdb.firebaseio.com/" });
  var db = firebase.database();
  var settingsRef = db.ref("settings");
  var reportsRef = db.ref("reports");
  var visitorRef = db.ref("visitors/count");
  var ratingsRef = db.ref("ratings");
  var adsRef = db.ref("ads");
  var notificationsRef = db.ref("notifications");

  function formatNumber(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
    return String(n);
  }

  visitorRef.transaction(function (c) { return (c || 0) + 1; });
  visitorRef.on("value", function (s) {
    document.getElementById("viewsCount").innerText = formatNumber(s.val() || 0);
  });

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
      div.innerHTML =
        '<div class="notification-title">' + (n.title || "Notification") + "</div>" +
        '<div class="notification-message">' + (n.message || "") + "</div>" +
        '<div class="notification-time">' + new Date(n.timestamp).toLocaleString() + "</div>";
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

  window.ftgmSubmitRating = function (rating) {
    ratingsRef.push({ rating: rating, timestamp: new Date().toISOString() });
  };

})();
