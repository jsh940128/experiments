/* Theme, language and the phone menu for the hub pages. Theme and language are not
   persisted: these are landing pages people pass through once, and a stored preference
   here would disagree with the main site, which keeps its own. Korean is the default
   and is what the HTML carries; the inline script in <head> sets the theme before
   first paint and marks the page as scripted, which is what shows the menu button. */
(function () {
  var root = document.documentElement;

  document.getElementById("theme").addEventListener("click", function () {
    root.setAttribute("data-theme", root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  // The menu: the two pages with their categories. The page behind it holds still
  // while it is open. A link lets go of that hold in the click itself, before the
  // browser starts scrolling to where the link leads.
  var menuBtn = document.getElementById("menu");
  var menu = document.getElementById("site-menu");
  var shade = document.getElementById("shade");
  var MENU = { ko: ["메뉴 열기", "메뉴 닫기"], en: ["Open the menu", "Close the menu"] };
  function isOpen() {
    return !menu.hidden;
  }
  function nameMenuBtn() {
    menuBtn.setAttribute("aria-label", MENU[root.getAttribute("lang") === "en" ? "en" : "ko"][isOpen() ? 1 : 0]);
  }
  function setMenu(open) {
    menu.hidden = shade.hidden = !open;
    root.classList.toggle("menu-open", open);
    root.style.overflow = open ? "hidden" : "";
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    nameMenuBtn();
  }
  menuBtn.addEventListener("click", function () {
    setMenu(!isOpen());
  });
  shade.addEventListener("click", function () {
    setMenu(false);
  });
  menu.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen()) setMenu(false);
  });
  // Widening the window to where the bar shows the page links puts the menu away.
  window.matchMedia("(min-width: 768px)").addEventListener("change", function (e) {
    if (e.matches && isOpen()) setMenu(false);
  });

  // Cards and category names that are still below the screen wait (dimmed and a little
  // low; see hub.css) and settle into place as they come into view. What the visitor
  // can already see is never touched. Same behaviour as the main site's.
  (function reveal() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var fold = window.innerHeight * 0.94;
    var waiting = Array.prototype.filter.call(document.querySelectorAll(".row, .group-head"), function (el) {
      return el.getBoundingClientRect().top > fold;
    });
    var observer = new IntersectionObserver(
      function (entries) {
        var place = 0;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          observer.unobserve(el);
          el.style.transitionDelay = place++ * 70 + "ms";
          el.setAttribute("data-reveal", "in");
          // Hand the element back to its own transitions once it has arrived.
          setTimeout(function () {
            el.style.transitionDelay = "";
            el.removeAttribute("data-reveal");
          }, 1100 + place * 70);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 }
    );
    waiting.forEach(function (el) {
      el.setAttribute("data-reveal", "wait");
      observer.observe(el);
    });
  })();

  // The copyright line follows the calendar, in both languages, so nobody has to
  // remember to edit it each January.
  var year = String(new Date().getFullYear());
  document.querySelectorAll(".footer .who").forEach(function (n) {
    ["data-en", "data-ko"].forEach(function (a) {
      n.setAttribute(a, n.getAttribute(a).replace(/\d{4}/, year));
    });
    n.textContent = n.textContent.replace(/\d{4}/, year);
  });

  // Like the main site: one button that names the other language.
  var nodes = document.querySelectorAll("[data-en]");
  var labelled = document.querySelectorAll("[data-en-label]");
  var langBtn = document.getElementById("lang");
  function setLang(lang) {
    nodes.forEach(function (n) {
      var v = n.getAttribute("data-" + lang);
      if (v !== null) n.textContent = v;
    });
    labelled.forEach(function (n) {
      n.setAttribute("aria-label", n.getAttribute("data-" + lang + "-label"));
    });
    root.setAttribute("lang", lang);
    langBtn.textContent = lang === "ko" ? "EN" : "KO";
    langBtn.setAttribute("aria-label", lang === "ko" ? "View in English" : "한국어로 보기");
    nameMenuBtn();
  }
  langBtn.addEventListener("click", function () {
    setLang(root.getAttribute("lang") === "ko" ? "en" : "ko");
  });
})();
