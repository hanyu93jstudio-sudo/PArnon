(function () {
  const i18n = window.TheOneSafetyI18n;
  if (!i18n) return;

  function snapshotTh(el, prop) {
    if (!el) return "";
    const key = prop === "html" ? "thHtml" : "thText";
    if (el.dataset[key] === undefined) {
      el.dataset[key] = prop === "html" ? el.innerHTML : el.textContent;
    }
    return el.dataset[key];
  }

  function setOrRestore(el, nextText) {
    if (!el) return;
    const orig = snapshotTh(el, "text");
    el.textContent = i18n.getLang() === "th" ? orig : (nextText != null ? nextText : orig);
  }

  function setListOrRestore(ul, nextItems) {
    if (!ul) return;
    const origHtml = snapshotTh(ul, "html");
    if (i18n.getLang() === "th" || !Array.isArray(nextItems) || !nextItems.length) {
      ul.innerHTML = origHtml;
      return;
    }
    ul.innerHTML = nextItems
      .map((item) => `<li>${String(item).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</li>`)
      .join("");
  }

  function translateSeoPage() {
    i18n.applyStaticTranslations();
    const lang = i18n.getLang();
    const pageType = document.body.dataset.seoPage || "";
    const site = i18n.localizeSiteSettings({
      address: document.querySelector("#seo-footer-address")?.dataset.thText || document.querySelector("#seo-footer-address")?.textContent || "",
      taxBenefitNote: document.querySelector("#seo-tax-note")?.dataset.thText || document.querySelector("#seo-tax-note")?.textContent || ""
    });

    const addrEl = document.getElementById("seo-footer-address");
    if (addrEl) setOrRestore(addrEl, site.address);

    const taxEl = document.getElementById("seo-tax-note");
    if (taxEl) setOrRestore(taxEl, site.taxBenefitNote);

    document.querySelectorAll(".license-plaque-label").forEach((el) => {
      const orig = snapshotTh(el, "text");
      setOrRestore(el, i18n.localizeText(orig));
    });

    if (pageType === "course-dir") {
      document.querySelectorAll("[data-course-id]").forEach((card) => {
        const cid = card.dataset.courseId;
        const catId = card.dataset.categoryId;
        const c = i18n.localizeCourse({ id: cid });
        const cat = i18n.localizeCategory({ id: catId });
        setOrRestore(card.querySelector(".course-cat-label"), cat && cat.name);
        setOrRestore(card.querySelector(".course-card-title-link"), c && c.title);
        setOrRestore(card.querySelector(".course-card-summary"), c && c.summary);
        setOrRestore(card.querySelector("[data-course-duration]"), c && c.duration);
        const priceEl = card.querySelector("[data-course-price]");
        if (priceEl) {
          const priceNum = Number(priceEl.dataset.pricePublic || 0);
          if (priceNum > 0) {
            setOrRestore(priceEl, i18n.t("courses.bahtPerPerson", { price: priceNum.toLocaleString("th-TH") }));
          } else {
            setOrRestore(priceEl, c && c.priceInhouseNote);
          }
        }
      });
    } else if (pageType === "course-detail") {
      const cid = document.body.dataset.courseId;
      const catId = document.body.dataset.categoryId;
      const c = i18n.localizeCourse({ id: cid });
      const cat = i18n.localizeCategory({ id: catId });

      setOrRestore(document.getElementById("seo-cat-badge"), cat && cat.name);
      setOrRestore(document.querySelector(".course-page-h1"), c && c.title);
      setOrRestore(document.querySelector(".course-page-summary"), c && c.summary);
      setOrRestore(document.getElementById("seo-duration"), c && c.duration);

      const priceEl = document.getElementById("seo-price-public");
      if (priceEl) {
        const priceNum = Number(priceEl.dataset.pricePublic || 0);
        if (priceNum > 0) {
          setOrRestore(priceEl, i18n.t("courses.bahtPerPerson", { price: priceNum.toLocaleString("th-TH") }));
        } else {
          setOrRestore(priceEl, c && c.priceInhouseNote);
        }
      }
      setOrRestore(document.getElementById("seo-inhouse-note"), c && c.priceInhouseNote);
      setListOrRestore(document.getElementById("seo-syllabus-list"), c && c.syllabus);
      setListOrRestore(document.getElementById("seo-deliverables-list"), c && c.deliverables);
      setOrRestore(document.getElementById("seo-legal-ref"), c && c.legalRef);
      setOrRestore(document.getElementById("seo-target-audience"), c && c.targetAudience);

      document.querySelectorAll("[data-related-course-id]").forEach((el) => {
        const rc = i18n.localizeCourse({ id: el.dataset.relatedCourseId });
        setOrRestore(el, rc && rc.title);
      });

      document.querySelectorAll("[data-sch-dates]").forEach((el) => {
        const [sDate, eDate] = (el.dataset.schDates || "").split("|");
        setOrRestore(el, i18n.formatDateRange(sDate, eDate));
      });
      document.querySelectorAll("[data-sch-time]").forEach((el) => {
        const orig = snapshotTh(el, "text");
        setOrRestore(el, i18n.localizeTimeRange(orig));
      });
      document.querySelectorAll("[data-sch-loc]").forEach((el) => {
        const loc = el.dataset.schLocation || "";
        const prov = el.dataset.schProvince || "";
        const orig = snapshotTh(el, "text");
        if (lang === "th") {
          el.textContent = orig;
        } else {
          el.textContent = `${i18n.localizeText(loc)} (${i18n.localizeText(prov)})`;
        }
      });
      document.querySelectorAll("[data-sch-seats]").forEach((el) => {
        const n = Number(el.dataset.schSeats || 0);
        setOrRestore(el, i18n.t("hero.seatsLeft", { n }));
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    translateSeoPage();
    const switcher = document.getElementById("lang-switcher");
    if (switcher) {
      switcher.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-set-lang]");
        if (!btn) return;
        const nextLang = btn.dataset.setLang;
        if (nextLang === i18n.getLang()) return;
        i18n.setLang(nextLang);
        translateSeoPage();
      });
    }
  });
})();
