/* =========================================================
   games.js — 产品页：品类筛选 + 产品详情弹层
   DOM 约定：
     .filter-btn[data-filter="all|puzzle|action|match|sim"]
     .game-card[data-cat="puzzle|action|match|sim"]
   ========================================================= */

(function () {
  "use strict";

  var bar = document.getElementById("filterBar");
  var grid = document.getElementById("gamesGrid");
  var empty = document.getElementById("gamesEmpty");
  var countEl = document.getElementById("gamesCount");
  if (!bar || !grid) return;

  var buttons = bar.querySelectorAll(".filter-btn");
  var cards = grid.querySelectorAll(".game-card");

  /* ---------- 筛选 ---------- */
  function apply(filter) {
    var shown = 0;

    Array.prototype.forEach.call(buttons, function (btn) {
      var active = btn.getAttribute("data-filter") === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    Array.prototype.forEach.call(cards, function (card) {
      var match = filter === "all" || card.getAttribute("data-cat") === filter;
      card.classList.toggle("is-hidden", !match);
      if (match) shown++;
    });

    if (empty) empty.classList.toggle("is-visible", shown === 0);
    if (countEl) countEl.innerHTML = "当前显示 <strong>" + shown + "</strong> 款产品";

    try {
      if (window.history && window.history.replaceState) {
        var url = filter === "all"
          ? window.location.pathname
          : window.location.pathname + "?cat=" + filter;
        window.history.replaceState(null, "", url);
      }
    } catch (err) {
      /* file:// 下可能不允许，忽略 */
    }
  }

  bar.addEventListener("click", function (e) {
    var btn = e.target.closest(".filter-btn");
    if (!btn) return;
    apply(btn.getAttribute("data-filter"));
  });

  var params = new URLSearchParams(window.location.search);
  var initial = params.get("cat");
  var valid = Array.prototype.some.call(buttons, function (btn) {
    return btn.getAttribute("data-filter") === initial;
  });
  apply(valid ? initial : "all");

  /* ---------- 详情弹层 ---------- */
  var modal = document.getElementById("gameModal");
  if (!modal) return;

  var elTitle = document.getElementById("modalTitle");
  var elCat = document.getElementById("modalCat");
  var elDesc = document.getElementById("modalDesc");
  var elPlatform = document.getElementById("modalPlatform");
  var elTags = document.getElementById("modalTags");
  var elShot = document.getElementById("modalShot");
  var elBlur = document.getElementById("modalBlur");
  var elIcon = document.getElementById("modalIcon");
  var lastFocus = null;

  function open(card) {
    var d = card.dataset;
    var catName = d.catName || "";

    elTitle.textContent = d.name || "";
    elCat.textContent = catName;
    elDesc.textContent = d.desc || "";
    elPlatform.textContent = d.platform || "";
    elTags.textContent = (d.tags || "").split("|").join(" · ");
    elShot.src = d.shot;
    elShot.alt = "《" + d.name + "》游戏画面";
    elBlur.style.backgroundImage = "url('" + d.shot + "')";
    elIcon.src = d.icon;
    elIcon.alt = "《" + d.name + "》图标";

    lastFocus = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    var cardEl = modal.querySelector(".modal-card");
    if (cardEl) {
      cardEl.setAttribute("tabindex", "-1");
      cardEl.focus({ preventScroll: true });
    }
  }

  function close() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  grid.addEventListener("click", function (e) {
    var card = e.target.closest(".game-card");
    if (card) open(card);
  });

  grid.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var card = e.target.closest(".game-card");
    if (!card) return;
    e.preventDefault();
    open(card);
  });

  modal.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-close")) close();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("is-open")) close();
  });
})();
