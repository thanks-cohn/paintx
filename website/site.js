// Optional artwork: retain intentional placeholders until real assets are supplied.
document.querySelectorAll('img[data-optional]').forEach(img => {
  const show = () => { if (!img.naturalWidth) return; img.hidden = false; const fallback = img.nextElementSibling; if (fallback) fallback.hidden = true; };
  img.addEventListener('load', show);
  if (img.complete) show();
});