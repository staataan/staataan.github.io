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
    // New windows are blocked in the app: open everything in the same view.
    document.querySelectorAll('a[target="_blank"]').forEach((a) => a.removeAttribute("target"));
    // Open WhatsApp straight in the app instead of through wa.me.
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach((a) => {
      const u = new URL(a.href);
      a.href = "whatsapp://send?phone=" + u.pathname.slice(1) + (u.searchParams.get("text") ? "&text=" + encodeURIComponent(u.searchParams.get("text")) : "");
    });

    // TikTok blocks opening other pages. Show them in a viewer on this page instead.
    const T = {
      nl: ["Sluiten", "Kopieer link", "Gekopieerd", "Werkt dit niet? Kopieer de link en open hem in je browser."],
      en: ["Close", "Copy link", "Copied", "Not working? Copy the link and open it in your browser."],
      ar: ["إغلاق", "نسخ الرابط", "تم النسخ", "لا يعمل؟ انسخ الرابط وافتحه في المتصفح."]
    };
    const t = () => T[(document.documentElement.lang || "nl").slice(0, 2)] || T.nl;
    const ov = document.createElement("div");
    ov.hidden = true;
    ov.style.cssText = "position:fixed;inset:0;z-index:10000;background:#fff;display:flex;flex-direction:column";
    ov.innerHTML = '<div style="display:flex;gap:8px;align-items:center;padding:8px 10px;background:#11131A;color:#fff;font:14px/1.3 Inter,system-ui,sans-serif">' +
      '<button type="button" data-x style="min-height:40px;padding:0 14px;border:0;border-radius:10px;background:#fff;color:#11131A;font:600 14px Inter,sans-serif"></button>' +
      '<span data-u dir="ltr" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.8"></span>' +
      '<button type="button" data-c style="min-height:40px;padding:0 14px;border:0;border-radius:10px;background:#2340F0;color:#fff;font:600 14px Inter,sans-serif"></button></div>' +
      '<iframe title="Website" style="flex:1;width:100%;border:0"></iframe>' +
      '<p data-h style="margin:0;padding:8px 12px;font:13px/1.4 Inter,system-ui,sans-serif;color:#474B5C;background:#F5F7FC;text-align:center"></p>';
    document.body.appendChild(ov);
    const fr = ov.querySelector("iframe");
    let cur = "";
    const close = () => { ov.hidden = true; fr.src = "about:blank"; document.documentElement.style.overflow = ""; };
    ov.querySelector("[data-x]").onclick = close;
    ov.querySelector("[data-c]").onclick = async (ev) => {
      const b = ev.currentTarget;
      try { await navigator.clipboard.writeText(cur); }
      catch (e) { const i = document.createElement("textarea"); i.value = cur; document.body.appendChild(i); i.select(); try { document.execCommand("copy"); } catch (e2) {} i.remove(); }
      b.textContent = t()[2]; setTimeout(() => (b.textContent = t()[1]), 2000);
    };
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || !/^https?:/.test(a.href)) return;
      const u = new URL(a.href);
      if (u.hostname === "wa.me" || u.hostname.endsWith("tiktok.com")) return;
      if (u.origin === location.origin && u.pathname === location.pathname) return;
      e.preventDefault();
      cur = u.href;
      const w = t();
      ov.querySelector("[data-x]").textContent = w[0];
      ov.querySelector("[data-c]").textContent = w[1];
      ov.querySelector("[data-h]").textContent = w[3];
      ov.querySelector("[data-u]").textContent = u.host + u.pathname;
      fr.src = u.href;
      ov.hidden = false;
      document.documentElement.style.overflow = "hidden";
      try { if (window.umami) umami.track("In-app viewer", { url: u.host + u.pathname }); } catch (e3) {}
    });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !ov.hidden) close(); });
    const lang = document.documentElement.lang || "nl";
    const msg = {
      nl: ["Werkt een knop niet? Tik op ••• rechtsboven en kies Openen in browser.", "Of WhatsApp ons:"],
      en: ["A button not working? Tap ••• at the top right and choose Open in browser.", "Or WhatsApp us:"],
      ar: ["هل لا يعمل زر؟ اضغط على ••• في الأعلى واختر الفتح في المتصفح.", "أو راسلنا على واتساب:"]
    }[lang.slice(0, 2)] || null;
    if (!msg) return;
    const bar = document.createElement("div");
    bar.setAttribute("role", "note");
    bar.style.cssText = "position:relative;z-index:999;background:#11131A;color:#fff;font:14px/1.4 Inter,system-ui,sans-serif;padding:10px 14px;text-align:center";
    bar.innerHTML = msg[0] + ' <span style="white-space:nowrap">' + msg[1] + ' <b dir="ltr">06 15 82 10 23</b></span>';
    document.body.prepend(bar);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(go, 50));
  else setTimeout(go, 50);
})();
