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
