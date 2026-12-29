/* Phone menu: close it after a link is chosen, and when the window becomes wide.
   Opening and closing work without this file (native popover). */
(() => {
  const nav = document.getElementById('menu');
  if (!nav || !nav.hidePopover) return;
  const close = () => { if (nav.matches(':popover-open')) nav.hidePopover(); };
  nav.addEventListener('click', event => { if (event.target.closest('a')) close(); });
  matchMedia('(min-width: 941px)').addEventListener('change', close);
})();
