/*
 * Developer portfolio — renders /Developer/data/*.json into the page.
 * No dependencies. Icons come from icons.js (window.ICONS).
 */
(function () {
  "use strict";

  var DATA_URL = "/Developer/data/";
  var LANGS = ["en", "tr"];
  var STORE = { lang: "portfolio.lang", theme: "portfolio.theme" };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var root = document.documentElement;
  var profile = null;
  var content = {};
  var lang = "en";

  // ---------- Small helpers ----------

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function h(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key === "text") node.textContent = value;
        else if (key === "class") node.className = value;
        else if (key.indexOf("on") === 0) node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value === true ? "" : value);
      });
    }
    (children || []).forEach(function (child) {
      if (child) node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function svgIcon(name) {
    var icon = window.ICONS && window.ICONS[name];
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    if (icon) {
      svg.setAttribute("viewBox", icon[0]);
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", icon[1]);
      svg.appendChild(path);
    }
    return svg;
  }

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) {
      return null;
    }
  }

  function getJSON(name) {
    return fetch(DATA_URL + name + ".json", { cache: "no-cache" }).then(function (res) {
      if (!res.ok) throw new Error(name + ".json: HTTP " + res.status);
      return res.json();
    });
  }

  function loadLanguage(code) {
    if (content[code]) return Promise.resolve(content[code]);
    return getJSON(code).then(function (data) {
      content[code] = data;
      return data;
    });
  }

  // ---------- Rotating title ----------
  // Shows one title at a time with a soft blur/slide transition.
  // Calling it again (e.g. after a language change) restarts the rotation.

  var titleTimer = null;

  function rotateTitles(el, items) {
    window.clearInterval(titleTimer);
    var index = 0;
    el.textContent = items[0] || "";
    if (items.length < 2) return;

    titleTimer = window.setInterval(function () {
      index = (index + 1) % items.length;
      var next = items[index];
      if (reduceMotion || !el.animate) {
        el.textContent = next;
        return;
      }
      el.animate(
        [{ opacity: 1, filter: "blur(0)", transform: "none" }, { opacity: 0, filter: "blur(10px)", transform: "translateY(-0.25em)" }],
        { duration: 320, easing: "ease-in", fill: "forwards" }
      ).finished.then(function () {
        el.textContent = next;
        el.animate(
          [{ opacity: 0, filter: "blur(10px)", transform: "translateY(0.25em)" }, { opacity: 1, filter: "blur(0)", transform: "none" }],
          { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
        );
      });
    }, 2800);
  }

  // ---------- Theme ----------

  function setTheme(theme, save) {
    root.dataset.theme = theme;
    $(".theme-switch").setAttribute("aria-checked", theme === "dark" ? "true" : "false");
    if (save) store(STORE.theme, theme);
  }

  // ---------- Rendering ----------

  function renderProfile() {
    $("[data-bind=photo]").src = profile.photo;
    document.querySelectorAll("[data-bind=name]").forEach(function (el) { el.textContent = profile.name; });
    $("[data-bind=year]").textContent = new Date().getFullYear();

    var social = $("[data-bind=social]");
    social.replaceChildren.apply(
      social,
      profile.social.map(function (link) {
        return h("a", { href: link.url, target: "_blank", rel: "noopener noreferrer", "aria-label": link.label, title: link.label }, [svgIcon(link.icon)]);
      })
    );

    var skills = $("[data-bind=skills]");
    skills.replaceChildren.apply(
      skills,
      profile.skills.map(function (skill) {
        var icon;
        if (skill.svg) {
          icon = h("span", { class: "skill__icon skill__icon--mask", "aria-hidden": "true" });
          icon.style.setProperty("--icon", 'url("' + skill.svg + '")');
        } else if (skill.image) {
          icon = h("img", { class: "skill__icon", src: skill.image, alt: "", loading: "lazy" });
        } else {
          icon = h("i", { class: "skill__icon " + skill.icon, "aria-hidden": "true" });
        }
        return h("li", { class: "skill" }, [icon, h("span", { class: "skill__name", text: skill.name })]);
      })
    );
  }

  function renderAbout(about) {
    var body = $("[data-bind=about]");
    body.replaceChildren(
      h("p", { class: "about__greeting", text: about.greeting }),
      h("p", { class: "about__text", text: about.text }),
      h("p", { text: about.hobbies }),
      h("p", { class: "about__locations" }, about.locations.reduce(function (list, place, i) {
        if (i) list.push(h("br"));
        list.push(place);
        return list;
      }, [])),
      h("div", { class: "about__contact" }, [
        h("span", { class: "about__contact-label", text: about.contactLabel }),
        h("a", { class: "about__contact-link", href: "mailto:" + about.email }, [h("span", { text: about.email })])
      ])
    );
  }

  function renderCards(target, items) {
    var grid = $("[data-bind=" + target + "]");
    grid.replaceChildren.apply(
      grid,
      items.map(function (item) {
        return h("button", { class: "card", type: "button", onclick: function () { openDetails(item); } }, [
          h("span", { class: "card__media" }, [
            h("img", { class: "card__image", src: item.images[0], alt: "", loading: "lazy", decoding: "async" })
          ]),
          h("span", { class: "card__info" }, [
            h("span", { class: "card__date", text: item.date }),
            h("span", { class: "card__title", text: item.title })
          ])
        ]);
      })
    );
  }

  // "11.2024" -> "Nov 2024" in the page language; other text is kept as is
  function formatPeriod(period) {
    return period.replace(/\b(\d{2})\.(\d{4})\b/g, function (match, month, year) {
      try {
        return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(lang, { month: "short", year: "numeric" });
      } catch (e) {
        return match;
      }
    });
  }

  function renderExperience(jobs) {
    var list = $("[data-bind=experience]");
    list.replaceChildren.apply(list, jobs.map(function (job, index) {
      return h("li", { class: "job" + (index === 0 ? " job--current" : "") }, [
        h("p", { class: "job__period", text: formatPeriod(job.period) }),
        h("div", { class: "job__body" }, [
          h("h3", { class: "job__title", text: job.title }),
          h("p", { class: "job__company", text: job.company }),
          h("p", { class: "job__summary", text: job.summary.replace(/\s+-\s+/g, " · ") }),
          h("ul", { class: "job__tags" }, job.technologies.map(function (tech) {
            return h("li", { text: tech });
          }))
        ])
      ]);
    }));
    // Animate on the first render only, not again after a language switch
    if (!list.dataset.revealed) {
      list.dataset.revealed = "1";
      observeReveal(list.querySelectorAll(".job"));
    }
  }

  function renderLanguage(data) {
    root.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var path = el.getAttribute("data-i18n").split(".");
      el.textContent = path.reduce(function (obj, key) { return obj && obj[key]; }, data) || el.textContent;
    });
    document.querySelectorAll("[data-lang]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-lang") === lang ? "true" : "false");
    });

    renderAbout(data.about);
    renderCards("projects", data.projects);
    renderCards("certificates", data.certificates);
    renderExperience(data.experience);

    rotateTitles($("[data-bind=title]"), data.hero.titles);
    $("[data-bind=question]").textContent = data.hero.question;
  }

  function switchLanguage(code) {
    if (LANGS.indexOf(code) === -1) code = "en";
    return loadLanguage(code).then(function (data) {
      lang = code;
      store(STORE.lang, code);
      renderLanguage(data);
    });
  }

  // ---------- Reveal on scroll ----------

  var revealer = "IntersectionObserver" in window && !reduceMotion
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealer.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -10% 0px" })
    : null;

  function observeReveal(nodes) {
    if (!revealer) return;
    nodes.forEach(function (node) {
      node.classList.add("reveal");
      revealer.observe(node);
    });
  }

  // ---------- Details dialog ----------

  var dialog = $(".details");
  var track = $(".slider__track", dialog);
  var dots = $(".slider__dots", dialog);
  var prev = $(".slider__arrow--prev", dialog);
  var next = $(".slider__arrow--next", dialog);
  var lastFocus = null;

  function slideIndex() {
    return Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
  }

  function goTo(index) {
    var count = track.children.length;
    if (!count) return;
    index = (index + count) % count;
    track.scrollTo({ left: index * track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
  }

  function syncDots() {
    var index = slideIndex();
    Array.prototype.forEach.call(dots.children, function (dot, i) {
      dot.setAttribute("aria-current", i === index ? "true" : "false");
    });
  }

  function openDetails(item) {
    var title = $(".details__title", dialog);
    title.replaceChildren(item.title);
    if (item.url) {
      title.appendChild(h("a", { href: item.url, target: "_blank", rel: "noopener noreferrer", "aria-label": "Open " + item.title }, [svgIcon("external")]));
    }
    $(".details__date", dialog).textContent = item.date;
    $(".details__text", dialog).textContent = item.description || "";

    var links = $(".details__links", dialog);
    links.replaceChildren.apply(links, (item.links || []).map(function (link) {
      var external = /^https?:/.test(link.url);
      return h("a", { class: "details__link", href: link.url, target: external ? "_blank" : null, rel: external ? "noopener noreferrer" : null }, [link.label, external ? svgIcon("external") : null]);
    }));

    var tech = $(".details__tech", dialog);
    tech.replaceChildren.apply(tech, (item.technologies || []).map(function (t) {
      return h("li", null, [h("i", { class: t.icon, "aria-hidden": "true" }), t.name]);
    }));

    track.replaceChildren.apply(track, item.images.map(function (src, i) {
      return h("img", { src: src, alt: item.title + (item.images.length > 1 ? " (" + (i + 1) + "/" + item.images.length + ")" : ""), decoding: "async" });
    }));
    dots.replaceChildren.apply(dots, item.images.length > 1 ? item.images.map(function (_, i) {
      return h("button", { type: "button", "aria-label": "Image " + (i + 1), onclick: function () { goTo(i); } });
    }) : []);
    prev.hidden = next.hidden = item.images.length < 2;

    lastFocus = document.activeElement;
    root.classList.add("has-dialog");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    dialog.scrollTop = 0;
    track.scrollLeft = 0;
    syncDots();
  }

  function closeDetails() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  function setupDialog() {
    var close = $(".details__close", dialog);
    close.appendChild(svgIcon("close"));
    prev.appendChild(svgIcon("prev"));
    next.appendChild(svgIcon("next"));

    close.addEventListener("click", closeDetails);
    prev.addEventListener("click", function () { goTo(slideIndex() - 1); });
    next.addEventListener("click", function () { goTo(slideIndex() + 1); });
    track.addEventListener("scroll", function () { window.requestAnimationFrame(syncDots); }, { passive: true });
    track.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") goTo(slideIndex() - 1);
      if (event.key === "ArrowRight") goTo(slideIndex() + 1);
    });
    // Click on the dimmed backdrop closes the dialog
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeDetails();
    });
    dialog.addEventListener("close", function () {
      root.classList.remove("has-dialog");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
  }

  // ---------- Hello, curious developer ----------

  function consoleGreeting() {
    var jokes = [
      ["Why do Java developers wear glasses?", "Because they don't C#."],
      ["A SQL query walks into a bar, sees two tables and asks…", "“Can I JOIN you?”"],
      ["How many programmers does it take to change a light bulb?", "None. That's a hardware problem."],
      ["Why did the developer go broke?", "Because he used up all his cache."],
      ["There are 10 kinds of people in the world:", "those who understand binary and those who don't."],
      ["I would tell you a UDP joke…", "but you might not get it."],
      ["Knock knock. Race condition.", "Who's there?"],
      ["!false", "It's funny because it's true."]
    ];
    var joke = jokes[Math.floor(Math.random() * jokes.length)];
    var title = "font: 700 20px -apple-system, BlinkMacSystemFont, Inter, sans-serif; color: #1d1d1f;";
    var text = "font: 14px -apple-system, BlinkMacSystemFont, Inter, sans-serif; color: #6e6e73;";
    var punch = "font: 600 14px -apple-system, BlinkMacSystemFont, Inter, sans-serif; color: #0071e3;";
    var mono = "font: 12px ui-monospace, Menlo, monospace; color: #86868b;";

    console.log("%c👋 Hey there, curious developer!", title);
    console.log("%c" + joke[0] + "\n%c" + joke[1], text, punch);
    console.log("%cNo framework was harmed in the making of this site — plain HTML, CSS and JavaScript.", text);
    console.log("%cSource: https://github.com/Obilginozi/Portfolio\nSay hi:  oguzhanbilgin@outlook.com", mono);
  }

  // ---------- Start ----------

  function showError(error) {
    console.error(error);
    $("[data-bind=about]").textContent = "Sorry, the content could not be loaded. Please refresh the page.";
  }

  function start() {
    setTheme(root.dataset.theme === "dark" ? "dark" : "light", false);
    $(".theme-switch").addEventListener("click", function () {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });

    document.querySelectorAll("[data-lang]").forEach(function (button) {
      button.addEventListener("click", function () {
        switchLanguage(button.getAttribute("data-lang")).catch(showError);
      });
    });

    setupDialog();
    consoleGreeting();

    var saved = store(STORE.lang);
    Promise.all([getJSON("profile"), loadLanguage(LANGS.indexOf(saved) !== -1 ? saved : "en")])
      .then(function (results) {
        profile = results[0];
        renderProfile();
        lang = LANGS.indexOf(saved) !== -1 ? saved : "en";
        renderLanguage(results[1]);
      })
      .catch(showError);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
