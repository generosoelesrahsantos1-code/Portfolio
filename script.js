



/* =========================================================
   1) HEADER: shadow + smaller when the page is scrolled
   ========================================================= */

// Finds the header on the page
const topbar = document.querySelector(".topbar");

// Two different trigger points (this is what stops the shaking):
const SHRINK_AT = 80;   // shrink the header after scrolling down past 80px
const GROW_AT   = 20;   // go back to the big header only when scrolled up above 20px

let isScrolled = false;

function updateHeader() {
  const y = window.scrollY;

  if (!isScrolled && y > SHRINK_AT) {
    isScrolled = true;
    topbar.classList.add("topbar--scrolled");
  } else if (isScrolled && y < GROW_AT) {
    isScrolled = false;
    topbar.classList.remove("topbar--scrolled");
  }
}

if (topbar) {
  window.addEventListener("scroll", updateHeader);
  updateHeader();   // also run once when the page loads
}


/* =========================================================
   2) MEMBER NAME: always fits on ONE line, however long it is
   ========================================================= */

// Finds the member name (only exists on the member pages)
const memberName = document.querySelector(".profile__name");

function fitName() {
  if (!memberName) return;

  // Start from the size the CSS gives, then shrink only if the name is too wide
  memberName.style.fontSize = "";
  let size = parseFloat(getComputedStyle(memberName).fontSize);

  // scrollWidth = how wide the text really is, clientWidth = how much room it has
  while (memberName.scrollWidth > memberName.clientWidth && size > 12) {
    size -= 1;
    memberName.style.fontSize = size + "px";
  }
}

// Run after the fonts have loaded (the width changes once the real font is ready)
if (document.fonts) {
  document.fonts.ready.then(fitName);
}

// Run again when the page finishes loading and when the window is resized
window.addEventListener("load", fitName);
window.addEventListener("resize", fitName);
fitName();

// Smooth scroll to a section when arriving from another page (e.g. index.html#faces)
window.addEventListener('load', () => {
  const hash = window.location.hash;
  if (!hash) return;

  const target = document.querySelector(hash);
  if (!target) return;

  // Start at the top, then smooth scroll down to the section
  window.scrollTo(0, 0);
  setTimeout(() => {
    target.scrollIntoView({ behavior: 'smooth' });
  }, 100);
});