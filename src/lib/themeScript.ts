/**
 * Site colour theme (owner, 12 Dec 2026): Light or Dark for the whole site.
 * A visitor's own pick is kept in this browser; without one the site follows
 * the operating system. THEME_SCRIPT runs in <head> before the first paint,
 * so a dark visitor never sees a flash of the light site. (Kept out of the
 * "use client" hook in lib/theme.ts so the server layout can inline it.)
 */
export const THEME_KEY = "cs-theme";

/** The old footer-only Night pick (cs-landscape-scene) counts as a dark choice. */
export const THEME_SCRIPT = `(function(){try{var d=document.documentElement,s=localStorage.getItem("${THEME_KEY}");if(s!=="light"&&s!=="dark"&&localStorage.getItem("cs-landscape-scene")==="night")s="dark";var t=s==="light"||s==="dark"?s:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");d.setAttribute("data-theme",t);d.style.colorScheme=t}catch(e){}})()`;
