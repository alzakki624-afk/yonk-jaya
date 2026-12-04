// Some form extensions stamp controls before React attaches to server HTML.
// Only their transient processing marker is removed at startup. Native values,
// autofill, accessibility attributes and React's own diagnostics stay intact.
for (const control of document.querySelectorAll(
  ":is(input,button,select,textarea)[fdprocessedid]",
)) {
  control.removeAttribute("fdprocessedid");
}
