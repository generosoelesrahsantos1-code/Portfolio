/* =========================================================
   COLLAGE: hover + click follow the PERSON'S OUTLINE
   (the transparent part of each PNG is ignored)
   Needs to run from a server like Live Server (127.0.0.1) — not file://
   ========================================================= */
const collage = document.querySelector(".collage");

if (collage) {
  // Back-to-front list, so the person on top is checked first
  const members = [...collage.querySelectorAll(".member")]
    .sort((a, b) => (+b.classList.contains("member--front")) - (+a.classList.contains("member--front")))
    .map(el => {
      const photo = el.querySelector(".member__photo");
      const img   = photo.querySelector("img");
      return { el, photo, img, ctx: null };
    });

  // Draws each image once on a hidden canvas so we can read its pixels
  function prepare(m) {
    if (m.ctx || !m.img.naturalWidth) return;
    const c = document.createElement("canvas");
    c.width = m.img.naturalWidth;
    c.height = m.img.naturalHeight;
    m.ctx = c.getContext("2d", { willReadFrequently: true });
    m.ctx.drawImage(m.img, 0, 0);
  }

  // Is the mouse on a visible (not transparent) pixel of this person?
  // We measure the link box (it never moves on hover), so the check can't flicker
  function isOnPerson(m, x, y) {
    const r = m.photo.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
    try {
      prepare(m);
      const nw = m.img.naturalWidth, nh = m.img.naturalHeight;
      const px = Math.floor((x - r.left) / r.width  * nw);
      const py = Math.floor((y - r.top)  / r.height * nh);
      // look at a small 9x9 patch so thin edges still count
      const x0 = Math.max(0, px - 4), y0 = Math.max(0, py - 4);
      const w  = Math.min(9, nw - x0), h = Math.min(9, nh - y0);
      const d  = m.ctx.getImageData(x0, y0, w, h).data;
      const cx = px - x0, cy = py - y0;
      if (d[(cy * w + cx) * 4 + 3] > 20) return true;       // exactly on the person
      for (let i = 3; i < d.length; i += 4) if (d[i] > 200) return true;  // right next to the person
      return false;
    } catch (e) {
      console.warn("collage.js: could not read image pixels, using the box instead.", e);
      return true;   // if pixels can't be read, fall back to the rectangle
    }
  }

  function personAt(x, y) {
    return members.find(m => isOnPerson(m, x, y)) || null;
  }

  let current = null;

  collage.addEventListener("mousemove", e => {
    const hit = personAt(e.clientX, e.clientY);
    if (hit === current) return;
    if (current) current.el.classList.remove("is-hover");
    if (hit) hit.el.classList.add("is-hover");
    collage.classList.toggle("is-pointing", !!hit);
    current = hit;
  });

  collage.addEventListener("mouseleave", () => {
    if (current) current.el.classList.remove("is-hover");
    collage.classList.remove("is-pointing");
    current = null;
  });

  collage.addEventListener("click", e => {
    if (e.target.closest(".member__name")) return;   // names are normal links
    const hit = personAt(e.clientX, e.clientY);
    if (hit) window.location.href = hit.photo.href;
  });
}