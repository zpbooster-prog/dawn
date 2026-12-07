/* 언어 전환: 페이지의 한국어 원문을 열쇠로, lang/<코드>.js 사전의 번역으로 바꾼다.
   새 언어 추가 = lang/xx.js 파일 하나 + 버튼 하나. 사전에 없는 문장은 한국어로 남는다. */
(function () {
  const INLINE = new Set(["STRONG", "EM", "BR", "CODE", "B", "I"]);
  const ATTRS = ["alt", "aria-label", "title", "data-zoom-alt"];
  const SKIP = new Set(["SCRIPT", "STYLE", "CANVAS", "svg", "VIDEO"]);
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const dicts = window.I18N_DICT || {};
  const units = [];

  function collect(el) {
    if (SKIP.has(el.tagName) || el.hasAttribute("data-i18n-skip")) return;
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v && norm(v)) units.push({ el, attr: a, ko: norm(v) });
    }
    const kids = Array.from(el.children);
    if (kids.length && kids.every((k) => INLINE.has(k.tagName)) && norm(el.textContent)) {
      units.push({ el, html: true, ko: norm(el.innerHTML) });
      return;
    }
    for (const n of Array.from(el.childNodes)) {
      if (n.nodeType === 3 && norm(n.nodeValue)) units.push({ node: n, raw: n.nodeValue, ko: norm(n.nodeValue) });
      else if (n.nodeType === 1) collect(n);
    }
  }

  const head = {
    title: document.title,
    desc: document.querySelector('meta[name="description"]')?.getAttribute("content") || ""
  };

  const I18N = {
    lang: "ko",
    t(ko) {
      const d = dicts[I18N.lang];
      return (d && d[ko]) || ko;
    },
    missing() {
      const d = dicts[I18N.lang] || {};
      return [...new Set(units.map((u) => u.ko).filter((k) => /[가-힣]/.test(k) && !d[k]))];
    },
    set(lang) {
      if (lang !== "ko" && !dicts[lang]) lang = "ko";
      I18N.lang = lang;
      document.documentElement.lang = lang;
      for (const u of units) {
        const v = I18N.t(u.ko);
        if (u.attr) u.el.setAttribute(u.attr, v);
        else if (u.html) u.el.innerHTML = v;
        else u.node.nodeValue = u.raw.replace(/\S[\s\S]*\S|\S/, v);
      }
      document.title = I18N.t(head.title);
      document.querySelector('meta[name="description"]')?.setAttribute("content", I18N.t(head.desc));
      document.querySelectorAll(".lang-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
      try { localStorage.setItem("dawn-lang", lang); } catch (e) {}
      document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
    }
  };
  window.I18N = I18N;

  document.addEventListener("DOMContentLoaded", () => {
    collect(document.body);
    let lang = null;
    const q = /[?&#]lang[=-]([a-z]{2})/.exec(location.search + location.hash);
    if (q) lang = q[1];
    if (!lang) { try { lang = localStorage.getItem("dawn-lang"); } catch (e) {} }
    if (!lang) lang = (navigator.language || "ko").toLowerCase().startsWith("ko") ? "ko" : "en";
    document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => I18N.set(b.dataset.lang)));
    I18N.set(lang);
    if (/i18n-missing/.test(location.search + location.hash)) {
      const pre = document.createElement("pre");
      pre.id = "i18n-missing";
      pre.textContent = JSON.stringify(I18N.missing(), null, 1);
      document.body.appendChild(pre);
    }
  });
})();
