/**
 * The same script as the one in index.html, for frameworks that render the
 * page on a server (Next.js, Remix, Astro). Put the result in an inline
 * <script> inside <head>.
 */
export function getInitScript({ storageKey = 'plugkit-theme', defaultTheme = 'system', attribute = 'data-theme' } = {}) {
  return `(function(){try{var s=localStorage.getItem(${JSON.stringify(storageKey)})||${JSON.stringify(defaultTheme)};var d=s==='system'?matchMedia('(prefers-color-scheme: dark)').matches:s==='dark';var r=document.documentElement;var v=d?'dark':'light';${
    attribute === 'class'
      ? "r.classList.remove('light','dark');r.classList.add(v);"
      : `r.setAttribute(${JSON.stringify(attribute)},v);`
  }r.style.colorScheme=v}catch(e){}})()`
}
