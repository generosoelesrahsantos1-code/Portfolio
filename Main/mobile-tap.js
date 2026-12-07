/* =========================================================
   TWO-TAP BEHAVIOR (touch screens / mobile view)
   ---------------------------------------------------------
   1st tap on a person (photo or name) = highlight them
   2nd tap on the same person          = open their page
   Tapping somewhere else              = remove the highlight
   Desktop (mouse) keeps normal hover + single click.
   ========================================================= */
(() => {
  const collage = document.querySelector('.collage');
  if (!collage) return;

  const members = [...collage.querySelectorAll('.member')];
  const touchMode = () =>
    window.matchMedia('(hover: none), (max-width: 700px)').matches;

  let active = null;

  function setActive(member) {
    members.forEach(m => m.classList.remove('is-active', 'is-hover'));
    active = member;
    if (member) member.classList.add('is-active');
  }

  // Is the pixel under the finger part of the person (not transparent)?
  function hitsPerson(img, x, y) {
    const r = img.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 1;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      const sx = ((x - r.left) / r.width)  * img.naturalWidth;
      const sy = ((y - r.top)  / r.height) * img.naturalHeight;
      ctx.drawImage(img, sx, sy, 1, 1, 0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data[3] > 20;
    } catch (err) {
      // Canvas blocked (e.g. opened as file://) -> use the photo's box instead
      return true;
    }
  }

  // Which member was tapped? (name first, then the photo outline)
  function memberAt(e) {
    const name = e.target.closest('.member__name');
    if (name) return name.closest('.member');

    // later members sit in front, so check them first
    for (const m of [...members].reverse()) {
      const img = m.querySelector('.member__photo img');
      if (img && hitsPerson(img, e.clientX, e.clientY)) return m;
    }
    return null;
  }

  // Capture phase = runs before collage.js and before the link's default action
  document.addEventListener('click', (e) => {
    if (!touchMode()) return;

    const member = collage.contains(e.target) ? memberAt(e) : null;

    // tapped outside any person -> un-highlight
    if (!member) {
      setActive(null);
      return;
    }

    e.preventDefault();
    e.stopImmediatePropagation();

    if (member !== active) {
      setActive(member);                                      // 1st tap: highlight only
    } else {
      window.location.href = member.querySelector('a').href;  // 2nd tap: open the page
    }
  }, true);
})();