/* =========================================================
   contact.js — 联系表单
   静态站没有后端，提交时把填写内容整理成一段文字复制到剪贴板，
   同时给出电话与微信，避免"表单提交了但没人收到"的假动作。
   接后端的话，把 copyMessage() 换成 fetch 即可。
   ========================================================= */

(function () {
  "use strict";

  var form = document.getElementById("contactForm");
  if (!form) return;

  var msgEl = document.getElementById("formMsg");
  var PHONE = "186-9731-0371";

  function setMessage(text, isError) {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.classList.toggle("is-error", !!isError);
  }

  function getValue(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function buildText(data) {
    return [
      "【在亮科技 · 合作咨询】",
      "称呼：" + data.name,
      "手机：" + data.phone,
      "类型：" + data.type,
      data.message ? "内容：" + data.message : ""
    ].filter(Boolean).join("\n");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var name = getValue("fName");
    var phone = getValue("fPhone");
    var type = getValue("fType");
    var message = getValue("fMsg");

    if (!name) {
      setMessage("请先填写你的称呼。", true);
      document.getElementById("fName").focus();
      return;
    }

    if (!/^1[3-9]\d{9}$/.test(phone.replace(/[\s-]/g, ""))) {
      setMessage("手机号好像不太对，麻烦再检查一下（11 位）。", true);
      document.getElementById("fPhone").focus();
      return;
    }

    var text = buildText({ name: name, phone: phone, type: type, message: message });

    var done = function (ok) {
      if (ok) {
        setMessage("已复制。把这段内容发给商务同事，或直接致电 " + PHONE + "。", false);
        if (window.SiteUI && window.SiteUI.toast) {
          window.SiteUI.toast("已复制留言内容，欢迎致电 " + PHONE);
        }
        form.reset();
      } else {
        setMessage("复制被浏览器拦住了：可以把上面填写的内容发给商务微信，或直接致电 " + PHONE + "。", true);
        if (window.SiteUI && window.SiteUI.toast) {
          window.SiteUI.toast("复制失败，请直接致电 " + PHONE);
        }
      }
    };

    if (window.SiteUI && window.SiteUI.copy) {
      window.SiteUI.copy(text).then(done).catch(function () { done(false); });
    } else {
      done(false);
    }
  });
})();
