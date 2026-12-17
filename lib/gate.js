/* Password gate: every page loads this first. Without the password the visitor is sent to gate.html.
   Only a salted PBKDF2 hash of the password is kept here; the unlock is remembered on this device.
   Note: the repository is public, so this keeps the app away from casual visitors, not from someone reading the source. */
(function () {
  var KEY = 'apartment-j-unlock', H = '1ac5aa3d84910158f377c7261102e3de0d5260eff5d2c34d0fe1b0ac67f0f933';
  var ok = false; try { ok = localStorage.getItem(KEY) === H; } catch (e) {}
  if (!ok && !/gate\.html$/.test(location.pathname)) {
    document.documentElement.style.visibility = 'hidden';
    location.replace('gate.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search + location.hash));
  }
  window.APP_GATE = { KEY: KEY, H: H, SALT: '07ac2a623addfa61a48274599a69a164', ITER: 150000 };
})();
