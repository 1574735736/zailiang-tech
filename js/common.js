/* =========================================================
   common.js — 全站公共交互
   1. 顶部导航滚动态
   2. 移动端菜单
   3. 进场动画（IntersectionObserver）
   4. 数字滚动
   5. 首页手机轮播
   6. Toast / 复制工具
   ========================================================= */

(function () {
  "use strict";

  var SiteUI = {};

  /* ---------- 顶部导航滚动态 ---------- */
  function initHeader() {
    var header = document.getElementById("siteHeader");
    if (!header) return;

    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- 移动端菜单 ---------- */
  function initMenu() {
    var toggle = document.getElementById("menuToggle");
    var menu = document.getElementById("mobileMenu");
    if (!toggle || !menu) return;

    function close() {
      menu.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") close();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 880) close();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  /* ---------- 进场动画 ---------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add("in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    Array.prototype.forEach.call(items, function (el, i) {
      el.style.transitionDelay = Math.min(i * 55, 260) + "ms";
      io.observe(el);
    });
  }

  /* ---------- 数字滚动 ---------- */
  function initCounters() {
    var nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var decimals = parseInt(el.getAttribute("data-decimal") || "0", 10);

      if (reduced) {
        el.textContent = target.toFixed(decimals);
        return;
      }

      var duration = 1300;
      var start = performance.now();

      function step(now) {
        var progress = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target.toFixed(decimals);
        }
      }

      requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(nums, run);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });

    Array.prototype.forEach.call(nums, function (el) { io.observe(el); });
  }

  /* ---------- 首页手机轮播 ---------- */
  function initPhone() {
    var phone = document.querySelector(".phone-screen");
    if (!phone) return;

    var shots = phone.querySelectorAll("img[data-app]");
    if (shots.length < 2) return;

    var tag = document.getElementById("phoneTagName");
    var index = 0;
    var timer = null;

    function show(next) {
      shots[index].classList.remove("is-active");
      index = next % shots.length;
      shots[index].classList.add("is-active");
      if (tag) tag.textContent = "《" + shots[index].getAttribute("data-app") + "》";
    }

    function start() {
      timer = window.setInterval(function () { show(index + 1); }, 4200);
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else if (!timer) start();
    });

    if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      start();
    }
  }

  /* ---------- 客服微信悬浮入口 ---------- */
  function initWechat() {
    var widget = document.getElementById("wxWidget");
    var btn = document.getElementById("wxToggle");
    var panel = document.getElementById("wxPanel");
    if (!widget || !btn || !panel) return;

    function setOpen(open) {
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(panel.hidden);
    });

    document.addEventListener("click", function (e) {
      if (!widget.contains(e.target)) setOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* ---------- 复制 ---------- */
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  SiteUI.copy = function (text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; })
        .catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  };

  /* ---------- Toast ---------- */
  var toastTimer = null;

  SiteUI.toast = function (message, duration) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, duration || 3200);
  };

  /* ---------- 复制按钮（data-copy） ---------- */
  function initCopyButtons() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-copy]");
      if (!btn) return;
      var text = btn.getAttribute("data-copy");
      SiteUI.copy(text).then(function (ok) {
        SiteUI.toast(ok ? "已复制：" + text : "复制失败，请手动选择复制");
      });
    });
  }

  /* ---------- 页脚年份 ---------- */
  function initYear() {
    var el = document.getElementById("year");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------- 启动 ---------- */
  function boot() {
    initHeader();
    initMenu();
    initReveal();
    initCounters();
    initPhone();
    initWechat();
    initCopyButtons();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.SiteUI = SiteUI;
})();
