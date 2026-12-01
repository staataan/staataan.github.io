/* Fixes for in-app browsers (TikTok, Instagram): they block new windows and some outside links. */
(() => {
  // Same-page links (#zaak etc.): scroll here instead of loading a page.
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const u = new URL(a.href, location.href);
    if (u.pathname !== location.pathname || !u.hash) return;
    const el = document.getElementById(decodeURIComponent(u.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth" });
    history.replaceState(null, "", location.pathname + location.search + u.hash);
  });

  const ua = navigator.userAgent || "";
  const tiktok = /musical_ly|Bytedance|TikTok|trill/i.test(ua);
  const insta = /Instagram|FBAN|FBAV/i.test(ua);
  if (!tiktok && !insta) return;

  const go = () => {
    const lang = (document.documentElement.lang || "nl").slice(0, 2);
    const W = {
      nl: { bar: "Werkt een knop niet? Tik op ••• rechtsboven en kies Openen in browser. Of WhatsApp ons:",
            waT: "Stuur ons een WhatsApp", waP: "TikTok laat WhatsApp hier niet openen. Kopieer ons nummer en stuur een bericht in WhatsApp.",
            num: "Kopieer nummer", msg: "Kopieer bericht", linkT: "Open dit in je browser",
            linkP: "TikTok laat deze pagina hier niet openen. Kopieer de link en plak hem in Safari of Chrome. Of tik op ••• rechtsboven en kies Openen in browser.",
            link: "Kopieer link", ok: "Gekopieerd", close: "Sluiten" },
      en: { bar: "A button not working? Tap ••• at the top right and choose Open in browser. Or WhatsApp us:",
            waT: "Send us a WhatsApp", waP: "TikTok doesn't let WhatsApp open here. Copy our number and send a message in WhatsApp.",
            num: "Copy number", msg: "Copy message", linkT: "Open this in your browser",
            linkP: "TikTok doesn't let this page open here. Copy the link and paste it in Safari or Chrome. Or tap ••• at the top right and choose Open in browser.",
            link: "Copy link", ok: "Copied", close: "Close" },
      ar: { bar: "هل لا يعمل زر؟ اضغط على ••• في الأعلى واختر الفتح في المتصفح. أو راسلنا على واتساب:",
            waT: "راسلنا على واتساب", waP: "تيك توك لا يسمح بفتح واتساب هنا. انسخ رقمنا وأرسل رسالة في واتساب.",
            num: "نسخ الرقم", msg: "نسخ الرسالة", linkT: "افتح هذا في المتصفح",
            linkP: "تيك توك لا يسمح بفتح هذه الصفحة هنا. انسخ الرابط والصقه في Safari أو Chrome، أو اضغط على ••• في الأعلى واختر الفتح في المتصفح.",
            link: "نسخ الرابط", ok: "تم النسخ", close: "إغلاق" }
    };
    const w = () => W[(document.documentElement.lang || "nl").slice(0, 2)] || W.nl;

    const bar = document.createElement("div");
    bar.setAttribute("role", "note");
    bar.style.cssText = "position:relative;z-index:999;background:#11131A;color:#fff;font:14px/1.4 Inter,system-ui,sans-serif;padding:10px 14px;text-align:center";
    bar.innerHTML = (W[lang] || W.nl).bar + ' <b dir="ltr" style="white-space:nowrap">06 15 82 10 23</b>';
    document.body.prepend(bar);

    const copy = async (text, b, label) => {
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {}
      if (!ok) { const i = document.createElement("textarea"); i.value = text; i.setAttribute("readonly", ""); i.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(i); i.select(); i.setSelectionRange(0, 99999); try { ok = document.execCommand("copy"); } catch (e) {} i.remove(); }
      b.textContent = ok ? w().ok : text; setTimeout(() => (b.textContent = label), 2500);
    };
    const btn = "display:block;width:100%;min-height:48px;margin-top:10px;border-radius:12px;font:600 16px Inter,system-ui,sans-serif;cursor:pointer;";
    const sheet = document.createElement("div");
    sheet.style.cssText = "position:fixed;inset:0;z-index:10000;background:rgba(17,19,26,.55);display:none;align-items:flex-end;justify-content:center";
    sheet.innerHTML = '<div role="dialog" aria-modal="true" style="background:#fff;color:#11131A;width:100%;max-width:480px;border-radius:20px 20px 0 0;padding:22px 20px calc(20px + env(safe-area-inset-bottom));font:16px/1.5 Inter,system-ui,sans-serif">' +
      '<h2 data-t style="margin:0 0 6px;font:700 22px/1.2 Inter,system-ui,sans-serif"></h2><p data-p style="margin:0 0 6px;color:#474B5C"></p>' +
      '<p data-v dir="ltr" style="margin:10px 0 0;padding:12px;border-radius:12px;background:#F5F7FC;font-weight:600;overflow-wrap:anywhere;text-align:center"></p>' +
      '<button type="button" data-a style="' + btn + 'border:0;background:#2340F0;color:#fff"></button>' +
      '<button type="button" data-b style="' + btn + 'border:1px solid #E6E8F0;background:#fff;color:#11131A"></button>' +
      '<button type="button" data-x style="' + btn + 'border:0;background:transparent;color:#474B5C"></button></div>';
    document.body.appendChild(sheet);
    const $ = (q) => sheet.querySelector(q);
    const hide = () => { sheet.style.display = "none"; };
    $("[data-x]").onclick = hide;
    sheet.addEventListener("click", (e) => { if (e.target === sheet) hide(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
    const open = (cfg) => {
      $("[data-t]").textContent = cfg.t; $("[data-p]").textContent = cfg.p; $("[data-v]").textContent = cfg.v;
      const a = $("[data-a]"), b = $("[data-b]");
      a.textContent = cfg.aL; a.onclick = () => copy(cfg.aV, a, cfg.aL);
      b.style.display = cfg.bL ? "block" : "none"; if (cfg.bL) { b.textContent = cfg.bL; b.onclick = () => copy(cfg.bV, b, cfg.bL); }
      $("[data-x]").textContent = w().close;
      sheet.style.display = "flex";
      a.focus();
    };

    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || !/^https?:/.test(a.href)) return;
      const u = new URL(a.href);
      if (u.hostname.endsWith("tiktok.com")) return;
      if (u.origin === location.origin && u.pathname === location.pathname) return;
      e.preventDefault();
      const x = w();
      if (u.hostname === "wa.me") {
        const text = u.searchParams.get("text") || "";
        open({ t: x.waT, p: x.waP, v: "06 15 82 10 23", aL: x.num, aV: "+31615821023", bL: text ? x.msg : "", bV: text });
        try { if (window.umami) umami.track("WhatsApp klik (TikTok app)"); } catch (e2) {}
      } else {
        open({ t: x.linkT, p: x.linkP, v: u.host + u.pathname, aL: x.link, aV: u.href });
        try { if (window.umami) umami.track("Link geblokkeerd (TikTok app)", { url: u.host + u.pathname }); } catch (e2) {}
      }
    }, true);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(go, 50));
  else setTimeout(go, 50);
})();
