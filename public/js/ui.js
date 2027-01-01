(function () {
  const THAI_MONTHS_SHORT = [
    "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
    "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."
  ];

  const THAI_MONTHS_FULL = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeExternalUrl(rawUrl) {
    const clean = String(rawUrl || "").trim();
    if (!clean) return "";
    if (/^(javascript|data|vbscript):/i.test(clean)) return "";
    if (/^https?:\/\//i.test(clean)) return clean;
    if (/^(www\.)?[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(clean)) {
      return `https://${clean}`;
    }
    return "";
  }

  function resolveLineUrl(rawSettings, s) {
    const raw = (rawSettings && rawSettings.lineUrl !== undefined)
      ? rawSettings.lineUrl
      : (s && s.lineUrl);
    if (raw === "") return "";
    return sanitizeExternalUrl(raw || "https://lin.ee/yveIJSZ");
  }

  function renderCoursePriceLinkHtml(db, extraClass) {
    const rawSettings = (db && db.siteSettings) || {};
    const s = getLocalizedSettings(db || {});
    const lineUrl = resolveLineUrl(rawSettings, s);
    const label = escapeHtml(t("courses.contactPrice"));
    const cls = extraClass ? `course-price-line-link ${extraClass}` : "course-price-line-link";
    if (lineUrl) {
      return `<a href="${escapeHtml(lineUrl)}" target="_blank" rel="noopener noreferrer" class="${cls}" title="LINE: ${escapeHtml(s.lineId || "@theonesafety")}">${label}</a>`;
    }
    return `<span class="${cls}">${label}</span>`;
  }

  function resolveLineQrUrl(rawSettings, s) {
    const raw = (rawSettings && rawSettings.lineQrUrl !== undefined)
      ? rawSettings.lineQrUrl
      : (s && s.lineQrUrl);
    const clean = String(raw == null ? "assets/line-qr.jpg" : raw).trim();
    if (!clean || /^(javascript|vbscript):/i.test(clean)) return "";
    return clean;
  }

  const COURSE_SLUG_MAP = {
    "crs-jorpor-sup": "jorpor-supervisor",
    "crs-jorpor-mgmt": "jorpor-management",
    "crs-kpo": "safety-committee-kpo",
    "crs-jorpor-tech": "jorpor-technical",
    "crs-jorpor-tech-adv": "jorpor-technical-advanced",
    "crs-wah-basic": "working-at-height",
    "crs-irata": "irata-rope-access",
    "crs-scaffold": "scaffolding-safety",
    "crs-confined": "confined-space-4-roles",
    "crs-fire": "basic-firefighting-evacuation",
    "crs-electric": "electrical-safety",
    "crs-crane": "crane-safety-4-roles",
    "crs-forklift": "forklift-safety",
    "crs-boiler": "boiler-operator-safety",
    "crs-chem-firstaid": "hazardous-chemicals-first-aid",
    "crs-newemp": "new-employee-safety-6hr"
  };

  function getCoursePageUrl(course) {
    if (!course) return "courses/";
    if (COURSE_SLUG_MAP[course.id]) {
      return `courses/${COURSE_SLUG_MAP[course.id]}.html`;
    }
    const raw = String(course.slug || course.code || course.id || "course")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return `courses/${raw || "index"}.html`;
  }

  function resolveOptimizedAssetUrl(url) {
    const clean = String(url || "").trim();
    const match = clean.match(/^(?:\.\.\/|\.\/)?assets\/(training-(?:height|fire|classroom))\.png$/i);
    return match ? `assets/${match[1]}.jpg` : clean;
  }

  function i18n() {
    return window.TheOneSafetyI18n;
  }

  function t(key, vars) {
    return i18n() ? i18n().t(key, vars) : key;
  }

  function formatMoney(num) {
    const n = Number(num || 0);
    return n.toLocaleString("th-TH");
  }

  function getLocalizedSettings(db) {
    const raw = (db && db.siteSettings) || {};
    return i18n() && i18n().localizeSiteSettings
      ? Object.assign({}, raw, i18n().localizeSiteSettings(raw))
      : raw;
  }

  function formatShortDateLabel(raw) {
    const str = String(raw || "").trim();
    if (!str) return "";
    if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
      const dt = new Date(str);
      if (!Number.isNaN(dt.getTime())) {
        const bkk = new Date(dt.getTime() + 7 * 60 * 60 * 1000);
        const y = bkk.getUTCFullYear();
        const m = bkk.getUTCMonth();
        const lang = i18n() ? i18n().getLang() : "th";
        if (lang === "zh") return `${y}年${m + 1}月`;
        if (lang === "en") return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m] || ""} ${y}`;
        const thYear = y < 2400 ? y + 543 : y;
        return `${THAI_MONTHS_SHORT[m] || ""} ${thYear}`;
      }
    }
    return i18n() && i18n().localizeDateLabel ? i18n().localizeDateLabel(str) : str;
  }

  function formatThaiDate(isoDate) {
    if (i18n() && i18n().formatDate) return i18n().formatDate(isoDate);
    if (!isoDate) return "-";
    const parts = String(isoDate).split("-");
    if (parts.length !== 3) return isoDate;
    const year = Number(parts[0]) + 543;
    const monthIdx = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    return `${day} ${THAI_MONTHS_SHORT[monthIdx] || parts[1]} ${year}`;
  }

  function formatThaiDateRange(startDate, endDate) {
    if (i18n() && i18n().formatDateRange) return i18n().formatDateRange(startDate, endDate);
    if (!startDate) return "-";
    if (!endDate || startDate === endDate) return formatThaiDate(startDate);
    const s = startDate.split("-");
    const e = endDate.split("-");
    if (s.length === 3 && e.length === 3 && s[0] === e[0] && s[1] === e[1]) {
      const year = Number(s[0]) + 543;
      const month = THAI_MONTHS_SHORT[Number(s[1]) - 1] || s[1];
      return `${Number(s[2])}-${Number(e[2])} ${month} ${year}`;
    }
    return `${formatThaiDate(startDate)} - ${formatThaiDate(endDate)}`;
  }

  function formatMonthKeyLabel(monthKey) {
    if (i18n() && i18n().formatMonthKey) return i18n().formatMonthKey(monthKey);
    const parts = monthKey.split("-");
    if (parts.length !== 2) return monthKey;
    const year = Number(parts[0]) + 543;
    const mIdx = Number(parts[1]) - 1;
    return `${THAI_MONTHS_FULL[mIdx] || parts[1]} ${year}`;
  }

  function getScheduleStatusMeta(sch) {
    if (!sch) return { label: "-", cls: "badge" };
    if (sch.status === "full" || Number(sch.seatsLeft) <= 0) {
      return { label: t("schedule.statusFull"), cls: "badge badge-danger" };
    }
    if (sch.status === "almost_full" || Number(sch.seatsLeft) <= 5) {
      return { label: t("schedule.statusAlmostFull"), cls: "badge badge-amber" };
    }
    if (sch.status === "closed") {
      return { label: t("schedule.statusClosed"), cls: "badge" };
    }
    return { label: t("schedule.statusOpen"), cls: "badge badge-teal" };
  }

  function getRosterExpiryMeta(expiryDate) {
    if (!expiryDate) return { label: t("portal.expNone"), cls: "badge", state: "none", daysLeft: null };
    const exp = new Date(String(expiryDate) + "T00:00:00");
    if (Number.isNaN(exp.getTime())) return { label: expiryDate, cls: "badge", state: "none", daysLeft: null };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      return { label: t("portal.expExpired", { n: Math.abs(diffDays) }), cls: "badge badge-danger", state: "expired", daysLeft: diffDays };
    }
    if (diffDays <= 60) {
      return { label: t("portal.expExpiring", { n: diffDays }), cls: "badge badge-amber", state: "expiring", daysLeft: diffDays };
    }
    return { label: t("portal.expValid", { n: diffDays }), cls: "badge badge-teal", state: "valid", daysLeft: diffDays };
  }

  function getAttendanceMeta(att) {
    const map = {
      registered: { label: t("portal.attRegistered"), cls: "badge" },
      attended: { label: t("portal.attAttended"), cls: "badge badge-amber" },
      passed: { label: t("portal.attPassed"), cls: "badge badge-teal" },
      failed: { label: t("portal.attFailed"), cls: "badge badge-danger" },
      absent: { label: t("portal.attAbsent"), cls: "badge badge-danger" }
    };
    return map[att] || { label: att || "-", cls: "badge" };
  }

  const ATTENDANCE_LABELS = {
    registered: { label: "ลงทะเบียนแล้ว", cls: "badge" },
    attended: { label: "เข้าอบรมแล้ว", cls: "badge badge-amber" },
    passed: { label: "สอบผ่าน / ออกวุฒิบัตร", cls: "badge badge-teal" },
    failed: { label: "ไม่ผ่านเกณฑ์", cls: "badge badge-danger" },
    absent: { label: "ขาดอบรม", cls: "badge badge-danger" }
  };

  function openDialog(target) {
    const dlg = typeof target === "string" ? document.getElementById(target) : target;
    if (!dlg) return;
    if (!dlg.open) {
      dlg.showModal();
    }
  }

  function closeDialog(target) {
    const dlg = typeof target === "string" ? document.getElementById(target) : target;
    if (!dlg || !dlg.open) return;
    dlg.close();
  }

  function showToast(message, variant) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = `toast ${variant === "error" ? "toast-error" : "toast-success"}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3600);
  }

  function renderBrandWordmark(name) {
    const clean = String(name || "THE ONE").trim();
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      const first = parts[0];
      const rest = parts.slice(1).join(" ");
      return `<span class="brand-word-silver">${escapeHtml(first)}</span> <span class="brand-word-gold">${escapeHtml(rest)}</span>`;
    }
    return `<span class="brand-word-gold">${escapeHtml(clean)}</span>`;
  }

  function renderSiteChrome(db, state) {
    if (i18n() && i18n().applyStaticTranslations) {
      i18n().applyStaticTranslations();
    }
    const rawSettings = db.siteSettings || {};
    const s = i18n() && i18n().localizeSiteSettings
      ? Object.assign({}, rawSettings, i18n().localizeSiteSettings(rawSettings))
      : rawSettings;

    const rawLogoUrl = String(s.logoUrl || "assets/the-one-logo.jpg").trim();
    const logoSrc = rawLogoUrl === "assets/the-one-logo.jpg"
      ? "assets/the-one-logo.jpg?v=20261226c"
      : rawLogoUrl;

    document.title = `${s.brandName || "THE ONE"} — ${s.brandSubtitle || "SAFETY TRAINING"}`;
    const brandNameEl = document.getElementById("brand-name");
    if (brandNameEl) brandNameEl.innerHTML = renderBrandWordmark(s.brandName);
    const brandSubEl = document.getElementById("brand-subtitle");
    if (brandSubEl) brandSubEl.textContent = s.brandSubtitle || "SAFETY TRAINING CO., LTD.";
    const headerCompanyTh = document.getElementById("header-company-th");
    const headerCompanyEn = document.getElementById("header-company-en");
    if (headerCompanyTh) headerCompanyTh.textContent = s.companyFullNameTh || "บริษัท เดอะ วัน เซฟตี้ เทรนนิ่ง จำกัด";
    if (headerCompanyEn) headerCompanyEn.textContent = s.companyFullNameEn || "THE ONE SAFETY TRAINING CO., LTD.";
    const brandLogoImg = document.getElementById("brand-logo-img");
    if (brandLogoImg) {
      brandLogoImg.src = logoSrc;
      brandLogoImg.hidden = false;
    }
    const footerLogoImg = document.getElementById("footer-logo-img");
    if (footerLogoImg) {
      footerLogoImg.src = logoSrc;
    }
    const watermarkLogoImg = document.getElementById("site-watermark-img");
    if (watermarkLogoImg) {
      watermarkLogoImg.src = logoSrc;
    }

    const licenses = Array.isArray(s.licenses)
      ? s.licenses.filter((l) => l && (l.number || l.label))
      : [];

    const utilityLicenseList = document.getElementById("utility-license-list");
    if (utilityLicenseList) {
      utilityLicenseList.innerHTML = licenses
        .map(
          (lic) => `
          <span class="utility-license-pill" title="${escapeHtml(lic.label || "")}">
            <span class="utility-license-dot" aria-hidden="true"></span>
            <strong>${escapeHtml(lic.number || lic.label)}</strong>
          </span>`
        )
        .join("");
    }

    const heroLicensesWrap = document.getElementById("hero-licenses-wrap");
    const heroLicensesGrid = document.getElementById("hero-licenses-grid");
    const heroLicensesCount = document.getElementById("hero-licenses-count");
    if (heroLicensesWrap && heroLicensesGrid) {
      if (heroLicensesCount) {
        heroLicensesCount.textContent = licenses.length ? t("hero.licensesCount", { n: licenses.length }) : "";
      }
      heroLicensesGrid.innerHTML = licenses
        .map(
          (lic, idx) => `
          <div class="license-plaque">
            <div class="license-plaque-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                <polyline points="9 12 11 14 15 10"></polyline>
              </svg>
            </div>
            <div class="license-plaque-body">
              <span class="license-plaque-label">${escapeHtml(lic.label || `ใบอนุญาตที่ ${idx + 1}`)}</span>
              <strong class="license-plaque-number tabular-nums">${escapeHtml(lic.number || "-")}</strong>
              ${lic.issuer ? `<small class="license-plaque-issuer">${escapeHtml(lic.issuer)}</small>` : ""}
            </div>
          </div>`
        )
        .join("");
    }

    const footerLicensesList = document.getElementById("footer-licenses-list");
    if (footerLicensesList) {
      footerLicensesList.innerHTML = licenses
        .map(
          (lic) => `
          <div class="footer-license-item">
            <span class="footer-license-label">${escapeHtml(lic.label || "")}</span>
            <strong class="footer-license-number tabular-nums">${escapeHtml(lic.number || "")}</strong>
          </div>`
        )
        .join("");
    }

    const phoneLink = document.getElementById("utility-phone");
    if (phoneLink) {
      phoneLink.textContent = `${t("utility.telPrefix")} ${s.primaryPhone}`;
      phoneLink.href = `tel:${String(s.primaryPhone || "").replace(/[^0-9+]/g, "")}`;
    }
    const utilityLine = document.getElementById("utility-line");
    if (utilityLine) {
      utilityLine.textContent = `LINE: ${s.lineId}`;
    }

    const modeBadge = document.getElementById("storage-mode-badge");
    if (modeBadge) {
      if (window.TheOneSafetyStorage.mode === "gas") {
        modeBadge.textContent = t("storage.gas");
        modeBadge.title = t("storage.gas");
      } else if (window.TheOneSafetyStorage.mode === "server") {
        modeBadge.textContent = t("storage.server");
        modeBadge.title = t("storage.server");
      } else {
        modeBadge.textContent = t("storage.local");
        modeBadge.title = t("storage.local");
      }
    }

    const memberSlot = document.getElementById("member-utility-slot");
    if (memberSlot) {
      if (state.currentUser) {
        memberSlot.innerHTML = `
          <span class="member-greeting">${escapeHtml(t("utility.hello"))} <strong>${escapeHtml(state.currentUser.fullName)}</strong>${state.currentUser.company ? ` (${escapeHtml(state.currentUser.company)})` : ""}</span>
          <button type="button" class="btn-utility-admin" data-action="open-member-portal">${escapeHtml(t("utility.myHistory"))}</button>
          <button type="button" class="btn-utility-admin" data-action="member-logout">${escapeHtml(t("utility.logout"))}</button>
        `;
      } else {
        memberSlot.innerHTML = `
          <button type="button" class="btn-utility-admin" data-action="open-member-auth" data-mode="register">${escapeHtml(t("utility.register"))}</button>
          <button type="button" class="btn-utility-admin" data-action="open-member-auth" data-mode="login">${escapeHtml(t("utility.memberLogin"))}</button>
        `;
      }
    }

    const annBar = document.getElementById("announcement-bar");
    const annText = document.getElementById("announcement-text");
    if (annBar) annBar.hidden = !s.announcementEnabled || !s.announcementText;
    if (annText) annText.textContent = s.announcementText || "";

    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const heroSloganTh = document.getElementById("hero-slogan-th");
    const heroSloganEn = document.getElementById("hero-slogan-en");
    if (heroSloganTh) heroSloganTh.textContent = s.heroSloganTh || "จากความรู้สู่แนวคิด จากแนวคิดสู่ความปลอดภัย";
    if (heroSloganEn) heroSloganEn.textContent = s.heroSloganEn || "From Knowledge to Mindset. From Mindset to Safety.";

    setTxt("hero-eyebrow", s.heroEyebrow || "");
    setTxt("hero-title", s.heroTitle || "");
    setTxt("hero-description", s.heroDescription || "");
    setTxt("tax-benefit-text", s.taxBenefitNote || "");
    setTxt("inhouse-phone-display", s.inhousePhone || "");

    const footerBrand = document.getElementById("footer-brand-name");
    if (footerBrand) footerBrand.innerHTML = renderBrandWordmark(s.brandName);
    const footerCompTh = document.getElementById("footer-company-th");
    const footerCompEn = document.getElementById("footer-company-en");
    if (footerCompTh) footerCompTh.textContent = s.companyFullNameTh || "บริษัท เดอะ วัน เซฟตี้ เทรนนิ่ง จำกัด";
    if (footerCompEn) footerCompEn.textContent = s.companyFullNameEn || "THE ONE SAFETY TRAINING CO., LTD.";
    setTxt("footer-copyright-brand", s.brandName || "THE ONE");
    setTxt("footer-address", s.address || "");
    setTxt("footer-phone-public", s.primaryPhone || "");
    setTxt("footer-phone-inhouse", s.inhousePhone || "");
    setTxt("footer-phone-irata", s.irataPhone || "");
    setTxt("footer-email", s.email || "");
    setTxt("footer-line", s.lineId || "");
    const lineUrl = resolveLineUrl(rawSettings, s);
    const footerLineLink = document.getElementById("footer-line-link");
    if (footerLineLink) {
      if (lineUrl) {
        footerLineLink.href = lineUrl;
      } else {
        footerLineLink.removeAttribute("href");
      }
    }
    const nowYear = new Date().getFullYear();
    setTxt("footer-year", String((i18n() && i18n().getLang() !== "th") ? nowYear : nowYear + 543));

    const fbUrlSocial = sanitizeExternalUrl(rawSettings.facebookUrl || s.facebookUrl);
    const ytUrlSocial = sanitizeExternalUrl(rawSettings.youtubeUrl || s.youtubeUrl);
    const socialIconsEl = document.getElementById("footer-social-icons");
    if (socialIconsEl) {
      const lineBtn = lineUrl
        ? `<a href="${escapeHtml(lineUrl)}" target="_blank" rel="noopener noreferrer" class="social-circle-btn social-circle--line" title="LINE: ${escapeHtml(s.lineId || "@theonesafety")}" aria-label="LINE Official">LINE</a>`
        : `<button type="button" class="social-circle-btn social-circle--line" data-action="copy-line-id" title="LINE: ${escapeHtml(s.lineId || "@theonesafety")}" aria-label="LINE Official">LINE</button>`;
      const fbBtn = fbUrlSocial
        ? `<a href="${escapeHtml(fbUrlSocial)}" target="_blank" rel="noopener noreferrer" class="social-circle-btn social-circle--fb" aria-label="Facebook">f</a>`
        : "";
      const ytBtn = ytUrlSocial
        ? `<a href="${escapeHtml(ytUrlSocial)}" target="_blank" rel="noopener noreferrer" class="social-circle-btn social-circle--yt" aria-label="YouTube">▶</a>`
        : "";
      socialIconsEl.innerHTML = lineBtn + fbBtn + ytBtn;
    }

    const fbUrl = sanitizeExternalUrl(rawSettings.facebookUrl || s.facebookUrl);
    const rawFbLabel = (rawSettings.facebookLabel || "").trim();
    const fbLabel = (!rawFbLabel || rawFbLabel === "ติดตามเพจ Facebook") ? t("floating.fbDefault") : rawFbLabel;
    const footerFbRow = document.getElementById("footer-facebook-row");
    const footerFbLink = document.getElementById("footer-facebook-link");
    if (footerFbRow && footerFbLink) {
      footerFbRow.hidden = !fbUrl;
      if (fbUrl) {
        footerFbLink.href = fbUrl;
        footerFbLink.textContent = fbLabel;
      }
    }

    const floatingFbWrap = document.getElementById("floating-facebook-wrap");
    if (floatingFbWrap) {
      const fbBadgeSvg = `
        <span class="floating-fb-badge" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.3-1.5 1.6-1.5h1.7V4.6c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.2H7.5V14h2.7v8h3.3z"/>
          </svg>
        </span>`;

      if (fbUrl) {
        floatingFbWrap.innerHTML = `
          <a
            href="${escapeHtml(fbUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="floating-facebook-btn"
            aria-label="${escapeHtml(fbLabel)}"
            title="${escapeHtml(fbLabel)}"
          >
            <span class="floating-facebook-pill">${escapeHtml(fbLabel)}</span>
            <span class="floating-facebook-medallion">
              <img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(s.brandName || "THE ONE")}">
              ${fbBadgeSvg}
            </span>
          </a>`;
      } else {
        const hintLabel = state.isAdmin ? "คลิกเพื่อแนบลิงก์ Facebook (Admin)" : fbLabel;
        floatingFbWrap.innerHTML = `
          <button
            type="button"
            class="floating-facebook-btn is-unlinked"
            data-action="floating-facebook-unlinked"
            aria-label="${escapeHtml(hintLabel)}"
            title="${escapeHtml(hintLabel)}"
          >
            <span class="floating-facebook-pill">${escapeHtml(hintLabel)}</span>
            <span class="floating-facebook-medallion">
              <img src="${escapeHtml(logoSrc)}" alt="${escapeHtml(s.brandName || "THE ONE")}">
              ${fbBadgeSvg}
            </span>
          </button>`;
      }
    }

    const adminBar = document.getElementById("admin-session-bar");
    const adminEntryBtn = document.getElementById("admin-entry-btn");
    if (adminBar) adminBar.hidden = !state.isAdmin;
    if (adminEntryBtn) {
      adminEntryBtn.innerHTML = state.isAdmin
        ? `<span>${escapeHtml(t("utility.adminOpen"))}</span>`
        : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg><span>${escapeHtml(t("utility.adminLogin"))}</span>`;
    }

    const visibleMenus = Object.assign({
      gallery: true,
      galleryPopup: false,
      coursePopup: false,
      announcement: false,
      about: true,
      courses: true,
      schedule: true,
      services: true,
      assessment: true,
      laws: true,
      instructors: true,
      projects: true,
      inhouse: true,
      contact: true,
      headerRegister: true,
      memberAuth: true,
      heroLicenses: true,
      floatingFacebook: true
    }, rawSettings.visibleMenus || {});

    if (annBar) annBar.hidden = visibleMenus.announcement !== true || !s.announcementEnabled || !s.announcementText;

    document.querySelectorAll("[data-menu-key]").forEach((el) => {
      const key = el.dataset.menuKey;
      el.hidden = visibleMenus[key] === false;
    });
    document.querySelectorAll("[data-menu-section]").forEach((el) => {
      const key = el.dataset.menuSection;
      el.hidden = visibleMenus[key] === false;
    });
    if (heroLicensesWrap) {
      heroLicensesWrap.hidden = licenses.length === 0 || visibleMenus.heroLicenses === false;
    }
    const standardsBand = document.getElementById("standards-band");
    if (standardsBand) {
      standardsBand.hidden = licenses.length === 0 || visibleMenus.heroLicenses === false;
    }
    const knowledgeDropdown = document.getElementById("knowledge-nav-dropdown");
    if (knowledgeDropdown) {
      knowledgeDropdown.hidden =
        visibleMenus.assessment === false &&
        visibleMenus.laws === false &&
        visibleMenus.instructors === false;
    }
    const coursePopupDlg = document.getElementById("welcome-course-popup-dialog");
    if (coursePopupDlg && coursePopupDlg.open) {
      renderCoursePromoPopup(db, state);
    }
  }

  function renderCategoryTabs(db, state) {
    const bar = document.getElementById("category-filter-bar");
    if (!bar) return;
    const visibleCourses = state.isAdmin
      ? db.courses
      : db.courses.filter((c) => c.active !== false);

    const sortedCats = db.categories.slice().sort((a, b) => (a.order || 99) - (b.order || 99));
    const tabs = [
      `<button type="button" role="tab" aria-selected="${state.selectedCategory === "ALL"}" class="cat-tab ${state.selectedCategory === "ALL" ? "is-active" : ""}" data-category="ALL">${escapeHtml(t("courses.all"))} (${visibleCourses.length})</button>`
    ];

    sortedCats.forEach((rawCat) => {
      const cat = i18n() ? i18n().localizeCategory(rawCat) : rawCat;
      const count = visibleCourses.filter((c) => c.categoryId === cat.id).length;
      const active = state.selectedCategory === cat.id;
      tabs.push(`
        <button type="button" role="tab" aria-selected="${active}" class="cat-tab ${active ? "is-active" : ""}" data-category="${escapeHtml(cat.id)}">
          <span class="cat-dot" style="background:${escapeHtml(cat.color || "#273142")}"></span>
          <span>${escapeHtml(cat.name)} (${count})</span>
        </button>
      `);
    });

    bar.innerHTML = tabs.join("");
  }

  function renderCourseGrid(db, state) {
    const grid = document.getElementById("courses-grid");
    const countEl = document.getElementById("course-result-count");
    if (!grid || !countEl) return;
    const q = (state.searchQuery || "").trim().toLowerCase();

    const filtered = db.courses.filter((rawCourse) => {
      const course = i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
      if (!state.isAdmin && rawCourse.active === false) return false;
      if (state.selectedCategory !== "ALL" && rawCourse.categoryId !== state.selectedCategory) return false;
      if (state.selectedFormat !== "ALL" && !(rawCourse.formats || []).includes(state.selectedFormat)) return false;
      if (q) {
        const haystack = [
          rawCourse.code,
          rawCourse.title,
          rawCourse.summary,
          rawCourse.legalRef,
          rawCourse.targetAudience,
          course.title,
          course.summary
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    countEl.textContent = t("courses.foundCount", { n: filtered.length });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <p>${escapeHtml(t("courses.empty"))}</p>
          <button type="button" class="btn btn-outline btn-sm" data-action="reset-course-filters">${escapeHtml(t("courses.resetFilter"))}</button>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((rawCourse) => {
        const course = i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
        const rawCat = db.categories.find((c) => c.id === course.categoryId);
        const cat = rawCat && i18n() ? i18n().localizeCategory(rawCat) : rawCat;
        const catColor = (cat && cat.color) || "#273142";
        const nextRound = db.schedules
          .filter((s) => s.courseId === course.id && s.status !== "closed" && s.status !== "full")
          .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];

        const formatBadges = (course.formats || [])
          .map((fmt) => `<span class="badge badge-subtle">${escapeHtml(fmt)}</span>`)
          .join("");

        const hiddenBadge = rawCourse.active === false ? `<span class="badge badge-danger">${escapeHtml(t("courses.hidden"))}</span>` : "";

        const coverSrc = getCoursePopupCoverUrl(rawCourse, course);
        const photoHtml = `
          <div class="course-card-media course-card-media--photo">
            <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(course.title)}" width="1200" height="670" loading="lazy" decoding="async" referrerpolicy="no-referrer">
          </div>`;

        const locDisplay = nextRound
          ? (i18n() && i18n().localizeText ? i18n().localizeText(nextRound.province) : nextRound.province)
          : "";
        return `
          <article class="course-card ${course.featured ? "course-card--featured" : ""}" style="--cat-color:${escapeHtml(catColor)}">
            ${photoHtml}
            <div class="course-card-body">
              <div class="course-card-top">
                <div class="course-headband-left">
                  <span class="course-code-pill">${escapeHtml(course.code)}</span>
                  <span class="cat-dot" style="background:${escapeHtml(catColor)}" aria-hidden="true"></span>
                  <span class="course-cat-label">${escapeHtml(cat ? cat.name : "")}</span>
                </div>
                <div class="course-card-tags">
                  ${course.featured ? `<span class="course-featured-flag">${escapeHtml(t("courses.featured"))}</span>` : ""}
                  ${formatBadges}
                  ${hiddenBadge}
                </div>
              </div>

              <h3 class="course-card-title"><a class="course-card-title-link" href="${escapeHtml(getCoursePageUrl(rawCourse))}">${escapeHtml(course.title)}</a></h3>
              <p class="course-card-summary">${escapeHtml(course.summary)}</p>

              ${
                nextRound
                  ? `<div class="course-card-next-round">
                       <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                         <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                         <line x1="16" y1="2" x2="16" y2="6"></line>
                         <line x1="8" y1="2" x2="8" y2="6"></line>
                         <line x1="3" y1="10" x2="21" y2="10"></line>
                       </svg>
                       <span>${escapeHtml(t("courses.nextRound", { date: formatThaiDateRange(nextRound.startDate, nextRound.endDate), province: locDisplay }))}</span>
                     </div>`
                  : ""
              }

              <div class="course-card-footer">
                <div class="course-meta-inline">
                  <div class="course-meta-pill">
                    <span>${escapeHtml(t("courses.durationLabel"))}</span>
                    <strong>${escapeHtml(course.duration)}</strong>
                  </div>
                  <div class="course-meta-pill">
                    <span>${escapeHtml(t("courses.publicFeeLabel"))}</span>
                    <strong>${renderCoursePriceLinkHtml(db)}</strong>
                  </div>
                </div>

                <div class="course-card-actions">
                  <button type="button" class="btn btn-outline btn-sm" data-action="view-course" data-course-id="${escapeHtml(course.id)}">${escapeHtml(t("courses.detailBtn"))}</button>
                  <button type="button" class="btn btn-accent btn-sm" data-action="register-course" data-course-id="${escapeHtml(course.id)}">${escapeHtml(t("courses.registerBtn"))}</button>
                </div>
                <div class="course-card-seo-row">
                  <a class="course-card-url-link" href="${escapeHtml(getCoursePageUrl(rawCourse))}">${escapeHtml(t("courses.openCoursePage", { code: course.code }))}</a>
                </div>
              </div>

              ${
                state.isAdmin
                  ? `<div class="course-card-admin-strip">
                       <button type="button" class="btn btn-navy btn-sm flex-1" data-action="admin-edit-course" data-course-id="${escapeHtml(course.id)}">${escapeHtml(t("courses.adminEdit"))}</button>
                       <button type="button" class="btn btn-outline btn-sm" data-action="admin-toggle-course" data-course-id="${escapeHtml(course.id)}">${escapeHtml(rawCourse.active === false ? t("courses.adminShow") : t("courses.adminHide"))}</button>
                     </div>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderSchedules(db, state) {
    const s = getLocalizedSettings(db);
    const schBanner = (s.pageBanners && s.pageBanners.schedule) || {
      titleTh: t("schedule.breadcrumb"),
      titleEn: "Training Schedule",
      subtitle: t("schedule.subtitle"),
      imageUrl: "assets/schedule-banner.jpg"
    };
    renderPageBanner("schedule-banner-slot", schBanner, `<span aria-hidden="true">›</span><span>${escapeHtml(t("schedule.breadcrumb"))}</span>`);

    const courseSelect = document.getElementById("schedule-course-filter");
    const monthSelect = document.getElementById("schedule-month-filter");
    const provinceSelect = document.getElementById("schedule-province-filter");
    const tbody = document.getElementById("schedule-table-body");
    const emptyEl = document.getElementById("schedule-empty");
    if (!tbody || !monthSelect || !provinceSelect) return;
    const paginationInfo = document.getElementById("schedule-pagination-info");
    const paginationBar = document.getElementById("schedule-pagination");
    const modeHeading = document.getElementById("schedule-mode-heading");

    if (courseSelect) {
      const activeCourses = (db.courses || []).filter((c) => c.active !== false);
      courseSelect.innerHTML = `<option value="ALL">${escapeHtml(t("schedule.allCourses"))}</option>` +
        activeCourses.map((rawC) => {
          const c = i18n() ? i18n().localizeCourse(rawC) : rawC;
          return `<option value="${escapeHtml(c.id)}" ${state.scheduleCourse === c.id ? "selected" : ""}>${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`;
        }).join("");
    }

    const months = Array.from(new Set(db.schedules.map((sc) => (sc.startDate || "").slice(0, 7)).filter(Boolean))).sort();
    const provinces = Array.from(new Set(db.schedules.map((sc) => sc.province).filter(Boolean))).sort();

    monthSelect.innerHTML = `<option value="ALL">${escapeHtml(t("schedule.allMonths"))}</option>` +
      months.map((m) => `<option value="${escapeHtml(m)}" ${state.scheduleMonth === m ? "selected" : ""}>${escapeHtml(formatMonthKeyLabel(m))}</option>`).join("");

    provinceSelect.innerHTML = `<option value="ALL">${escapeHtml(t("schedule.allLocations"))}</option>` +
      provinces.map((p) => {
        const pLabel = i18n() && i18n().localizeText ? i18n().localizeText(p) : p;
        return `<option value="${escapeHtml(p)}" ${state.scheduleProvince === p ? "selected" : ""}>${escapeHtml(pLabel)}</option>`;
      }).join("");

    const fmtFilter = state.scheduleFormat || "ALL";
    if (modeHeading) {
      const modeMap = {
        ALL: t("schedule.titleAll"),
        Public: t("schedule.titlePublic"),
        "In-House": t("schedule.titleInhouse"),
        Online: t("schedule.titleOnline")
      };
      modeHeading.textContent = modeMap[fmtFilter] || t("schedule.title");
    }
    document.querySelectorAll("#schedule-format-tabs [data-sch-format]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.schFormat === fmtFilter);
    });

    const filtered = db.schedules
      .filter((sch) => {
        if (state.scheduleCourse && state.scheduleCourse !== "ALL" && sch.courseId !== state.scheduleCourse) return false;
        if (state.scheduleMonth !== "ALL" && !(sch.startDate || "").startsWith(state.scheduleMonth)) return false;
        if (state.scheduleProvince !== "ALL" && sch.province !== state.scheduleProvince) return false;
        if (fmtFilter !== "ALL") {
          const fmt = String(sch.format || "Public");
          if (fmtFilter === "Online" && !/online|zoom/i.test(fmt)) return false;
          else if (fmtFilter !== "Online" && fmt !== fmtFilter) return false;
        }
        return true;
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));

    if (filtered.length === 0) {
      tbody.innerHTML = "";
      emptyEl.hidden = false;
      if (paginationInfo) paginationInfo.textContent = t("schedule.showingZero");
      if (paginationBar) paginationBar.innerHTML = "";
      return;
    }

    emptyEl.hidden = true;
    const perPage = 8;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const currentPage = Math.min(Math.max(1, Number(state.schedulePage || 1)), totalPages);
    state.schedulePage = currentPage;
    const startIdx = (currentPage - 1) * perPage;
    const pageItems = filtered.slice(startIdx, startIdx + perPage);

    if (paginationInfo) {
      paginationInfo.textContent = t("schedule.showingRange", {
        start: startIdx + 1,
        end: Math.min(startIdx + pageItems.length, filtered.length),
        total: filtered.length
      });
    }
    if (paginationBar) {
      if (totalPages <= 1) {
        paginationBar.innerHTML = `<span class="page-btn is-active">1</span>`;
      } else {
        const btns = [`<button type="button" class="page-btn" data-action="schedule-page" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>‹</button>`];
        for (let p = 1; p <= totalPages; p += 1) {
          btns.push(`<button type="button" class="page-btn ${p === currentPage ? "is-active" : ""}" data-action="schedule-page" data-page="${p}">${p}</button>`);
        }
        btns.push(`<button type="button" class="page-btn" data-action="schedule-page" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>›</button>`);
        paginationBar.innerHTML = btns.join("");
      }
    }

    tbody.innerHTML = pageItems
      .map((rawSch, idx) => {
        const sch = i18n() && i18n().localizeSchedule ? i18n().localizeSchedule(rawSch) : rawSch;
        const rawCourse = db.courses.find((c) => c.id === sch.courseId);
        const course = rawCourse && i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
        const statusMeta = getScheduleStatusMeta(sch);
        const isDisabled = sch.status === "full" || sch.status === "closed" || Number(sch.seatsLeft) <= 0;
        const rowNum = startIdx + idx + 1;
        const fmtLabel = /online|zoom/i.test(String(sch.format || "")) ? "Online" : (sch.format || "Onsite");

        return `
          <tr>
            <td data-label="${escapeHtml(t("schedule.colNo"))}" class="tabular-nums">${rowNum}</td>
            <td data-label="${escapeHtml(t("schedule.colCourse"))}">
              <a href="course-detail.html?id=${escapeHtml(sch.courseId)}" class="table-course-link">
                <strong>${escapeHtml(course ? course.title : t("reg.course"))}</strong>
              </a>
              <small class="muted-sub">${escapeHtml(course ? course.code : "")}${course ? ` • ${renderCoursePriceLinkHtml(db, "course-price-line-link--inline")}` : ""}</small>
            </td>
            <td data-label="${escapeHtml(t("schedule.colDuration"))}">${escapeHtml(course ? course.duration : "-")}</td>
            <td data-label="${escapeHtml(t("schedule.colDate"))}">
              <strong class="tabular-nums">${escapeHtml(formatThaiDateRange(sch.startDate, sch.endDate))}</strong><br>
              <small class="muted-sub">${escapeHtml(sch.timeRange || "09:00 - 16:00")}</small>
            </td>
            <td data-label="${escapeHtml(t("schedule.colFormat"))}"><span class="table-format-pill">${escapeHtml(fmtLabel)}</span></td>
            <td data-label="${escapeHtml(t("schedule.colLocation"))}">
              <strong>${escapeHtml(sch.province || "-")}</strong><br>
              <small class="muted-sub">${escapeHtml(sch.location || "")}</small>
            </td>
            <td data-label="${escapeHtml(t("schedule.colStatus"))}">
              <span class="${statusMeta.cls}">${statusMeta.label}</span>
              <small class="muted-sub">${escapeHtml(t("schedule.seatsLeftShort", { left: Number(sch.seatsLeft), cap: Number(sch.capacity) }))}</small>
            </td>
            <td data-label="${escapeHtml(t("schedule.colAction"))}">
              <button type="button" class="schedule-row-cta ${isDisabled ? "is-disabled" : ""}" ${isDisabled ? "disabled" : ""} data-action="register-schedule" data-schedule-id="${escapeHtml(sch.id)}" data-course-id="${escapeHtml(sch.courseId)}" title="${escapeHtml(isDisabled ? t("schedule.statusFull") : t("courses.registerBtn"))}">
                ${isDisabled ? "×" : "›"}
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function openCourseDetailModal(db, courseId) {
    const rawCourse = db.courses.find((c) => c.id === courseId);
    if (!rawCourse) return;
    const course = i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
    const rawCat = db.categories.find((c) => c.id === course.categoryId);
    const cat = rawCat && i18n() ? i18n().localizeCategory(rawCat) : rawCat;

    document.getElementById("detail-course-badge").textContent = `${course.code} • ${cat ? cat.name : ""}`;
    document.getElementById("detail-course-title").textContent = course.title;

    const matchingSchedules = db.schedules
      .filter((s) => s.courseId === course.id && s.status !== "closed")
      .sort((a, b) => a.startDate.localeCompare(b.startDate));

    const syllabusHtml = (course.syllabus || [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");
    const deliverablesHtml = (course.deliverables || [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");

    const schedulesHtml = matchingSchedules.length
      ? `<ul class="upcoming-mini-list">
           ${matchingSchedules
             .map((rawSch) => {
               const sch = i18n() && i18n().localizeSchedule ? i18n().localizeSchedule(rawSch) : rawSch;
               const st = getScheduleStatusMeta(sch);
               return `
                 <li class="upcoming-mini-item">
                   <div>
                     <span class="upcoming-mini-date">${escapeHtml(formatThaiDateRange(sch.startDate, sch.endDate))} (${escapeHtml(sch.timeRange)})</span>
                     <span class="upcoming-mini-title">${escapeHtml(sch.location)}</span>
                     <span class="upcoming-mini-meta">${escapeHtml(t("hero.seatsLeft", { n: Number(sch.seatsLeft) }))} • <span class="${st.cls}">${st.label}</span></span>
                   </div>
                   <button type="button" class="btn btn-sm btn-accent" data-action="register-schedule-from-detail" data-schedule-id="${escapeHtml(sch.id)}" data-course-id="${escapeHtml(course.id)}">${escapeHtml(t("detail.bookRound"))}</button>
                 </li>`;
             })
             .join("")}
         </ul>`
      : `<p class="muted-sub no-margin">${escapeHtml(t("detail.noOpenRounds"))}</p>`;

    const courseMediaHtml = `<div class="detail-course-cover"><img src="${escapeHtml(getCoursePopupCoverUrl(rawCourse, course))}" alt="${escapeHtml(course.title)}" width="1200" height="670" decoding="async" referrerpolicy="no-referrer"></div>`;

    document.getElementById("course-detail-body").innerHTML = `
      <div class="detail-grid">
        ${courseMediaHtml}
        <p class="no-margin">${escapeHtml(course.summary)}</p>
        <div class="detail-info-cards">
          <div class="detail-info-box"><span>${escapeHtml(t("detail.duration"))}</span><strong>${escapeHtml(course.duration)}</strong></div>
          <div class="detail-info-box"><span>${escapeHtml(t("detail.publicPrice"))}</span><strong>${renderCoursePriceLinkHtml(db)}</strong></div>
          <div class="detail-info-box"><span>${escapeHtml(t("detail.inhouseFormat"))}</span><strong>${renderCoursePriceLinkHtml(db)}</strong></div>
        </div>
        <div class="detail-section">
          <h3>${escapeHtml(t("detail.legalRef"))}</h3>
          <p class="no-margin">${escapeHtml(course.legalRef || "-")}</p>
        </div>
        <div class="detail-section">
          <h3>${escapeHtml(t("detail.audience"))}</h3>
          <p class="no-margin">${escapeHtml(course.targetAudience || "-")}</p>
        </div>
        <div class="detail-section">
          <h3>${escapeHtml(t("detail.syllabus"))}</h3>
          <ul class="detail-list">${syllabusHtml || "<li>-</li>"}</ul>
        </div>
        <div class="detail-section">
          <h3>${escapeHtml(t("detail.deliverables"))}</h3>
          <ul class="detail-list">${deliverablesHtml || `<li>${escapeHtml(t("detail.certificate"))}</li>`}</ul>
        </div>
        <div class="detail-section">
          <h3>${escapeHtml(t("detail.openRounds"))}</h3>
          ${schedulesHtml}
        </div>
        <div class="detail-share-row">
          <a class="btn btn-outline btn-sm detail-share-link" href="${escapeHtml(getCoursePageUrl(rawCourse))}">${escapeHtml(t("detail.openCourseLink"))}</a>
        </div>
      </div>
    `;

    const regBtn = document.getElementById("detail-register-btn");
    regBtn.dataset.courseId = course.id;
    openDialog("course-detail-dialog");
  }

  function populateRegistrationForm(db, options) {
    const opts = options || {};
    const typeSelect = document.getElementById("reg-type");
    const courseSelect = document.getElementById("reg-course");
    const scheduleSelect = document.getElementById("reg-schedule");

    const activeCourses = db.courses.filter((c) => c.active !== false);
    courseSelect.innerHTML = activeCourses
      .map((rawC) => {
        const c = i18n() ? i18n().localizeCourse(rawC) : rawC;
        return `<option value="${escapeHtml(c.id)}">${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`;
      })
      .join("");

    if (opts.type) typeSelect.value = opts.type;
    if (opts.courseId && activeCourses.some((c) => c.id === opts.courseId)) {
      courseSelect.value = opts.courseId;
    }

    function refreshScheduleOptions() {
      const selectedCourseId = courseSelect.value;
      const rounds = db.schedules
        .filter((s) => s.courseId === selectedCourseId && s.status !== "closed" && s.status !== "full")
        .sort((a, b) => a.startDate.localeCompare(b.startDate));

      scheduleSelect.innerHTML =
        `<option value="">${escapeHtml(t("reg.scheduleNone"))}</option>` +
        rounds
          .map((rawS) => {
            const s = i18n() && i18n().localizeSchedule ? i18n().localizeSchedule(rawS) : rawS;
            return `<option value="${escapeHtml(s.id)}">${escapeHtml(formatThaiDateRange(s.startDate, s.endDate))} — ${escapeHtml(s.province)} (${escapeHtml(t("hero.seatsLeft", { n: Number(s.seatsLeft) }))})</option>`;
          })
          .join("");

      if (opts.scheduleId && rounds.some((s) => s.id === opts.scheduleId)) {
        scheduleSelect.value = opts.scheduleId;
      }
      document.getElementById("reg-schedule-wrap").hidden = typeSelect.value === "In-House";
    }

    document.getElementById("reg-notes").value = opts.notes || "";
    document.getElementById("reg-seats").value = opts.seats ? Number(opts.seats) : 1;
    if (opts.currentUser) {
      if (!document.getElementById("reg-fullname").value) document.getElementById("reg-fullname").value = opts.currentUser.fullName || "";
      if (!document.getElementById("reg-company").value) document.getElementById("reg-company").value = opts.currentUser.company || "";
      if (!document.getElementById("reg-phone").value) document.getElementById("reg-phone").value = opts.currentUser.phone || "";
      if (!document.getElementById("reg-email").value) document.getElementById("reg-email").value = opts.currentUser.email || "";
    }

    courseSelect.onchange = refreshScheduleOptions;
    typeSelect.onchange = refreshScheduleOptions;
    refreshScheduleOptions();

    openDialog("registration-dialog");
  }

  function renderLawsSection(db, state) {
    const grid = document.getElementById("laws-grid");
    const countEl = document.getElementById("law-result-count");
    if (!grid || !countEl) return;

    const laws = db.safetyLaws || [];
    const q = (state.lawSearchQuery || "").trim().toLowerCase();
    const catFilter = state.lawCategory || "ALL";

    const filtered = laws.filter((rawLaw) => {
      const law = i18n() ? i18n().localizeLaw(rawLaw) : rawLaw;
      if (catFilter !== "ALL" && rawLaw.category !== catFilter) return false;
      if (q) {
        const hay = [
          rawLaw.code,
          rawLaw.title,
          rawLaw.yearBE,
          rawLaw.category,
          rawLaw.summary,
          rawLaw.keywords,
          law.code,
          law.title,
          law.summary,
          ...(rawLaw.actions || []),
          ...(rawLaw.inspections || [])
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    countEl.textContent = t("laws.foundCount", { n: filtered.length });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <p>${escapeHtml(t("laws.empty"))}</p>
          <button type="button" class="btn btn-outline btn-sm" data-action="reset-law-filters">${escapeHtml(t("laws.showAll"))}</button>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((rawLaw) => {
        const law = i18n() ? i18n().localizeLaw(rawLaw) : rawLaw;
        const linkedCourses = (law.courseIds || [])
          .map((cid) => db.courses.find((c) => c.id === cid))
          .filter(Boolean);

        const actionsList = (law.actions || []).map((a) => `<li>${escapeHtml(a)}</li>`).join("");
        const inspectionsList = (law.inspections || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("");
        const courseButtons = linkedCourses
          .map((rawC) => {
            const c = i18n() ? i18n().localizeCourse(rawC) : rawC;
            return `<button type="button" class="law-course-btn" data-action="view-course" data-course-id="${escapeHtml(c.id)}">${escapeHtml(t("laws.courseChipPrefix"))}${escapeHtml(c.code)} ${escapeHtml(c.title)}</button>`;
          })
          .join("");

        return `
          <article class="law-card law-gazette-row" id="law-card-${escapeHtml(law.id)}">
            <div class="law-gazette-meta">
              <span class="law-code-tag">${escapeHtml(law.code || t("nav.laws"))}</span>
              <span class="badge">${escapeHtml(law.category || "")}</span>
              ${law.yearBE ? `<span class="law-year-label tabular-nums">${escapeHtml(law.yearBE)}</span>` : ""}
            </div>
            <div class="law-gazette-body">
              <h3>${escapeHtml(law.title)}</h3>
              <p class="law-summary">${escapeHtml(law.summary)}</p>
              <div class="law-details-box">
                <div>
                  <strong>${escapeHtml(t("laws.actionsHeading"))}</strong>
                  <ul>${actionsList || "<li>-</li>"}</ul>
                </div>
                <div>
                  <strong>${escapeHtml(t("laws.inspectionsHeading"))}</strong>
                  <ul>${inspectionsList || "<li>-</li>"}</ul>
                </div>
              </div>
              ${courseButtons ? `<div class="law-course-chips">${courseButtons}</div>` : ""}
            </div>
          </article>`;
      })
      .join("");
  }

  function firstInitialChar(str) {
    const chars = Array.from(String(str || "").trim());
    if (!chars.length) return "";
    if (chars.length >= 2 && /^[\u0E40-\u0E44]$/.test(chars[0])) {
      return chars[1];
    }
    return chars[0] || "";
  }

  function getInstructorMonogram(name) {
    const cleaned = String(name || "")
      .replace(/^(อาจารย์|อ\.|ดร\.|ผศ\.|รศ\.|ศ\.|นาย|นาง|นางสาว|Ajarn|Dr\.|Mr\.|Ms\.)\s*/i, "")
      .trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (firstInitialChar(parts[0]) + firstInitialChar(parts[1])).toUpperCase();
    }
    return firstInitialChar(cleaned || "IN").toUpperCase();
  }

  function renderInstructorAvatarMarkup(ins, name) {
    if (ins.photoUrl) {
      return `<img src="${escapeHtml(ins.photoUrl)}" alt="${escapeHtml(name)}" loading="lazy" referrerpolicy="no-referrer">`;
    }
    return `<span class="instructor-monogram" aria-hidden="true">${escapeHtml(getInstructorMonogram(name))}</span>`;
  }

  function renderInstructorsSection(db, state) {
    const grid = document.getElementById("instructors-grid");
    const countEl = document.getElementById("instructor-result-count");
    if (!grid || !countEl) return;

    const list = [...(db.instructors || [])].sort((a, b) => Number(a.order || 999) - Number(b.order || 999));
    const q = (state.instructorSearchQuery || "").trim().toLowerCase();

    const filtered = list.filter((rawIns) => {
      if (!state.isAdmin && rawIns.active === false) return false;
      const ins = i18n() ? i18n().localizeInstructor(rawIns) : rawIns;
      if (q) {
        const linkedTitles = (rawIns.courseIds || [])
          .map((cid) => {
            const rc = db.courses.find((c) => c.id === cid);
            if (!rc) return "";
            const lc = i18n() ? i18n().localizeCourse(rc) : rc;
            return `${rc.code} ${rc.title} ${lc.title}`;
          })
          .join(" ");
        const customSearch = [
          ...(rawIns.customSections || []).map((s) => `${s.title || ""} ${s.content || ""}`),
          ...(ins.customSections || []).map((s) => `${s.title || ""} ${s.content || ""}`)
        ].join(" ");
        const hay = [
          rawIns.name,
          rawIns.title,
          rawIns.licenseNo,
          rawIns.specialty,
          rawIns.bio,
          ins.name,
          ins.title,
          ins.licenseNo,
          ins.specialty,
          ins.bio,
          ...(rawIns.certifications || []),
          customSearch,
          linkedTitles
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    countEl.textContent = t("instructors.foundCount", { n: filtered.length });

    if (filtered.length === 0) {
      grid.innerHTML = q
        ? `
        <div class="empty-state">
          <p>${escapeHtml(t("instructors.empty"))}</p>
          <button type="button" class="btn btn-outline btn-sm" data-action="reset-instructor-filters">${escapeHtml(t("instructors.resetFilter"))}</button>
        </div>`
        : `
        <div class="empty-state">
          <p>${escapeHtml(t("instructors.noData"))}</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((rawIns) => {
        const ins = i18n() ? i18n().localizeInstructor(rawIns) : rawIns;
        const certsPreview = (ins.certifications || [])
          .slice(0, 3)
          .map((cert) => `<span class="instructor-cert-pill">${escapeHtml(cert)}</span>`)
          .join("");
        const topicsPreview = (ins.customSections || [])
          .filter((s) => s && s.title)
          .slice(0, 3)
          .map((s) => `<span class="instructor-topic-pill">+ ${escapeHtml(s.title)}</span>`)
          .join("");
        const courseCount = (rawIns.courseIds || []).filter((cid) => db.courses.some((c) => c.id === cid)).length;
        const expText = rawIns.experienceYears ? t("instructors.expYears", { n: rawIns.experienceYears }) : "";
        const hiddenBadge = rawIns.active === false ? `<span class="badge badge-danger">${escapeHtml(t("instructors.hidden"))}</span>` : "";

        return `
          <article class="instructor-card" id="instructor-card-${escapeHtml(ins.id)}">
            <div class="instructor-card-top">
              <div class="instructor-avatar">${renderInstructorAvatarMarkup(rawIns, ins.name)}</div>
              <div class="instructor-meta">
                <h3 class="instructor-name">${escapeHtml(ins.name)}</h3>
                <p class="instructor-role">${escapeHtml(ins.title || "")}</p>
                ${ins.licenseNo ? `<span class="instructor-license-line">${escapeHtml(ins.licenseNo)}</span>` : ""}
              </div>
            </div>
            <div class="instructor-badges">
              ${expText ? `<span class="badge badge-amber">${escapeHtml(expText)}</span>` : ""}
              ${courseCount ? `<span class="badge badge-subtle">${escapeHtml(t("instructors.coursesTaught"))}: ${courseCount}</span>` : ""}
              ${hiddenBadge}
            </div>
            ${ins.specialty ? `<p class="instructor-specialty">${escapeHtml(ins.specialty)}</p>` : ""}
            ${ins.bio ? `<p class="instructor-bio-snippet">${escapeHtml(ins.bio)}</p>` : ""}
            ${(certsPreview || topicsPreview) ? `<div class="instructor-certs-preview">${topicsPreview}${certsPreview}</div>` : ""}
            <div class="instructor-card-actions">
              <button type="button" class="btn btn-navy btn-sm" data-action="view-instructor" data-instructor-id="${escapeHtml(ins.id)}">${escapeHtml(t("instructors.detailBtn"))}</button>
              ${state.isAdmin ? `<button type="button" class="btn btn-outline btn-sm" data-action="admin-edit-instructor" data-instructor-id="${escapeHtml(ins.id)}">${escapeHtml(t("instructors.adminEdit"))}</button>` : ""}
            </div>
          </article>`;
      })
      .join("");
  }

  function openInstructorDetailModal(db, instructorId) {
    const rawIns = (db.instructors || []).find((item) => item.id === instructorId);
    if (!rawIns) return;
    const ins = i18n() ? i18n().localizeInstructor(rawIns) : rawIns;

    document.getElementById("detail-instructor-code").textContent = ins.licenseNo || "INSTRUCTOR";
    document.getElementById("detail-instructor-title").textContent = ins.name;

    const certsHtml = (ins.certifications || []).length
      ? `<ul class="instructor-cert-list">${ins.certifications.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>`
      : `<p class="muted-sub">-</p>`;

    const linkedCourses = (rawIns.courseIds || [])
      .map((cid) => db.courses.find((c) => c.id === cid))
      .filter(Boolean);

    const coursesHtml = linkedCourses.length
      ? `<div class="law-course-chips">${linkedCourses
          .map((rawC) => {
            const c = i18n() ? i18n().localizeCourse(rawC) : rawC;
            return `<button type="button" class="law-course-btn" data-action="view-course-from-instructor" data-course-id="${escapeHtml(c.id)}">${escapeHtml(c.code)} — ${escapeHtml(c.title)}</button>`;
          })
          .join("")}</div>`
      : `<p class="muted-sub">-</p>`;

    const expBadge = rawIns.experienceYears
      ? `<span class="badge badge-amber">${escapeHtml(t("instructors.expYears", { n: rawIns.experienceYears }))}</span>`
      : "";

    const renderCustomSectionContent = (rawContent) => {
      const lines = String(rawContent || "")
        .split("\n")
        .map((line) => line.replace(/^[\-\*•]\s*/, "").trim())
        .filter(Boolean);
      if (lines.length > 1) {
        return `<ul class="instructor-cert-list">${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>`;
      }
      return `<p style="margin:0;line-height:1.65;color:var(--color-navy)">${escapeHtml(lines[0] || "-")}</p>`;
    };

    const customSectionsList = (ins.customSections || []).filter((s) => s && (s.title || s.content));
    const customSectionsHtml = customSectionsList.length
      ? `<div class="detail-grid" style="margin-top:1rem">${customSectionsList
          .map(
            (sec) => `
              <div class="detail-section">
                <h3>${escapeHtml(sec.title || "-")}</h3>
                ${renderCustomSectionContent(sec.content)}
              </div>`
          )
          .join("")}</div>`
      : "";

    document.getElementById("instructor-detail-body").innerHTML = `
      <div class="instructor-detail-hero">
        <div class="instructor-avatar">${renderInstructorAvatarMarkup(rawIns, ins.name)}</div>
        <div>
          <h3 style="margin:0 0 0.25rem;color:var(--color-navy)">${escapeHtml(ins.name)}</h3>
          <p style="margin:0 0 0.45rem;font-weight:600;color:var(--color-accent)">${escapeHtml(ins.title || "")}</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.4rem">
            ${expBadge}
            ${ins.specialty ? `<span class="badge badge-subtle">${escapeHtml(ins.specialty)}</span>` : ""}
          </div>
        </div>
      </div>

      <div class="detail-grid">
        <div class="detail-section">
          <h3>${escapeHtml(t("instructors.bioHeading"))}</h3>
          <p style="margin:0;line-height:1.65;color:var(--color-navy)">${escapeHtml(ins.bio || "-")}</p>
        </div>
        <div class="detail-section">
          <h3>${escapeHtml(t("instructors.certHeading"))}</h3>
          ${certsHtml}
        </div>
      </div>

      ${customSectionsHtml}

      <div class="detail-section" style="margin-top:1rem">
        <h3>${escapeHtml(t("instructors.coursesHeading"))}</h3>
        ${coursesHtml}
      </div>
    `;

    openDialog("instructor-detail-dialog");
  }

  function renderQuizFactors(db, state) {
    const grid = document.getElementById("quiz-factors-grid");
    if (!grid) return;
    const factors = db.complianceFactors || [];
    const selected = state.quizSelectedFactors || new Set();

    grid.innerHTML = factors
      .map((rawF) => {
        const f = i18n() ? i18n().localizeFactor(rawF) : rawF;
        const checked = selected.has(f.id);
        return `
          <label class="factor-option ${checked ? "is-checked" : ""}">
            <input type="checkbox" name="quizFactor" value="${escapeHtml(f.id)}" ${checked ? "checked" : ""}>
            <div>
              <strong>${escapeHtml(f.label)}</strong>
              <span>${escapeHtml(f.description || "")}</span>
            </div>
          </label>`;
      })
      .join("");
  }

  function evaluateFactoryAssessment(db, state) {
    const businessType = String(state.quizBusinessType || "2");
    const headcount = Number(state.quizHeadcount || 30);
    const selectedFactors = (db.complianceFactors || []).filter((f) =>
      (state.quizSelectedFactors || new Set()).has(f.id)
    );

    const lawsMap = new Map();
    const actionsSet = new Set();
    const courseIdsSet = new Set();
    const extraCoursesSet = new Set();
    const inspectionsSet = new Set();

    function addLawById(id) {
      const found = (db.safetyLaws || []).find((l) => l.id === id);
      if (found) lawsMap.set(found.id, found);
    }

    addLawById("law-osh-act-2554");
    addLawById("law-jorpor-2565");

    const needsPositionalJorPor =
      (businessType === "1" && headcount >= 2) ||
      (businessType === "2" && headcount >= 2) ||
      (businessType === "3" && headcount >= 20);

    if (needsPositionalJorPor) {
      actionsSet.add(t("quiz.actPositional"));
      courseIdsSet.add("crs-jorpor-sup");
      courseIdsSet.add("crs-jorpor-mgmt");
      inspectionsSet.add(t("quiz.inspPositional"));
    } else {
      actionsSet.add(t("quiz.actSched3Low"));
    }

    if (businessType === "1" && headcount >= 2) {
      actionsSet.add(t("quiz.actSched1Pro"));
      extraCoursesSet.add(t("quiz.extraSched1Pro"));
    } else if (businessType === "2") {
      if (headcount >= 20 && headcount <= 49) {
        actionsSet.add(t("quiz.actSched2Tech"));
        if (db.courses.some((c) => c.id === "crs-jorpor-tech")) courseIdsSet.add("crs-jorpor-tech");
        else extraCoursesSet.add(t("quiz.extraSched2Tech"));
      } else if (headcount >= 50 && headcount <= 99) {
        actionsSet.add(t("quiz.actSched2TechAdv"));
        if (db.courses.some((c) => c.id === "crs-jorpor-tech-adv")) courseIdsSet.add("crs-jorpor-tech-adv");
        else extraCoursesSet.add(t("quiz.extraSched2TechAdv"));
      } else if (headcount >= 100) {
        actionsSet.add(t("quiz.actSched2Pro"));
        extraCoursesSet.add(t("quiz.extraSched2Pro"));
      }
    }

    if (headcount >= 50) {
      const kpoCount = headcount >= 500 ? 11 : (headcount >= 100 ? 7 : 5);
      actionsSet.add(t("quiz.actKpo", { n: kpoCount }));
      courseIdsSet.add("crs-kpo");
      inspectionsSet.add(t("quiz.inspKpo"));
    }

    selectedFactors.forEach((rawFactor) => {
      const factor = i18n() ? i18n().localizeFactor(rawFactor) : rawFactor;
      (rawFactor.lawIds || []).forEach(addLawById);
      (factor.actions || []).forEach((a) => actionsSet.add(a));
      (rawFactor.courseIds || []).forEach((cid) => courseIdsSet.add(cid));
      (factor.inspections || []).forEach((ins) => inspectionsSet.add(ins));
    });

    const courses = Array.from(courseIdsSet)
      .map((cid) => db.courses.find((c) => c.id === cid))
      .filter(Boolean);

    return {
      businessType,
      headcount,
      selectedFactors,
      laws: Array.from(lawsMap.values()),
      actions: Array.from(actionsSet),
      courses,
      extraCourses: Array.from(extraCoursesSet),
      inspections: Array.from(inspectionsSet)
    };
  }

  function renderAssessmentResults(db, state) {
    const panel = document.getElementById("assessment-results-panel");
    if (!panel) return;

    const res = evaluateFactoryAssessment(db, state);
    const bizNames = {
      "1": t("quiz.biz1"),
      "2": t("quiz.biz2"),
      "3": t("quiz.biz3")
    };
    const hcLabels = {
      "1": t("quiz.hc1"),
      "10": t("quiz.hc10"),
      "30": t("quiz.hc30"),
      "70": t("quiz.hc70"),
      "200": t("quiz.hc200"),
      "600": t("quiz.hc600")
    };

    if (!state.currentUser) {
      panel.innerHTML = `
        <div class="assessment-gate-box">
          <div>
            <span class="badge badge-amber">${escapeHtml(t("quiz.gateBadge"))}</span>
            <h3>${escapeHtml(t("quiz.gateTitle", { biz: bizNames[res.businessType] || "", hc: hcLabels[String(res.headcount)] || "" }))}</h3>
            <p class="assessment-gate-desc">${escapeHtml(t("quiz.gateDesc"))}</p>
          </div>

          <div class="assessment-gate-preview">
            <div class="gate-stat-pill"><strong>${escapeHtml(t("quiz.unitLaws", { n: res.laws.length }))}</strong><span>${escapeHtml(t("quiz.gateLaws"))}</span></div>
            <div class="gate-stat-pill"><strong>${escapeHtml(t("quiz.unitItems", { n: res.actions.length }))}</strong><span>${escapeHtml(t("quiz.gateActions"))}</span></div>
            <div class="gate-stat-pill"><strong>${escapeHtml(t("quiz.unitCourses", { n: res.courses.length + res.extraCourses.length }))}</strong><span>${escapeHtml(t("quiz.gateCourses"))}</span></div>
            <div class="gate-stat-pill"><strong>${escapeHtml(t("quiz.unitItems", { n: res.inspections.length }))}</strong><span>${escapeHtml(t("quiz.gateInspections"))}</span></div>
          </div>

          <div class="inline-actions">
            <button type="button" class="btn btn-accent" data-action="open-member-auth" data-mode="register" data-after="unlock-assessment">${escapeHtml(t("quiz.unlockBtn"))}</button>
            <button type="button" class="btn btn-navy" data-action="open-member-auth" data-mode="login" data-after="unlock-assessment">${escapeHtml(t("quiz.loginUnlockBtn"))}</button>
          </div>
        </div>
      `;
      return;
    }

    const lawsHtml = res.laws
      .map((rawL) => {
        const l = i18n() ? i18n().localizeLaw(rawL) : rawL;
        return `
          <li>
            <strong>${escapeHtml(l.code)}</strong> — ${escapeHtml(l.title)}
            <a href="#law-card-${escapeHtml(l.id)}" class="link-subtle result-law-link">[${escapeHtml(t("quiz.viewLaw"))}]</a>
          </li>`;
      })
      .join("");

    const actionsHtml = res.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join("");
    const inspectionsHtml = res.inspections.map((i) => `<li>${escapeHtml(i)}</li>`).join("");

    const coursesHtml =
      res.courses
        .map((rawC) => {
          const c = i18n() ? i18n().localizeCourse(rawC) : rawC;
          return `
          <li class="result-course-item">
            <div>
              <strong>${escapeHtml(c.code)} — ${escapeHtml(c.title)}</strong>
              <small>${escapeHtml(c.duration)} • ${renderCoursePriceLinkHtml(db, "course-price-line-link--inline")}</small>
            </div>
            <div class="inline-actions-compact no-print">
              <button type="button" class="btn btn-outline btn-sm" data-action="view-course" data-course-id="${escapeHtml(c.id)}">${escapeHtml(t("quiz.viewCourse"))}</button>
              <button type="button" class="btn btn-accent btn-sm" data-action="register-course" data-course-id="${escapeHtml(c.id)}">${escapeHtml(t("courses.registerBtn"))}</button>
            </div>
          </li>`;
        })
        .join("") +
      res.extraCourses
        .map(
          (txt) => `
          <li class="result-course-item">
            <div>
              <strong>${escapeHtml(txt)}</strong>
              <small>${escapeHtml(t("quiz.specialRoleNote"))}</small>
            </div>
          </li>`
        )
        .join("");

    panel.innerHTML = `
      <div class="results-header">
        <div>
          <h3>${escapeHtml(t("quiz.resTitle"))}</h3>
          <p>${escapeHtml(t("quiz.resSubtitle", { biz: bizNames[res.businessType] || "", hc: hcLabels[String(res.headcount)] || String(res.headcount), n: res.selectedFactors.length }))}</p>
        </div>
        <div class="inline-actions no-print">
          <button type="button" class="btn btn-outline btn-sm" data-action="print-assessment">${escapeHtml(t("quiz.printBtn"))}</button>
          <button type="button" class="btn btn-accent btn-sm" data-action="quote-from-assessment">${escapeHtml(t("quiz.quoteBtn"))}</button>
        </div>
      </div>

      <div class="results-four-grid">
        <div class="result-pillar">
          <h4>${escapeHtml(t("quiz.p1Title"))} <span class="badge">${escapeHtml(t("quiz.unitLaws", { n: res.laws.length }))}</span></h4>
          <ul class="result-list">${lawsHtml}</ul>
        </div>

        <div class="result-pillar">
          <h4>${escapeHtml(t("quiz.p2Title"))} <span class="badge">${escapeHtml(t("quiz.unitItems", { n: res.actions.length }))}</span></h4>
          <ul class="result-list">${actionsHtml}</ul>
        </div>

        <div class="result-pillar">
          <h4>${escapeHtml(t("quiz.p3Title"))} <span class="badge badge-teal">${escapeHtml(t("quiz.unitCourses", { n: res.courses.length + res.extraCourses.length }))}</span></h4>
          <ul class="result-course-list">${coursesHtml}</ul>
        </div>

        <div class="result-pillar">
          <h4>${escapeHtml(t("quiz.p4Title"))} <span class="badge badge-amber">${escapeHtml(t("quiz.unitItems", { n: res.inspections.length }))}</span></h4>
          <ul class="result-list">${inspectionsHtml}</ul>
        </div>
      </div>
    `;
  }

  function getActiveGallerySlides(db) {
    return (db.trainingGallery || [])
      .filter((item) => item && item.active !== false && item.imageUrl)
      .slice()
      .sort((a, b) => Number(a.order || 999) - Number(b.order || 999))
      .map((item) => (i18n() && i18n().localizeGallerySlide ? i18n().localizeGallerySlide(item) : item));
  }

  function formatCounter(idx, total) {
    if (!total) return "00 / 00";
    return `${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  }

  function formatSlideDateLabel(rawLabel) {
    const clean = String(rawLabel || "").trim();
    if (!clean) return "";
    if (/^\d{4}-\d{2}-\d{2}(T|$)/.test(clean)) {
      const d = new Date(clean);
      if (!Number.isNaN(d.getTime())) {
        const bkk = new Date(d.getTime() + 7 * 60 * 60 * 1000);
        const rawYear = bkk.getUTCFullYear();
        const lang = i18n() ? i18n().getLang() : "th";
        if (lang === "zh") return `${rawYear}年${bkk.getUTCMonth() + 1}月`;
        if (lang === "en") return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][bkk.getUTCMonth()] || ""} ${rawYear}`;
        const beYear = rawYear >= 2400 ? rawYear : rawYear + 543;
        const mShort = THAI_MONTHS_SHORT[bkk.getUTCMonth()] || String(bkk.getUTCMonth() + 1);
        return `${mShort} ${beYear}`;
      }
    }
    return i18n() && i18n().localizeDateLabel ? i18n().localizeDateLabel(clean) : clean;
  }

  function renderTrainingGallery(db, state) {
    const root = document.getElementById("training-slider-root");
    const counterEl = document.getElementById("gallery-slide-counter");
    const manageBtn = document.getElementById("gallery-admin-manage-btn");
    if (!root) return;

    if (manageBtn) {
      manageBtn.hidden = !state.isAdmin;
      manageBtn.textContent = t("gallery.manage");
    }

    const slides = getActiveGallerySlides(db);
    if (slides.length === 0) {
      state.galleryIndex = 0;
      if (counterEl) counterEl.textContent = "00 / 00";
      root.innerHTML = `<div class="gallery-empty-card"><p class="no-margin">${escapeHtml(t("gallery.empty"))}</p></div>`;
      return;
    }

    if (state.galleryIndex >= slides.length || state.galleryIndex < 0) {
      state.galleryIndex = 0;
    }
    const currentIdx = state.galleryIndex;
    if (counterEl) counterEl.textContent = formatCounter(currentIdx, slides.length);

    const slidesHtml = slides
      .map((slide, idx) => `
        <div class="training-slide" role="group" aria-roledescription="slide" aria-label="${escapeHtml(t("gallery.photoN", { n: idx + 1, total: slides.length }))}">
          <img
            class="training-slide-img"
            src="${escapeHtml(resolveOptimizedAssetUrl(slide.imageUrl))}"
            alt="${escapeHtml(slide.title || t("gallery.title"))}"
            width="1200"
            height="670"
            loading="${idx === 0 ? "eager" : "lazy"}"
            decoding="async"
            fetchpriority="${idx === 0 ? "high" : "auto"}"
            data-action="open-gallery-lightbox"
            data-slide-index="${idx}"
          >
        </div>`)
      .join("");

    const navControlsHtml = slides.length > 1
      ? `<button type="button" class="slider-nav-btn slider-nav-prev" data-action="gallery-prev" aria-label="Previous">
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
         </button>
         <button type="button" class="slider-nav-btn slider-nav-next" data-action="gallery-next" aria-label="Next">
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
         </button>
         <div class="hero-slider-dots" role="tablist" aria-label="${escapeHtml(t("gallery.selectSlideAria"))}">
           ${slides.map((sItem, i) => `<button type="button" class="hero-slider-dot ${i === currentIdx ? "is-active" : ""}" data-action="gallery-goto" data-slide-index="${i}" aria-label="${escapeHtml(sItem.title || `ภาพที่ ${i + 1}`)}"></button>`).join("")}
         </div>`
      : "";

    root.innerHTML = `
      <div class="training-slider-viewport" role="region" aria-roledescription="carousel" aria-label="${escapeHtml(t("gallery.title"))}" tabindex="0">
        ${navControlsHtml}
        <div id="training-slider-track" class="training-slider-track" style="transform:translateX(-${currentIdx * 100}%)">
          ${slidesHtml}
        </div>
      </div>
    `;
  }

  function syncGalleryLightboxContent(db, state, slides) {
    const dlg = document.getElementById("gallery-lightbox-dialog");
    if (!dlg || !slides.length) return;
    const total = slides.length;
    const idx = ((state.galleryIndex % total) + total) % total;
    const slide = slides[idx];

    const counterEl = document.getElementById("lightbox-counter");
    if (counterEl) counterEl.textContent = formatCounter(idx, total);

    const metaParts = [formatSlideDateLabel(slide.dateLabel), slide.location].filter(Boolean);
    const metaEl = document.getElementById("lightbox-meta");
    if (metaEl) {
      metaEl.textContent = metaParts.length ? metaParts.join(" • ") : t("gallery.photoN", { n: idx + 1, total });
    }
    const titleEl = document.getElementById("lightbox-title");
    if (titleEl) titleEl.textContent = slide.title || t("gallery.title");

    const imgEl = document.getElementById("lightbox-image");
    if (imgEl) {
      imgEl.src = resolveOptimizedAssetUrl(slide.imageUrl);
      imgEl.alt = slide.title || t("gallery.title");
    }
    const captionEl = document.getElementById("lightbox-caption");
    if (captionEl) captionEl.textContent = slide.caption || "";

    const prevBtn = document.getElementById("lightbox-prev-btn");
    const nextBtn = document.getElementById("lightbox-next-btn");
    if (prevBtn) prevBtn.hidden = total <= 1;
    if (nextBtn) nextBtn.hidden = total <= 1;

    const autoBtn = document.getElementById("lightbox-autoplay-btn");
    if (autoBtn) {
      autoBtn.hidden = total <= 1;
      autoBtn.textContent = state.galleryPaused ? t("gallery.play") : t("gallery.pause");
      autoBtn.setAttribute("aria-pressed", String(Boolean(state.galleryPaused)));
    }

    const courseBtn = document.getElementById("lightbox-course-btn");
    const rawCourse = slide.courseId ? db.courses.find((c) => c.id === slide.courseId) : null;
    if (courseBtn) {
      if (rawCourse) {
        const course = i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
        courseBtn.hidden = false;
        courseBtn.dataset.courseId = rawCourse.id;
        courseBtn.textContent = `${t("gallery.viewCourse")} (${course.code})`;
      } else {
        courseBtn.hidden = true;
        delete courseBtn.dataset.courseId;
      }
    }

    const thumbsEl = document.getElementById("lightbox-thumbs");
    if (thumbsEl) {
      thumbsEl.hidden = total <= 1;
      thumbsEl.innerHTML = slides
        .map(
          (item, i) => `
          <button
            type="button"
            role="tab"
            aria-selected="${i === idx}"
            class="gallery-lightbox-thumb ${i === idx ? "is-active" : ""}"
            data-action="lightbox-goto"
            data-slide-index="${i}"
          >
            <img src="${escapeHtml(item.imageUrl)}" alt="" loading="lazy">
            <span>${escapeHtml(item.title || `${i + 1}`)}</span>
          </button>`
        )
        .join("");
    }
  }

  function updateTrainingSliderPosition(db, state) {
    const slides = getActiveGallerySlides(db);
    if (!slides.length) return;
    const total = slides.length;
    state.galleryIndex = ((state.galleryIndex % total) + total) % total;

    const track = document.getElementById("training-slider-track");
    if (track) {
      track.style.transform = `translateX(-${state.galleryIndex * 100}%)`;
    }
    const counterEl = document.getElementById("gallery-slide-counter");
    if (counterEl) {
      counterEl.textContent = formatCounter(state.galleryIndex, total);
    }
    const expandBtn = document.querySelector('#training-slider-root [data-action="open-gallery-lightbox"].slider-pill-btn');
    if (expandBtn) {
      expandBtn.dataset.slideIndex = String(state.galleryIndex);
    }
    document.querySelectorAll("#training-slider-root .hero-slider-dot").forEach((btn, idx) => {
      const active = idx === state.galleryIndex;
      btn.classList.toggle("is-active", active);
    });

    const dlg = document.getElementById("gallery-lightbox-dialog");
    if (dlg && dlg.open) {
      syncGalleryLightboxContent(db, state, slides);
    }
  }

  function openGalleryLightbox(db, state, index) {
    const slides = getActiveGallerySlides(db);
    if (!slides.length) return;
    const total = slides.length;
    const idx = ((Number(index) % total) + total) % total;
    state.galleryIndex = idx;
    updateTrainingSliderPosition(db, state);
    syncGalleryLightboxContent(db, state, slides);
    openDialog("gallery-lightbox-dialog");
  }

  function getCoursePopupList(db, filterMode) {
    const active = ((db && db.courses) || []).filter((c) => c && c.active !== false);
    const featured = active.filter((c) => Boolean(c.featured));
    if (filterMode === "all" || featured.length === 0) {
      return active.slice().sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return featured;
  }

  function getCoursePopupCoverUrl(rawCourse, localizedCourse) {
    const direct = (rawCourse && rawCourse.imageUrl) || (localizedCourse && localizedCourse.imageUrl);
    if (direct && String(direct).trim()) return resolveOptimizedAssetUrl(String(direct).trim());
    const catId = (rawCourse && rawCourse.categoryId) || "";
    const text = [
      (rawCourse && rawCourse.code) || "",
      (rawCourse && rawCourse.title) || "",
      (localizedCourse && localizedCourse.title) || ""
    ].join(" ");
    if (catId === "cat-height" || /สูง|irata|โรย|scaffold|นั่งร้าน|height/i.test(text)) {
      return "assets/training-height.jpg";
    }
    if (catId === "cat-chemical" || /สารเคมี|chemical|ghs|sds/i.test(text)) {
      return "assets/training-chemical.jpg";
    }
    if (/คปอ|committee|kpo/i.test(text)) {
      return "assets/training-kpo.jpg";
    }
    if (catId === "cat-general" || /online|iso|พนักงานใหม่|newemp/i.test(text)) {
      return "assets/training-online.jpg";
    }
    if (catId === "cat-hazard" || catId === "cat-confined" || catId === "cat-electrical" || /ไฟ|เพลิง|ดับเพลิง|เครน|forklift|โฟล์คลิฟ|อับอากาศ|boiler|หม้อน้ำ|fire|crane|confined/i.test(text)) {
      return "assets/training-fire.jpg";
    }
    return "assets/training-classroom.jpg";
  }

  function renderFeaturedCoursesCarousel(db) {
    const track = document.getElementById("featured-courses-track");
    const box = document.getElementById("featured-carousel-section");
    if (!track || !box) return;
    const list = getCoursePopupList(db, "featured");
    if (!list.length) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    track.innerHTML = list
      .map((rawCourse) => {
        const course = i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
        const coverSrc = getCoursePopupCoverUrl(rawCourse, course);
        return `
          <article class="featured-slide-card">
            <a href="${escapeHtml(getCoursePageUrl(rawCourse))}" class="featured-slide-img-wrap">
              <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(course.title)}" width="1200" height="670" loading="lazy" decoding="async" referrerpolicy="no-referrer">
              <span class="course-code-pill featured-slide-code">${escapeHtml(course.code)}</span>
            </a>
            <div class="featured-slide-body">
              <h4 class="featured-slide-title"><a href="#course/${escapeHtml(rawCourse.id)}" data-action="view-course" data-course-id="${escapeHtml(rawCourse.id)}" class="course-card-title-link">${escapeHtml(course.title)}</a></h4>
              <div class="featured-slide-meta">
                <span>⏱ ${escapeHtml(course.duration)}</span>
                <span>${escapeHtml(t("courses.certificateReceived"))}</span>
              </div>
              <div class="featured-slide-actions">
                <button type="button" class="btn btn-outline-gold btn-sm" data-action="view-course" data-course-id="${escapeHtml(rawCourse.id)}">${escapeHtml(t("courses.viewDetailArrow"))}</button>
              </div>
            </div>
          </article>`;
      })
      .join("");
  }

  function renderCoursePromoPopup(db, state) {
    const counterEl = document.getElementById("course-popup-counter");
    const bodyEl = document.getElementById("course-popup-body");
    if (!bodyEl) return;

    const filterMode = state.coursePopupFilter === "all" ? "all" : "featured";
    const list = getCoursePopupList(db, filterMode);
    if (!list.length) {
      if (counterEl) counterEl.textContent = "00 / 00";
      bodyEl.innerHTML = `<div class="empty-state"><p>${escapeHtml(t("courses.empty"))}</p></div>`;
      return;
    }

    const total = list.length;
    const idx = ((Number(state.coursePopupIndex || 0) % total) + total) % total;
    state.coursePopupIndex = idx;

    if (counterEl) {
      counterEl.textContent = formatCounter(idx, total);
    }

    const rawCourse = list[idx];
    const course = i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
    const rawCat = (db.categories || []).find((c) => c.id === rawCourse.categoryId);
    const cat = rawCat && i18n() ? i18n().localizeCategory(rawCat) : rawCat;
    const coverUrl = getCoursePopupCoverUrl(rawCourse, course);
    const nextRound = (db.schedules || [])
      .filter((s) => s.courseId === rawCourse.id && s.status !== "closed" && s.status !== "full")
      .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""))[0];

    const activeCount = ((db && db.courses) || []).filter((c) => c && c.active !== false).length;
    const featuredCount = ((db && db.courses) || []).filter((c) => c && c.active !== false && c.featured).length;
    const formatsText = Array.isArray(course.formats) && course.formats.length ? course.formats.join(" / ") : "Public / In-House";
    const s = getLocalizedSettings(db);
    const lineUrl = resolveLineUrl(db.siteSettings || {}, s);
    const popupPriceHtml = lineUrl
      ? `<a href="${escapeHtml(lineUrl)}" target="_blank" rel="noopener noreferrer" class="course-popup-price-pill course-popup-price-link" title="LINE: ${escapeHtml(s.lineId || "@theonesafety")}">${escapeHtml(t("courses.contactPrice"))}</a>`
      : `<span class="course-popup-price-pill">${escapeHtml(t("courses.contactPrice"))}</span>`;

    const chipsHtml = list
      .map((itemRaw, itemIdx) => {
        const item = i18n() ? i18n().localizeCourse(itemRaw) : itemRaw;
        const thumbUrl = getCoursePopupCoverUrl(itemRaw, item);
        const isActive = itemIdx === idx;
        return `
          <button type="button"
                  role="option"
                  aria-selected="${isActive}"
                  class="course-popup-chip ${isActive ? "is-active" : ""}"
                  data-action="popup-select-course"
                  data-popup-index="${itemIdx}">
            <img src="${escapeHtml(thumbUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">
            <span class="course-popup-chip-text">
              <span class="course-popup-chip-code">${escapeHtml(item.code || "")}</span>
              <span class="course-popup-chip-title">${escapeHtml(item.title || "")}</span>
            </span>
          </button>`;
      })
      .join("");

    bodyEl.innerHTML = `
      <div class="course-popup-stage">
        <button type="button" class="slider-nav-btn slider-nav-prev" data-action="popup-prev" aria-label="${escapeHtml(t("coursePopup.prevAria"))}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <img class="course-popup-cover" src="${escapeHtml(coverUrl)}" alt="${escapeHtml(course.title || "")}" referrerpolicy="no-referrer">
        <button type="button" class="slider-nav-btn slider-nav-next" data-action="popup-next" aria-label="${escapeHtml(t("coursePopup.nextAria"))}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
        <div class="course-popup-overlay">
          <div class="course-popup-pills">
            <span class="badge badge-gold-counter">${escapeHtml(course.code || "")}</span>
            ${cat ? `<span class="badge badge-amber">${escapeHtml(cat.name || "")}</span>` : ""}
            ${popupPriceHtml}
            <span class="course-popup-meta-pill">${escapeHtml(course.duration || formatsText)}</span>
            ${
              nextRound
                ? `<span class="course-popup-meta-pill">${escapeHtml(t("courses.nextRound", { date: formatThaiDateRange(nextRound.startDate, nextRound.endDate), province: i18n() && i18n().localizeText ? i18n().localizeText(nextRound.province) : nextRound.province }))}</span>`
                : `<span class="course-popup-meta-pill">${escapeHtml(formatsText)}</span>`
            }
          </div>
          <h3 class="course-popup-course-title">${escapeHtml(course.title || "")}</h3>
          <p class="course-popup-summary">${escapeHtml(course.summary || "")}</p>
        </div>
      </div>

      <div class="course-popup-picker-head">
        <span class="course-popup-picker-label">${escapeHtml(t("coursePopup.pickerLabel"))} (${total})</span>
        ${
          featuredCount > 0 && activeCount > featuredCount
            ? `<div class="course-popup-tabs" role="tablist">
                 <button type="button" class="course-popup-tab ${filterMode === "featured" ? "is-active" : ""}" data-action="popup-filter" data-popup-filter="featured">${escapeHtml(t("coursePopup.filterFeatured"))} (${featuredCount})</button>
                 <button type="button" class="course-popup-tab ${filterMode === "all" ? "is-active" : ""}" data-action="popup-filter" data-popup-filter="all">${escapeHtml(t("coursePopup.filterAll"))} (${activeCount})</button>
               </div>`
            : ""
        }
      </div>

      <div class="course-popup-picker-grid" role="listbox" aria-label="${escapeHtml(t("coursePopup.pickerLabel"))}">
        ${chipsHtml}
      </div>

      <div class="course-popup-footer">
        <button type="button" class="btn btn-outline btn-sm gallery-lightbox-enter-btn" data-close-dialog="welcome-course-popup-dialog">${escapeHtml(t("coursePopup.viewAllSite"))}</button>
        <div class="course-popup-footer-actions">
          <button type="button" class="btn btn-outline btn-sm course-popup-secondary-btn" data-action="popup-view-course" data-course-id="${escapeHtml(rawCourse.id)}">${escapeHtml(t("coursePopup.viewDetail"))}</button>
          <button type="button" class="btn btn-accent btn-sm" data-action="popup-register-course" data-course-id="${escapeHtml(rawCourse.id)}">${escapeHtml(t("coursePopup.registerNow"))}</button>
        </div>
      </div>
    `;
  }

  function openCoursePromoPopup(db, state, index) {
    if (typeof index === "number") {
      state.coursePopupIndex = index;
    }
    renderCoursePromoPopup(db, state);
    openDialog("welcome-course-popup-dialog");
  }

  function openBookingReceiptModal(db, regEntry, notifications) {
    if (!regEntry) return;
    const s = getLocalizedSettings(db);
    const rawCourse = db.courses.find((c) => c.id === regEntry.courseId);
    const course = rawCourse && i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
    const seats = Math.max(1, Number(regEntry.seats || 1));
    const estTotalHtml = renderCoursePriceLinkHtml(db);

    const refCode = regEntry.bookingRef || regEntry.id;
    const notifyNotes = [];
    if (notifications) {
      if (notifications.customerEmail) notifyNotes.push(t("receipt.notifyCustomer"));
      if (notifications.adminEmail || notifications.telegram || notifications.line) notifyNotes.push(t("receipt.notifyStaff"));
    }

    document.getElementById("copy-booking-ref-btn").dataset.bookingRef = refCode;
    document.getElementById("booking-receipt-body").innerHTML = `
      <div class="receipt-sheet">
        <div class="receipt-head">
          <div>
            <strong>${escapeHtml(s.brandName || "THE ONE")} — ${escapeHtml(s.brandSubtitle || "SAFETY TRAINING")}</strong>
            <p>${escapeHtml(s.address || "")}</p>
            <p>${escapeHtml(t("utility.telPrefix"))}: ${escapeHtml(s.primaryPhone || "")} • ${escapeHtml(t("footer.emailLabel"))} ${escapeHtml(s.email || "")} • LINE: ${escapeHtml(s.lineId || "")}</p>
          </div>
          <div class="receipt-ref-box">
            <span>${escapeHtml(t("receipt.bookingRefLabel"))}</span>
            <strong>${escapeHtml(refCode)}</strong>
            <small>${escapeHtml(t("receipt.dateLabel"))} ${escapeHtml(formatThaiDate(String(regEntry.createdAt || "").slice(0, 10)))}</small>
          </div>
        </div>

        <div class="receipt-grid">
          <div><span>${escapeHtml(t("receipt.format"))}</span><strong>${escapeHtml(regEntry.type)}</strong></div>
          <div><span>${escapeHtml(t("receipt.seats"))}</span><strong>${escapeHtml(t("receipt.seatsUnit", { n: seats }))}</strong></div>
          <div><span>${escapeHtml(t("receipt.course"))}</span><strong>${escapeHtml((course && course.title) || regEntry.courseTitle || "-")}</strong></div>
          <div><span>${escapeHtml(t("receipt.schedule"))}</span><strong>${escapeHtml(regEntry.scheduleLabel || "-")}</strong></div>
          <div><span>${escapeHtml(t("receipt.contactName"))}</span><strong>${escapeHtml(regEntry.fullName)}</strong></div>
          <div><span>${escapeHtml(t("receipt.company"))}</span><strong>${escapeHtml(regEntry.company || "-")}</strong></div>
          <div><span>${escapeHtml(t("receipt.phoneEmail"))}</span><strong>${escapeHtml(regEntry.phone)}${regEntry.email ? " • " + escapeHtml(regEntry.email) : ""}</strong></div>
          <div><span>${escapeHtml(t("receipt.estTotal"))}</span><strong>${estTotalHtml}</strong></div>
        </div>

        ${regEntry.notes ? `<div class="receipt-notes"><strong>${escapeHtml(t("receipt.notes"))}</strong> ${escapeHtml(regEntry.notes)}</div>` : ""}

        <div class="receipt-footnote">
          <p>${escapeHtml(s.taxBenefitNote || "")}</p>
          <p>${notifyNotes.length ? escapeHtml(notifyNotes.join(" • ")) : escapeHtml(t("receipt.footnoteDefault"))}</p>
        </div>
      </div>
    `;
    openDialog("booking-receipt-dialog");
  }

  function getIconSvg(name, size) {
    const sz = Number(size || 24);
    const icons = {
      public: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      inhouse: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01M9 12v.01M9 15v.01"/></svg>`,
      online: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
      helmet: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M12 4v5"/><path d="M2 15h20v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2z"/></svg>`,
      committee: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="7" r="3"/><circle cx="5" cy="9" r="2.5"/><circle cx="19" cy="9" r="2.5"/><path d="M7 20v-2a5 5 0 0 1 10 0v2"/><path d="M1 20v-1.5a3.5 3.5 0 0 1 5-3.2"/><path d="M23 20v-1.5a3.5 3.5 0 0 0-5-3.2"/></svg>`,
      iso: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/><path d="M12 3a14.5 14.5 0 0 0 0 18"/><path d="M12 3a14.5 14.5 0 0 1 0 18"/></svg>`,
      chemical: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7 15h10"/></svg>`,
      fire: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2c.5 4-2 6.5-2 9.5a3 3 0 0 0 6 0c0-1.5-.5-2.8-1-4 2.5 1.5 4 4.3 4 7.5a7 7 0 1 1-14 0c0-4.2 3.2-7.8 7-13z"/></svg>`,
      special: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
      clipboard: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>`,
      risk: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
      book: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
      shield: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
      growth: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
      pin: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
      phone: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
      mail: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
      headset: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>`,
      clock: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
      calendar: `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
    };
    return icons[name] || icons.shield;
  }

  function renderPageBanner(slotId, bannerCfg, breadcrumbsHtml, badgeText) {
    const slot = document.getElementById(slotId);
    if (!slot) return;
    const cfg = bannerCfg || {};
    const imgUrl = resolveOptimizedAssetUrl(cfg.imageUrl || "assets/training-classroom.jpg") || "assets/training-classroom.jpg";
    slot.innerHTML = `
      <section class="page-banner" style="--banner-img: url('${escapeHtml(imgUrl)}')">
        <div class="page-banner-bg" aria-hidden="true">
          <img src="${escapeHtml(imgUrl)}" alt="" loading="eager" decoding="async">
        </div>
        <div class="container page-banner-grid">
          <div class="page-banner-copy">
            ${badgeText ? `<span class="page-banner-badge">${escapeHtml(badgeText)}</span>` : ""}
            <h1 class="page-banner-title">${escapeHtml(cfg.titleTh || "")}</h1>
            ${cfg.titleEn ? `<p class="page-banner-subtitle-en">${escapeHtml(cfg.titleEn)}</p>` : ""}
            ${cfg.subtitle ? `<p class="page-banner-desc">${escapeHtml(cfg.subtitle)}</p>` : ""}
          </div>
        </div>
      </section>
      <div class="breadcrumb-bar">
        <div class="container breadcrumb-inner">
          <a href="index.html" class="breadcrumb-home">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
            <span>${escapeHtml(t("nav.home"))}</span>
          </a>
          ${breadcrumbsHtml || ""}
        </div>
      </div>
    `;
  }

  function renderSharedCtaBanner(db) {
    const rawSettings = db.siteSettings || {};
    const s = getLocalizedSettings(db);
    const lineUrl = resolveLineUrl(rawSettings, s);
    const linePillHtml = lineUrl
      ? `<a href="${escapeHtml(lineUrl)}" target="_blank" rel="noopener noreferrer" class="cta-contact-pill">
            <span class="cta-pill-icon cta-pill-icon--line" aria-hidden="true">LINE</span>
            <div><small>${escapeHtml(t("cta.lineLabel"))}</small><strong>${escapeHtml(s.lineId || "@theonesafety")}</strong></div>
          </a>`
      : `<button type="button" class="cta-contact-pill" data-action="copy-line-id">
            <span class="cta-pill-icon cta-pill-icon--line" aria-hidden="true">LINE</span>
            <div><small>${escapeHtml(t("cta.lineLabel"))}</small><strong>${escapeHtml(s.lineId || "@theonesafety")}</strong></div>
          </button>`;
    const html = `
      <div class="cta-strip-inner">
        <div class="cta-strip-left">
          <span class="cta-strip-icon" aria-hidden="true">${getIconSvg("headset", 26)}</span>
          <div>
            <strong>${escapeHtml(t("cta.title"))}</strong>
            <p>${escapeHtml(t("cta.subtitle"))}</p>
          </div>
        </div>
        <div class="cta-strip-contact">
          <a href="tel:${escapeHtml(String(s.primaryPhone || "").replace(/[^0-9+]/g, ""))}" class="cta-contact-pill">
            <span class="cta-pill-icon cta-pill-icon--gold" aria-hidden="true">${getIconSvg("phone", 16)}</span>
            <div><small>${escapeHtml(t("cta.callLabel"))}</small><strong>${escapeHtml(s.primaryPhone || "091-887-5136")}</strong></div>
          </a>
          ${linePillHtml}
        </div>
        <button type="button" class="btn btn-accent cta-strip-btn" data-action="open-inhouse-quote">
          ${getIconSvg("clipboard", 16)}
          <span>${escapeHtml(t("cta.quoteBtn"))}</span>
        </button>
      </div>
    `;
    ["cta-strip-home", "cta-strip-about", "cta-strip-courses", "cta-strip-schedule", "cta-strip-services", "cta-strip-projects"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    });
  }

  function getShowcaseProjects(database) {
    const localizeProj = (p) => (i18n() && i18n().localizeProject ? i18n().localizeProject(p) : p);
    const fromDb = (database.projects || [])
      .filter((p) => p && p.active !== false)
      .slice()
      .sort((a, b) => Number(a.order || 999) - Number(b.order || 999));
    if (fromDb.length) return fromDb.map(localizeProj);

    const fromGallery = (database.trainingGallery || [])
      .filter((g) => g && g.active !== false && g.imageUrl)
      .slice()
      .sort((a, b) => Number(a.order || 999) - Number(b.order || 999))
      .map((g, idx) => {
        const lg = i18n() && i18n().localizeGallerySlide ? i18n().localizeGallerySlide(g) : g;
        return {
          id: lg.id || `gal-proj-${idx + 1}`,
          title: lg.title || t("gallery.title"),
          location: lg.location || "",
          dateLabel: lg.dateLabel || "",
          imageUrl: lg.imageUrl,
          order: lg.order || idx + 1,
          active: true
        };
      });
    if (fromGallery.length) return fromGallery;

    const seedList = (window.TheOneSafetySeed && window.TheOneSafetySeed.projects) || [];
    return seedList.filter((p) => p && p.active !== false).map(localizeProj);
  }

  function renderHomeView(db) {
    const s = getLocalizedSettings(db);
    const popularGrid = document.getElementById("home-popular-courses-grid");
    if (popularGrid) {
      const active = (db.courses || []).filter((c) => c.active !== false);
      const sorted = active.slice().sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))).slice(0, 6);
      popularGrid.innerHTML = sorted
        .map((rawCourse) => {
          const course = i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
          const coverSrc = getCoursePopupCoverUrl(rawCourse, course);
          return `
            <article class="home-popular-card">
              <a href="course-detail.html?id=${escapeHtml(rawCourse.id)}" class="home-popular-img">
                <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(course.title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
              </a>
              <div class="home-popular-body">
                <h3><a href="course-detail.html?id=${escapeHtml(rawCourse.id)}">${escapeHtml(course.title)}</a></h3>
                <a href="course-detail.html?id=${escapeHtml(rawCourse.id)}" class="btn btn-outline-gold btn-sm">${escapeHtml(t("home.viewDetailsArrow"))}</a>
              </div>
            </article>`;
        })
        .join("");
    }

    const serviceCardsEl = document.getElementById("home-service-cards");
    if (serviceCardsEl) {
      const formats = Array.isArray(s.serviceFormats) ? s.serviceFormats : [];
      serviceCardsEl.innerHTML = formats
        .map((svc) => {
          const dest = svc.targetView === "schedule"
            ? "schedule.html"
            : (svc.targetView === "courses-online" ? "courses.html?format=Online" : "services.html");
          return `
          <a href="${dest}" class="home-service-mini-card">
            <span class="home-service-mini-icon" aria-hidden="true">${getIconSvg(svc.icon || "public", 28)}</span>
            <strong>${escapeHtml(svc.title)}</strong>
            <small>${escapeHtml(svc.subtitle)}</small>
          </a>`;
        })
        .join("");
    }

    const schPreviewEl = document.getElementById("home-schedule-preview");
    if (schPreviewEl) {
      const upcoming = (db.schedules || [])
        .filter((sch) => sch.status !== "closed")
        .slice()
        .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""))
        .slice(0, 3);
      schPreviewEl.innerHTML = upcoming.length
        ? upcoming
            .map((rawSch) => {
              const sch = i18n() && i18n().localizeSchedule ? i18n().localizeSchedule(rawSch) : rawSch;
              const rawCourse = db.courses.find((c) => c.id === sch.courseId);
              const course = rawCourse && i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
              const statusMeta = getScheduleStatusMeta(sch);
              return `
                <div class="home-sch-row">
                  <a href="course-detail.html?id=${escapeHtml(sch.courseId)}" class="home-sch-title">${escapeHtml(course ? course.title : t("reg.course"))}</a>
                  <span class="home-sch-meta">${getIconSvg("calendar", 14)} ${escapeHtml(formatThaiDateRange(sch.startDate, sch.endDate))}</span>
                  <span class="home-sch-meta">${getIconSvg("pin", 14)} ${escapeHtml(sch.province || sch.format || "-")}</span>
                  <span class="${statusMeta.cls}">${statusMeta.label}</span>
                </div>`;
            })
            .join("")
        : `<p class="muted-sub">${escapeHtml(t("hero.noRounds"))}</p>`;
    }

    const homeProjectsEl = document.getElementById("home-projects-photos");
    if (homeProjectsEl) {
      const items = getShowcaseProjects(db).slice(0, 2);
      homeProjectsEl.innerHTML = items
        .map(
          (p) => `
          <a href="projects.html" class="home-project-dual-pane" title="${escapeHtml(p.title)}">
            <img src="${escapeHtml(resolveOptimizedAssetUrl(p.imageUrl))}" alt="${escapeHtml(p.title)}" loading="lazy" decoding="async">
          </a>`
        )
        .join("");
    }

    const highlightsEl = document.getElementById("home-projects-highlights");
    if (highlightsEl) {
      const bullets = Array.isArray(s.homeProjectsHighlights) && s.homeProjectsHighlights.length
        ? s.homeProjectsHighlights
        : [
            "ประสบการณ์จัดอบรมให้กับองค์กรอุตสาหกรรมหลากหลาย",
            "เน้นการเรียนรู้จากการปฏิบัติจริง (Practical Training)",
            "ปรับหลักสูตรตามลักษณะงานและความเสี่ยงขององค์กร"
          ];
      highlightsEl.innerHTML = bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
    }
  }

  function renderAboutView(db) {
    const s = getLocalizedSettings(db);
    const banner = (s.pageBanners && s.pageBanners.about) || {
      titleTh: t("about.breadcrumb"),
      titleEn: "About Us",
      subtitle: s.heroDescription,
      imageUrl: "assets/office-building.jpg"
    };
    renderPageBanner("about-banner-slot", banner, `<span aria-hidden="true">›</span><span>${escapeHtml(t("about.breadcrumb"))}</span>`);

    const root = document.getElementById("about-view-root");
    if (!root) return;
    const missionHtml = (s.aboutMission || []).map((m) => `<li>${escapeHtml(m)}</li>`).join("");
    const expertiseHtml = (s.aboutExpertise || [])
      .map(
        (ex) => `
        <div class="expertise-card">
          <span class="expertise-icon" aria-hidden="true">${getIconSvg(ex.icon || "shield", 28)}</span>
          <strong>${escapeHtml(ex.title)}</strong>
          ${ex.subtitle ? `<small>${escapeHtml(ex.subtitle)}</small>` : ""}
        </div>`
      )
      .join("");
    const certsHtml = (s.aboutCertifications || []).map((c) => `<li>${escapeHtml(c)}</li>`).join("");
    const whyHtml = (s.aboutWhyChooseUs || []).map((w) => `<li>${escapeHtml(w)}</li>`).join("");
    const gallery4 = getShowcaseProjects(db).slice(0, 4);

    root.innerHTML = `
      <section class="about-who-card">
        <div class="about-who-media">
          <img src="${escapeHtml(resolveOptimizedAssetUrl(s.aboutWhoImageUrl || "assets/training-classroom.jpg"))}" alt="THE ONE SAFETY TRAINING" loading="lazy">
        </div>
        <div class="about-who-copy">
          <h2>${escapeHtml(t("about.whoHeading"))}</h2>
          <p class="about-sub-en">${escapeHtml(t("about.whoSub"))}</p>
          <p>${escapeHtml(s.aboutWhoWeAre || "")}</p>
        </div>
      </section>

      <div class="about-vision-mission-grid">
        <article class="vm-card">
          <div class="vm-head">
            <span class="vm-icon" aria-hidden="true">${getIconSvg("shield", 26)}</span>
            <div><h3>${escapeHtml(t("about.visionTitle"))}</h3></div>
          </div>
          <p>${escapeHtml(s.aboutVision || "")}</p>
        </article>
        <article class="vm-card">
          <div class="vm-head">
            <span class="vm-icon" aria-hidden="true">${getIconSvg("growth", 26)}</span>
            <div><h3>${escapeHtml(t("about.missionTitle"))}</h3></div>
          </div>
          <ul class="gold-check-list">${missionHtml}</ul>
        </article>
      </div>

      <div class="mockup-section-heading">
        <span class="heading-rule" aria-hidden="true"></span>
        <h2>${escapeHtml(t("about.expertiseHeading"))} <span class="heading-en">${escapeHtml(t("about.expertiseSub"))}</span></h2>
        <span class="heading-rule" aria-hidden="true"></span>
      </div>
      <div class="expertise-grid">${expertiseHtml}</div>

      <div class="about-certs-why-grid">
        <article class="about-info-card">
          <div class="vm-head">
            <span class="vm-icon" aria-hidden="true">${getIconSvg("iso", 24)}</span>
            <div><h3>${escapeHtml(t("about.certsTitle"))}</h3><small>${escapeHtml(t("about.certsSub"))}</small></div>
          </div>
          <div class="about-certs-body">
            <img src="${escapeHtml(resolveOptimizedAssetUrl(s.aboutCertImageUrl || "assets/iso-certificate.jpg"))}" alt="ISO 9001:2015 Certificate" class="about-cert-thumb" loading="lazy">
            <ul class="gold-check-list">${certsHtml}</ul>
          </div>
        </article>
        <article class="about-info-card">
          <div class="vm-head">
            <span class="vm-icon" aria-hidden="true">${getIconSvg("clipboard", 24)}</span>
            <div><h3>${escapeHtml(t("about.whyTitle"))}</h3><small>${escapeHtml(t("about.whySub"))}</small></div>
          </div>
          <ul class="gold-check-list">${whyHtml}</ul>
        </article>
      </div>

      <div class="about-gallery-4col">
        ${gallery4
          .map(
            (g) => `
            <a href="projects.html" class="about-gallery-tile">
              <img src="${escapeHtml(resolveOptimizedAssetUrl(g.imageUrl))}" alt="${escapeHtml(g.title)}" loading="lazy">
            </a>`
          )
          .join("")}
      </div>
    `;
  }

  function renderCoursesView(db, state) {
    const s = getLocalizedSettings(db);
    const banner = (s.pageBanners && s.pageBanners.courses) || {
      titleTh: t("courses.breadcrumb"),
      titleEn: "Our Training Courses",
      subtitle: t("courses.subtitle"),
      imageUrl: "assets/training-classroom.jpg"
    };
    renderPageBanner("courses-banner-slot", banner, `<span aria-hidden="true">›</span><span>${escapeHtml(t("courses.breadcrumb"))}</span>`);

    const catGrid = document.getElementById("course-categories-grid");
    if (catGrid) {
      const catImgMap = {
        "cat-jorpor": { img: "assets/training-classroom.jpg", icon: "helmet" },
        "cat-height": { img: "assets/training-height.jpg", icon: "special" },
        "cat-confined": { img: "assets/training-fire.jpg", icon: "fire" },
        "cat-electrical": { img: "assets/training-kpo.jpg", icon: "committee" },
        "cat-chemical": { img: "assets/training-chemical.jpg", icon: "chemical" },
        "cat-general": { img: "assets/training-online.jpg", icon: "iso" }
      };
      const sortedCats = (db.categories || []).slice().sort((a, b) => (a.order || 99) - (b.order || 99));
      catGrid.innerHTML = sortedCats
        .map((rawCat) => {
          const cat = i18n() ? i18n().localizeCategory(rawCat) : rawCat;
          const meta = catImgMap[cat.id] || { img: "assets/training-classroom.jpg", icon: "shield" };
          const activeCount = (db.courses || []).filter((c) => c.active !== false && c.categoryId === cat.id).length;
          return `
            <button type="button" class="category-showcase-card ${state.selectedCategory === cat.id ? "is-active" : ""}" data-action="pick-category-card" data-category="${escapeHtml(cat.id)}">
              <div class="category-showcase-img">
                <img src="${escapeHtml(meta.img)}" alt="${escapeHtml(cat.name)}" loading="lazy">
              </div>
              <div class="category-showcase-foot">
                <span class="category-showcase-icon" aria-hidden="true">${getIconSvg(meta.icon, 24)}</span>
                <div class="category-showcase-text">
                  <strong>${escapeHtml(cat.name)}</strong>
                  <small>${escapeHtml(cat.description || t("courses.courseCountUnit", { n: activeCount }))}</small>
                </div>
                <span class="category-arrow" aria-hidden="true">›</span>
              </div>
            </button>`;
        })
        .join("");
    }
  }

  function renderCourseDetailView(db, state) {
    const rawCourse = (db.courses || []).find((c) => c.id === state.selectedCourseId) || (db.courses || [])[0];
    if (!rawCourse) return;
    const course = i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
    const rawCat = (db.categories || []).find((c) => c.id === rawCourse.categoryId);
    const cat = rawCat && i18n() ? i18n().localizeCategory(rawCat) : rawCat;
    const coverUrl = getCoursePopupCoverUrl(rawCourse, course);
    const s = getLocalizedSettings(db);

    renderPageBanner(
      "course-detail-banner-slot",
      {
        titleTh: course.title,
        titleEn: `${course.code} • ${cat ? cat.name : ""}`,
        subtitle: course.legalRef || "",
        imageUrl: coverUrl
      },
      `<span aria-hidden="true">›</span><a href="courses.html">${escapeHtml(t("courses.breadcrumb"))}</a><span aria-hidden="true">›</span><span>${escapeHtml(course.code)}</span>`,
      t("detail.badge")
    );

    const root = document.getElementById("course-detail-page-root");
    if (!root) return;

    const matchingSchedules = (db.schedules || [])
      .filter((sch) => sch.courseId === rawCourse.id && sch.status !== "closed")
      .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));

    const schedulesHtml = matchingSchedules.length
      ? matchingSchedules
          .slice(0, 4)
          .map((rawSch) => {
            const sch = i18n() && i18n().localizeSchedule ? i18n().localizeSchedule(rawSch) : rawSch;
            const st = getScheduleStatusMeta(sch);
            const disabled = sch.status === "full" || Number(sch.seatsLeft) <= 0;
            return `
              <div class="cd-sidebar-sch-row">
                <div>
                  <strong>${getIconSvg("calendar", 14)} ${escapeHtml(formatThaiDateRange(sch.startDate, sch.endDate))}</strong>
                  <span>${getIconSvg("pin", 14)} ${escapeHtml(sch.province || sch.location || "-")}</span>
                </div>
                <button type="button" class="badge-action ${st.cls}" ${disabled ? "disabled" : ""} data-action="register-schedule" data-schedule-id="${escapeHtml(sch.id)}" data-course-id="${escapeHtml(rawCourse.id)}">
                  ${escapeHtml(disabled ? t("schedule.statusFull") : st.label)}
                </button>
              </div>`;
          })
          .join("")
      : `<p class="muted-sub">${escapeHtml(t("detail.noOpenRounds"))}</p>`;

    const deliverables = (course.deliverables && course.deliverables.length)
      ? course.deliverables
      : [t("detail.certificate")];
    const syllabus = (course.syllabus && course.syllabus.length)
      ? course.syllabus
      : [t("detail.legalRef")];

    const related = (db.courses || [])
      .filter((c) => c.active !== false && c.id !== rawCourse.id)
      .sort((a, b) => Number(b.categoryId === rawCourse.categoryId) - Number(a.categoryId === rawCourse.categoryId))
      .slice(0, 8);

    root.innerHTML = `
      <div class="course-detail-layout">
        <div class="course-detail-main">
          <article class="cd-card">
            <div class="cd-about-top">
              <img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(course.title)}" class="cd-about-photo">
              <div>
                <h2 class="cd-heading">${getIconSvg("helmet", 22)} ${escapeHtml(t("detail.aboutCourse"))}</h2>
                <p class="cd-summary-text">${escapeHtml(course.summary || "")}</p>
              </div>
            </div>
            <div class="cd-meta-3col">
              <div class="cd-meta-box">
                <span class="cd-meta-icon" aria-hidden="true">${getIconSvg("clock", 22)}</span>
                <div><small>${escapeHtml(t("detail.duration"))}</small><strong>${escapeHtml(course.duration)}</strong></div>
              </div>
              <div class="cd-meta-box">
                <span class="cd-meta-icon" aria-hidden="true">${getIconSvg("public", 22)}</span>
                <div><small>${escapeHtml(t("detail.format"))}</small><strong>${escapeHtml((course.formats || ["Public", "In-House"]).join(" / "))}</strong></div>
              </div>
              <div class="cd-meta-box">
                <span class="cd-meta-icon" aria-hidden="true">${getIconSvg("clipboard", 22)}</span>
                <div><small>${escapeHtml(t("detail.document"))}</small><strong>${escapeHtml(t("detail.certificate"))}</strong></div>
              </div>
            </div>
          </article>

          <article class="cd-card">
            <h2 class="cd-heading">${getIconSvg("shield", 22)} ${escapeHtml(t("detail.deliverables"))}</h2>
            <ul class="gold-check-list">
              ${deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
            </ul>
          </article>

          <article class="cd-card">
            <h2 class="cd-heading">${getIconSvg("book", 22)} ${escapeHtml(t("detail.syllabus"))}</h2>
            <div class="cd-syllabus-grid">
              <ol class="cd-numbered-list">
                ${syllabus.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
              </ol>
              <img src="assets/training-kpo.jpg" alt="${escapeHtml(course.title)}" class="cd-syllabus-photo" loading="lazy">
            </div>
          </article>

          <div class="cd-bottom-2col">
            <article class="cd-card">
              <h3 class="cd-heading">${getIconSvg("public", 20)} ${escapeHtml(t("detail.audience"))}</h3>
              <p class="no-margin">${escapeHtml(course.targetAudience || "-")}</p>
            </article>
            <article class="cd-card">
              <h3 class="cd-heading">${getIconSvg("clipboard", 20)} ${escapeHtml(t("detail.legalRef"))}</h3>
              <p class="no-margin">${escapeHtml(course.legalRef || "-")}</p>
            </article>
          </div>
        </div>

        <aside class="course-detail-sidebar">
          <div class="cd-sidebar-card">
            <div class="cd-sidebar-gold-head">
              ${getIconSvg("calendar", 18)}
              <h3>${escapeHtml(t("detail.openRounds"))}</h3>
            </div>
            <div class="cd-sidebar-body">
              ${schedulesHtml}
              <a href="schedule.html" class="btn btn-outline-gold btn-sm btn-block" style="margin-top:0.85rem">${escapeHtml(t("home.viewAllSchedule"))}</a>
            </div>
          </div>

          <div class="cd-sidebar-card cd-quote-card">
            <h3>${escapeHtml(t("detail.quoteTitle"))}</h3>
            <p class="cd-price-line">Public: <strong>${renderCoursePriceLinkHtml(db)}</strong></p>
            <p class="cd-price-line" style="margin-bottom:0.85rem">In-House: <strong>${renderCoursePriceLinkHtml(db)}</strong></p>
            <div class="cd-quote-actions">
              <button type="button" class="btn btn-accent btn-block" data-action="register-course" data-course-id="${escapeHtml(rawCourse.id)}">${escapeHtml(t("detail.requestQuote"))}</button>
              <button type="button" class="btn btn-outline-gold btn-block" data-action="register-course" data-course-id="${escapeHtml(rawCourse.id)}">${escapeHtml(t("detail.registerBtn"))}</button>
            </div>
            <div class="cd-sidebar-contacts">
              <div><span class="cta-pill-icon cta-pill-icon--gold">${getIconSvg("phone", 14)}</span> ${escapeHtml(t("cta.callLabel"))} <strong>${escapeHtml(s.primaryPhone || "091-887-5136")}</strong></div>
              <div><span class="cta-pill-icon cta-pill-icon--line">LINE</span> ${escapeHtml(t("cta.lineLabel"))} ${(() => { const lu = resolveLineUrl(db.siteSettings, s); const lid = s.lineId || "@theonesafety"; return lu ? `<a href="${escapeHtml(lu)}" target="_blank" rel="noopener noreferrer" class="cd-sidebar-line-link"><strong>${escapeHtml(lid)}</strong></a>` : `<strong>${escapeHtml(lid)}</strong>`; })()}</div>
            </div>
          </div>
        </aside>
      </div>

      <div class="mockup-section-heading" style="margin-top:2.2rem">
        <span class="heading-rule" aria-hidden="true"></span>
        <h2>${escapeHtml(t("detail.relatedCourses"))}</h2>
        <span class="heading-rule" aria-hidden="true"></span>
      </div>
      <div class="featured-carousel-arrows-row cd-related-arrows-row">
        <button type="button" class="carousel-arrow-btn" data-action="related-prev" aria-label="Previous">‹</button>
        <div id="related-courses-track" class="cd-related-track">
          ${related
            .map((rcRaw) => {
              const rc = i18n() ? i18n().localizeCourse(rcRaw) : rcRaw;
              return `
                <article class="home-popular-card cd-related-card">
                  <a href="course-detail.html?id=${escapeHtml(rcRaw.id)}" class="home-popular-img">
                    <img src="${escapeHtml(getCoursePopupCoverUrl(rcRaw, rc))}" alt="${escapeHtml(rc.title)}" loading="lazy">
                  </a>
                  <div class="home-popular-body">
                    <h3><a href="course-detail.html?id=${escapeHtml(rcRaw.id)}">${escapeHtml(rc.title)}</a></h3>
                    <a href="course-detail.html?id=${escapeHtml(rcRaw.id)}" class="btn btn-outline-gold btn-sm">${escapeHtml(t("home.viewDetailsArrow"))}</a>
                  </div>
                </article>`;
            })
            .join("")}
        </div>
        <button type="button" class="carousel-arrow-btn" data-action="related-next" aria-label="Next">›</button>
      </div>
    `;
  }

  function renderServicesView(db) {
    const s = getLocalizedSettings(db);
    const banner = (s.pageBanners && s.pageBanners.services) || {
      titleTh: t("services.breadcrumb"),
      titleEn: "Corporate Training Services",
      subtitle: "",
      imageUrl: "assets/training-height.jpg"
    };
    renderPageBanner("services-banner-slot", banner, `<span aria-hidden="true">›</span><span>${escapeHtml(t("services.breadcrumb"))}</span>`);

    const root = document.getElementById("services-view-root");
    if (!root) return;

    const formatsHtml = (s.serviceFormats || [])
      .map(
        (svc) => `
        <article class="service-format-card">
          <div class="service-format-head">
            <span class="service-format-icon" aria-hidden="true">${getIconSvg(svc.icon || "public", 30)}</span>
            <div>
              <h3>${escapeHtml(svc.title)}</h3>
              <p>${escapeHtml(svc.subtitle)}</p>
            </div>
          </div>
          <div class="service-format-photo">
            <img src="${escapeHtml(resolveOptimizedAssetUrl(svc.imageUrl || "assets/training-classroom.jpg"))}" alt="${escapeHtml(svc.title)}" loading="lazy">
          </div>
          <ul class="gold-check-list">
            ${(svc.bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
          </ul>
          <div class="service-format-foot">
            ${
              svc.targetView === "quote-inhouse"
                ? `<button type="button" class="btn btn-outline-gold" data-action="open-inhouse-quote">${escapeHtml(svc.ctaText || t("cta.quoteBtn"))} ›</button>`
                : svc.targetView === "courses-online"
                  ? `<button type="button" class="btn btn-outline-gold" data-action="goto-online-courses">${escapeHtml(svc.ctaText || t("courses.formatOnline"))} ›</button>`
                  : `<a href="schedule.html" class="btn btn-outline-gold">${escapeHtml(svc.ctaText || t("nav.schedule"))} ›</a>`
            }
          </div>
        </article>`
      )
      .join("");

    const addServicesHtml = (s.additionalServices || [])
      .map(
        (item) => `
        <li>
          <span class="add-svc-icon" aria-hidden="true">${getIconSvg(item.icon || "clipboard", 20)}</span>
          <span>${escapeHtml(item.text)}</span>
        </li>`
      )
      .join("");

    const advHtml = (s.serviceAdvantages || [])
      .map(
        (adv) => `
        <div class="advantage-circle-item">
          <span class="advantage-circle-icon" aria-hidden="true">${getIconSvg(adv.icon || "shield", 28)}</span>
          <strong>${escapeHtml(adv.title)}</strong>
          <small>${escapeHtml(adv.subtitle)}</small>
        </div>`
      )
      .join("");

    const processHtml = (s.serviceProcess || [])
      .map(
        (p, idx) => `
        <div class="process-step-item">
          <div class="process-step-circle" aria-hidden="true">${getIconSvg(idx === 0 ? "headset" : idx === 1 ? "clipboard" : idx === 2 ? "calendar" : idx === 3 ? "public" : idx === 4 ? "iso" : "shield", 26)}</div>
          <div class="process-step-caption">
            <span class="process-step-num">${escapeHtml(p.step || String(idx + 1))}</span>
            <strong>${escapeHtml(p.title)}</strong>
          </div>
          ${p.subtitle ? `<small class="process-step-sub">${escapeHtml(p.subtitle)}</small>` : ""}
        </div>`
      )
      .join("");

    root.innerHTML = `
      <div class="mockup-section-heading">
        <span class="heading-rule" aria-hidden="true"></span>
        <h2>${escapeHtml(t("services.heading"))} <span class="heading-en">${escapeHtml(t("services.headingSub"))}</span></h2>
        <span class="heading-rule" aria-hidden="true"></span>
      </div>
      <div class="services-3col-grid">${formatsHtml}</div>

      <div class="services-split-grid">
        <article class="about-info-card">
          <div class="vm-head">
            <span class="vm-icon" aria-hidden="true">${getIconSvg("special", 24)}</span>
            <div><h3>${escapeHtml(t("services.additionalTitle"))}</h3><small>${escapeHtml(t("services.additionalSub"))}</small></div>
          </div>
          <ul class="additional-services-list">${addServicesHtml}</ul>
        </article>
        <article class="about-info-card">
          <div class="vm-head">
            <span class="vm-icon" aria-hidden="true">${getIconSvg("shield", 24)}</span>
            <div><h3>${escapeHtml(t("services.advantagesTitle"))}</h3><small>${escapeHtml(t("services.advantagesSub"))}</small></div>
          </div>
          <div class="advantages-4col">${advHtml}</div>
        </article>
      </div>

      <article class="process-flow-card">
        <div class="vm-head" style="margin-bottom:1.1rem">
          <span class="vm-icon" aria-hidden="true">${getIconSvg("clipboard", 24)}</span>
          <div><h3>${escapeHtml(t("services.processTitle"))}</h3><small>${escapeHtml(t("services.processSub"))}</small></div>
        </div>
        <div class="process-steps-row">${processHtml}</div>
      </article>
    `;
  }

  function renderProjectsView(db) {
    const s = getLocalizedSettings(db);
    const banner = (s.pageBanners && s.pageBanners.projects) || {
      titleTh: t("projects.breadcrumb"),
      titleEn: "Our Projects & Clients",
      subtitle: "",
      imageUrl: "assets/training-classroom.jpg"
    };
    renderPageBanner("projects-banner-slot", banner, `<span aria-hidden="true">›</span><span>${escapeHtml(t("projects.breadcrumb"))}</span>`);

    const root = document.getElementById("projects-view-root");
    if (!root) return;

    const statsHtml = (s.projectStats || [])
      .map(
        (st) => `
        <div class="project-stat-item">
          <span class="project-stat-icon" aria-hidden="true">${getIconSvg(st.icon === "nationwide" ? "pin" : st.icon === "iso" ? "iso" : "public", 30)}</span>
          <div>
            <strong>${escapeHtml(st.value)}</strong>
            <span>${escapeHtml(st.label)}</span>
          </div>
        </div>`
      )
      .join("");

    const projects = getShowcaseProjects(db);

    const projectsHtml = projects
      .map(
        (p) => `
        <article class="project-card">
          <div class="project-card-media">
            <img src="${escapeHtml(resolveOptimizedAssetUrl(p.imageUrl || "assets/training-classroom.jpg"))}" alt="${escapeHtml(p.title)}" loading="lazy" referrerpolicy="no-referrer">
          </div>
          <div class="project-card-foot">
            <span class="project-card-icon" aria-hidden="true">${getIconSvg("helmet", 22)}</span>
            <div>
              <strong>${escapeHtml(p.title)}</strong>
              ${(p.location || p.dateLabel) ? `<small>${escapeHtml([p.location, formatShortDateLabel(p.dateLabel)].filter(Boolean).join(" • "))}</small>` : ""}
            </div>
          </div>
        </article>`
      )
      .join("");

    const rawClients = (db.clients || []).filter((c) => c && c.active !== false);
    const seedClients = ((window.TheOneSafetySeed && window.TheOneSafetySeed.clients) || []).filter((c) => c && c.active !== false);
    const clients = (rawClients.length ? rawClients : seedClients)
      .slice()
      .sort((a, b) => Number(a.order || 999) - Number(b.order || 999))
      .map((c) => (i18n() && i18n().localizeClient ? i18n().localizeClient(c) : c));

    const clientsHtml = clients
      .map((c) =>
        c.logoUrl
          ? `<div class="client-logo-card"><img src="${escapeHtml(c.logoUrl)}" alt="${escapeHtml(c.name)}" loading="lazy" referrerpolicy="no-referrer"><span>${escapeHtml(c.name)}</span></div>`
          : `<div class="client-logo-card client-logo-card--sector"><strong>${escapeHtml(c.name)}</strong><small>${escapeHtml(c.sector || "")}</small></div>`
      )
      .join("");

    const rawTestimonials = (db.testimonials || []).filter((tItem) => tItem && tItem.active !== false);
    const seedTestimonials = ((window.TheOneSafetySeed && window.TheOneSafetySeed.testimonials) || []).filter((tItem) => tItem && tItem.active !== false);
    const testimonials = (rawTestimonials.length ? rawTestimonials : seedTestimonials)
      .slice()
      .sort((a, b) => Number(a.order || 999) - Number(b.order || 999))
      .map((item) => (i18n() && i18n().localizeTestimonial ? i18n().localizeTestimonial(item) : item));

    const testimonialsHtml = testimonials
      .map((item) => {
        const stars = "★".repeat(Math.min(5, Math.max(1, Number(item.rating || 5))));
        return `
          <article class="testimonial-card">
            <div class="testimonial-photo">
              <img src="${escapeHtml(resolveOptimizedAssetUrl(item.imageUrl || "assets/training-classroom.jpg"))}" alt="${escapeHtml(item.companyType || "")}" loading="lazy">
            </div>
            <div class="testimonial-body">
              <p class="testimonial-quote">“${escapeHtml(item.quote)}”</p>
              <strong class="testimonial-author">${escapeHtml(item.authorRole || "")}</strong>
              <small class="testimonial-company">${escapeHtml(item.companyType || "")}</small>
              <div class="testimonial-stars" aria-label="${Number(item.rating || 5)} / 5">${stars}</div>
            </div>
          </article>`;
      })
      .join("");

    root.innerHTML = `
      <div class="project-stats-bar">${statsHtml}</div>

      <div class="mockup-section-heading">
        <span class="heading-rule" aria-hidden="true"></span>
        <h2>${escapeHtml(t("projects.samplesHeading"))}</h2>
        <span class="heading-rule" aria-hidden="true"></span>
      </div>
      <div class="projects-3x2-grid">${projectsHtml}</div>
      <div class="projects-more-row">
        <button type="button" class="btn btn-outline-gold btn-sm" data-action="open-gallery-lightbox" data-slide-index="0">${escapeHtml(t("projects.viewAllPhotos"))}</button>
      </div>

      <div class="mockup-section-heading">
        <span class="heading-rule" aria-hidden="true"></span>
        <h2>${escapeHtml(t("projects.clientsHeading"))}</h2>
        <span class="heading-rule" aria-hidden="true"></span>
      </div>
      <div class="clients-strip-grid">${clientsHtml}</div>

      <div class="mockup-section-heading">
        <span class="heading-rule" aria-hidden="true"></span>
        <h2>${escapeHtml(t("projects.testimonialsHeading"))}</h2>
        <span class="heading-rule" aria-hidden="true"></span>
      </div>
      <div class="testimonials-3col-grid">${testimonialsHtml}</div>
    `;
  }

  function renderContactView(db) {
    const rawSettings = db.siteSettings || {};
    const s = getLocalizedSettings(db);
    const lineUrl = resolveLineUrl(rawSettings, s);
    const lineQrUrl = resolveLineQrUrl(rawSettings, s);
    const quickLineChannel = document.getElementById("quick-line-channel");
    if (quickLineChannel) {
      if (lineUrl) {
        quickLineChannel.href = lineUrl;
        quickLineChannel.target = "_blank";
        quickLineChannel.rel = "noopener noreferrer";
      } else {
        quickLineChannel.href = "#contact-info-card";
        quickLineChannel.removeAttribute("target");
        quickLineChannel.removeAttribute("rel");
      }
      const subSpan = quickLineChannel.querySelector('[data-i18n="contact.quickLineSub"]');
      if (subSpan && s.lineId) {
        subSpan.textContent = subSpan.textContent.replace("@theonesafety", s.lineId);
      }
    }
    const banner = (s.pageBanners && s.pageBanners.contact) || {
      titleTh: t("contact.breadcrumb"),
      titleEn: "Contact Us",
      subtitle: "",
      imageUrl: "assets/contact-helmet.jpg"
    };
    renderPageBanner("contact-banner-slot", banner, `<span aria-hidden="true">›</span><span>${escapeHtml(t("contact.breadcrumb"))}</span>`);

    const infoCard = document.getElementById("contact-info-card");
    if (infoCard) {
      const fbUrl = sanitizeExternalUrl(s.facebookUrl);
      const ytUrl = sanitizeExternalUrl(s.youtubeUrl);
      infoCard.innerHTML = `
        <div class="contact-card-head">
          <span class="contact-card-icon" aria-hidden="true">${getIconSvg("inhouse", 24)}</span>
          <div><h2>${escapeHtml(t("contact.infoHeading"))}</h2></div>
        </div>
        <ul class="contact-detail-list">
          <li>
            <span class="contact-item-badge contact-item-badge--gold">${getIconSvg("pin", 18)}</span>
            <div>
              <strong>${escapeHtml(s.companyFullNameTh || "บริษัท เดอะ วัน เซฟตี้ เทรนนิ่ง จำกัด")}</strong>
              <small>${escapeHtml(s.companyFullNameEn || "THE ONE SAFETY TRAINING CO., LTD.")}</small>
              <p>${escapeHtml(s.address || "")}</p>
            </div>
          </li>
          <li>
            <span class="contact-item-badge contact-item-badge--gold">${getIconSvg("phone", 18)}</span>
            <div>
              <strong>${escapeHtml(t("contact.phoneHeading"))}</strong>
              <p>Public: <a href="tel:${escapeHtml(String(s.primaryPhone || "").replace(/[^0-9+]/g, ""))}">${escapeHtml(s.primaryPhone || "")}</a> • In-House: <a href="tel:${escapeHtml(String(s.inhousePhone || "").replace(/[^0-9+]/g, ""))}">${escapeHtml(s.inhousePhone || "")}</a>${s.irataPhone ? ` • IRATA: ${escapeHtml(s.irataPhone)}` : ""}</p>
            </div>
          </li>
          <li>
            <span class="contact-item-badge contact-item-badge--gold">${getIconSvg("mail", 18)}</span>
            <div>
              <strong>${escapeHtml(t("contact.emailHeading"))}</strong>
              <p><a href="mailto:${escapeHtml(s.email || "")}">${escapeHtml(s.email || "")}</a></p>
            </div>
          </li>
          <li>
            <span class="contact-item-badge contact-item-badge--line">LINE</span>
            <div class="contact-line-block">
              <strong>LINE Official</strong>
              <div class="contact-line-actions">
                ${lineUrl ? `<a href="${escapeHtml(lineUrl)}" target="_blank" rel="noopener noreferrer" class="contact-line-id-link">${escapeHtml(s.lineId || "@theonesafety")}</a>` : `<span>${escapeHtml(s.lineId || "@theonesafety")}</span>`}
                ${lineUrl ? `<a href="${escapeHtml(lineUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm contact-line-add-btn">${escapeHtml(t("contact.lineAddBtn"))}</a>` : ""}
              </div>
              ${lineQrUrl ? `<div class="contact-line-qr-box"><img src="${escapeHtml(lineQrUrl)}" alt="LINE QR Code ${escapeHtml(s.lineId || "@theonesafety")}" loading="lazy"><span>${escapeHtml(t("contact.lineScanQr"))}</span></div>` : ""}
            </div>
          </li>
          ${
            fbUrl
              ? `<li>
                   <span class="contact-item-badge contact-item-badge--fb">f</span>
                   <div>
                     <strong>Facebook</strong>
                     <p><a href="${escapeHtml(fbUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.facebookLabel || "THE ONE Safety Training")}</a></p>
                   </div>
                 </li>`
              : ""
          }
          ${
            ytUrl
              ? `<li>
                   <span class="contact-item-badge contact-item-badge--yt">▶</span>
                   <div>
                     <strong>YouTube</strong>
                     <p><a href="${escapeHtml(ytUrl)}" target="_blank" rel="noopener noreferrer">THE ONE Safety Channel</a></p>
                   </div>
                 </li>`
              : ""
          }
        </ul>
        <div class="contact-info-note">
          <strong>${escapeHtml(t("contact.taxTitle"))}</strong>
          <span>${escapeHtml(s.taxBenefitNote || "")}</span>
        </div>
      `;
    }

    const courseSelect = document.getElementById("cnt-course");
    if (courseSelect) {
      const activeCourses = (db.courses || []).filter((c) => c.active !== false);
      courseSelect.innerHTML = `<option value="">${escapeHtml(t("contact.coursePlaceholder"))}</option>` +
        activeCourses.map((rawC) => {
          const c = i18n() ? i18n().localizeCourse(rawC) : rawC;
          return `<option value="${escapeHtml(c.id)}">${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`;
        }).join("");
    }

    const locHours = document.getElementById("contact-location-hours-grid");
    if (locHours) {
      const rawAddress = String((db.siteSettings && db.siteSettings.address) || "THE ONE SAFETY TRAINING").trim();
      const addressText = String(s.address || rawAddress).trim();
      const rawMapUrl = sanitizeExternalUrl(s.mapUrl);
      const isStaleTuDomeUrl = rawMapUrl && /ทียู|tu.?dome/i.test(decodeURIComponent(rawMapUrl)) && !/ทียู|ธรรมศาสตร์/i.test(rawAddress);
      const mapUrl = (!rawMapUrl || isStaleTuDomeUrl)
        ? `https://maps.google.com/?q=${encodeURIComponent(rawAddress)}`
        : rawMapUrl;
      let mapEmbedUrl = "";
      if (/\/maps\/embed|[?&]output=embed/i.test(mapUrl)) {
        mapEmbedUrl = mapUrl;
      } else {
        const qMatch = mapUrl.match(/[?&](?:q|query)=([^&]+)/i);
        const queryPlace = qMatch ? decodeURIComponent(qMatch[1].replace(/\+/g, " ")) : rawAddress;
        mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(queryPlace)}&z=15&ie=UTF8&output=embed`;
      }
      locHours.innerHTML = `
        <article class="contact-bottom-card">
          <div class="contact-card-head">
            <span class="contact-card-icon" aria-hidden="true">${getIconSvg("pin", 22)}</span>
            <div><h3>${escapeHtml(t("contact.mapHeading"))}</h3></div>
          </div>
          <div class="contact-map-frame-wrap">
            <iframe
              class="contact-map-iframe"
              src="${escapeHtml(mapEmbedUrl)}"
              title="${escapeHtml(s.companyFullNameTh || "THE ONE SAFETY TRAINING")}"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              allowfullscreen></iframe>
            <div class="contact-map-address-strip">
              <span class="map-pin-dot" aria-hidden="true">${getIconSvg("pin", 18)}</span>
              <div>
                <strong>${escapeHtml(s.brandName || "THE ONE")} ${escapeHtml(s.brandSubtitle || "SAFETY TRAINING")}</strong>
                <small>${escapeHtml(addressText)}</small>
              </div>
            </div>
          </div>
          <div style="margin-top:0.85rem;text-align:center">
            <a href="${escapeHtml(mapUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-gold btn-sm">${escapeHtml(t("contact.mapBtn"))}</a>
          </div>
        </article>

        <article class="contact-bottom-card contact-hours-card">
          <div class="contact-hours-copy">
            <div class="contact-card-head">
              <span class="contact-card-icon" aria-hidden="true">${getIconSvg("clock", 22)}</span>
              <div><h3>${escapeHtml(t("contact.hoursHeading"))}</h3></div>
            </div>
            <ul class="contact-hours-list">
              <li><span class="contact-item-badge contact-item-badge--gold">${getIconSvg("calendar", 16)}</span><div><strong>${escapeHtml(t("contact.hoursNormal"))}</strong><p>${escapeHtml(s.officeHoursWeekday || "")}</p></div></li>
              <li><span class="contact-item-badge contact-item-badge--gold">${getIconSvg("calendar", 16)}</span><div><strong>${escapeHtml(t("contact.hoursHoliday"))}</strong><p>${escapeHtml(s.officeHoursWeekend || "")}</p></div></li>
            </ul>
          </div>
          <div class="contact-hours-photo">
            <img src="${escapeHtml(resolveOptimizedAssetUrl(s.contactHoursImageUrl || "assets/office-building.jpg"))}" alt="THE ONE SAFETY TRAINING" loading="lazy">
          </div>
        </article>
      `;
    }
  }

  function renderKnowledgeView(db, state) {
    const s = getLocalizedSettings(db);
    const banner = (s.pageBanners && s.pageBanners.knowledge) || {
      titleTh: t("knowledge.breadcrumb"),
      titleEn: "Safety Knowledge Hub",
      subtitle: "",
      imageUrl: "assets/training-kpo.jpg"
    };
    const sub = state.knowledgeTab || "assessment";
    const subLabels = {
      assessment: t("nav.assessment"),
      laws: t("nav.lawsFull"),
      instructors: t("nav.instructorsFull")
    };
    renderPageBanner(
      "knowledge-banner-slot",
      banner,
      `<span aria-hidden="true">›</span><span>${escapeHtml(t("knowledge.breadcrumb"))}</span><span aria-hidden="true">›</span><span>${escapeHtml(subLabels[sub] || "")}</span>`
    );

    document.querySelectorAll("[data-knowledge-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.knowledgeTab === sub);
    });
    document.querySelectorAll("[data-knowledge-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.knowledgePanel !== sub;
    });
  }

  function switchView(db, state, viewName, options) {
    const valid = ["home", "about", "courses", "course-detail", "schedule", "services", "projects", "contact", "knowledge"];
    const target = valid.includes(viewName) ? viewName : "home";
    state.currentView = target;

    if (options && options.courseId) state.selectedCourseId = options.courseId;
    if (options && options.knowledgeTab) state.knowledgeTab = options.knowledgeTab;

    document.querySelectorAll(".app-view").forEach((el) => {
      const isMatch = el.dataset.view === target;
      el.hidden = !isMatch;
      el.classList.toggle("is-active", isMatch);
    });

    const activeNavTarget = target === "course-detail" ? "courses" : (target === "projects" ? "about" : target);
    document.querySelectorAll("#primary-nav a.nav-link[data-route]").forEach((link) => {
      link.classList.toggle("is-active", link.dataset.route === activeNavTarget);
    });

    if (target === "course-detail") renderCourseDetailView(db, state);
    if (target === "knowledge") renderKnowledgeView(db, state);

    if (!options || options.scroll !== false) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  window.TheOneSafetyUI = {
    escapeHtml,
    formatMoney,
    formatThaiDate,
    formatThaiDateRange,
    getScheduleStatusMeta,
    getRosterExpiryMeta,
    ATTENDANCE_LABELS,
    openDialog,
    closeDialog,
    showToast,
    switchView,
    renderAll(db, state) {
      const page = document.body.dataset.page || "home";
      renderSiteChrome(db, state);
      renderSharedCtaBanner(db);
      if (page === "home") {
        renderTrainingGallery(db, state);
        renderHomeView(db);
      } else if (page === "about") {
        renderAboutView(db);
      } else if (page === "courses") {
        renderCoursesView(db, state);
        renderFeaturedCoursesCarousel(db, state);
        renderCategoryTabs(db, state);
        renderCourseGrid(db, state);
      } else if (page === "course-detail") {
        renderCourseDetailView(db, state);
      } else if (page === "schedule") {
        renderSchedules(db, state);
      } else if (page === "services") {
        renderServicesView(db);
      } else if (page === "projects") {
        renderProjectsView(db);
      } else if (page === "contact") {
        renderContactView(db);
      } else if (page === "knowledge") {
        renderQuizFactors(db, state);
        renderAssessmentResults(db, state);
        renderLawsSection(db, state);
        renderInstructorsSection(db, state);
        renderKnowledgeView(db, state);
      }
    },
    getActiveGallerySlides,
    renderTrainingGallery,
    updateTrainingSliderPosition,
    openGalleryLightbox,
    getCoursePopupList,
    renderCoursePromoPopup,
    openCoursePromoPopup,
    evaluateFactoryAssessment,
    renderAssessmentResults,
    renderLawsSection,
    renderInstructorsSection,
    openCourseDetailModal,
    openInstructorDetailModal,
    populateRegistrationForm,
    openBookingReceiptModal,
    openMemberPortalModal(db, user, activeMemberTab) {
      if (!user) return;
      const tab = activeMemberTab || "overview";
      document.getElementById("member-portal-subtitle").textContent = `${user.fullName} • ${user.company || "-"} (${user.email})`;
      document.querySelectorAll("#member-portal-tabs [data-member-tab]").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.memberTab === tab);
      });

      const myAssessments = (db.assessments || []).filter((a) => user.role === "admin" || a.userId === user.id);
      const myRegs = (db.registrations || []).filter((r) => user.role === "admin" || r.userId === user.id);
      const userCompNorm = String(user.company || "").trim().toLowerCase();
      const myRoster = (db.roster || []).filter((item) => {
        if (user.role === "admin") return true;
        if (item.userId && item.userId === user.id) return true;
        return Boolean(userCompNorm && String(item.company || "").trim().toLowerCase() === userCompNorm);
      });

      const body = document.getElementById("member-portal-body");

      if (tab === "overview") {
        const asmHtml = myAssessments.length
          ? myAssessments
              .map(
                (a) => `
                <li class="upcoming-mini-item">
                  <div>
                    <span class="upcoming-mini-date">${escapeHtml(formatThaiDate(String(a.createdAt || "").slice(0, 10)))} • ${escapeHtml(a.businessType)} (${escapeHtml(t("portal.peopleUnit", { n: Number(a.headcount) }))})</span>
                    <span class="upcoming-mini-title">${escapeHtml(a.lawsSummary || t("quiz.resTitle"))}</span>
                    <span class="upcoming-mini-meta">${escapeHtml(a.coursesSummary || "-")}</span>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:0.35rem;flex-shrink:0">
                    <button type="button" class="btn btn-sm btn-navy" data-action="load-saved-assessment" data-assessment-id="${escapeHtml(a.id)}">${escapeHtml(t("portal.viewFullPrint"))}</button>
                    <button type="button" class="btn btn-sm btn-accent" data-action="quote-saved-assessment" data-assessment-id="${escapeHtml(a.id)}">${escapeHtml(t("portal.requestQuote"))}</button>
                  </div>
                </li>`
              )
              .join("")
          : `<li class="upcoming-mini-item"><span class="upcoming-mini-meta">${escapeHtml(t("portal.noAssessments"))}</span></li>`;

        const regHtml = myRegs.length
          ? myRegs
              .map(
                (r) => `
                <li class="upcoming-mini-item">
                  <div>
                    <span class="upcoming-mini-date">${escapeHtml(r.bookingRef || r.id)} • ${escapeHtml(r.type)} • ${escapeHtml(t("receipt.seatsUnit", { n: Number(r.seats) }))} • ${escapeHtml(r.status)}</span>
                    <span class="upcoming-mini-title">${escapeHtml(r.courseTitle)}</span>
                    <span class="upcoming-mini-meta">${escapeHtml(r.scheduleLabel || "-")}</span>
                  </div>
                  <button type="button" class="btn btn-sm btn-outline" data-action="view-booking-receipt" data-reg-id="${escapeHtml(r.id)}">${escapeHtml(t("portal.viewReceipt"))}</button>
                </li>`
              )
              .join("")
          : `<li class="upcoming-mini-item"><span class="upcoming-mini-meta">${escapeHtml(t("portal.noRegs"))}</span></li>`;

        body.innerHTML = `
          <div class="detail-grid">
            <div class="detail-section">
              <h3>${escapeHtml(t("portal.savedAssessments", { n: myAssessments.length }))}</h3>
              <ul class="upcoming-mini-list">${asmHtml}</ul>
            </div>
            <div class="detail-section">
              <h3>${escapeHtml(t("portal.savedRegs", { n: myRegs.length }))}</h3>
              <ul class="upcoming-mini-list">${regHtml}</ul>
            </div>
          </div>
        `;
      } else if (tab === "roster") {
        const passedCount = myRoster.filter((r) => r.attendance === "passed").length;
        const expiringCount = myRoster.filter((r) => getRosterExpiryMeta(r.expiryDate).state === "expiring").length;
        const expiredCount = myRoster.filter((r) => getRosterExpiryMeta(r.expiryDate).state === "expired").length;

        const courseOptions = db.courses
          .filter((c) => c.active !== false)
          .map((rawC) => {
            const c = i18n() ? i18n().localizeCourse(rawC) : rawC;
            return `<option value="${escapeHtml(c.id)}">${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`;
          })
          .join("");

        const rosterRows = myRoster.length
          ? myRoster
              .map((r) => {
                const att = getAttendanceMeta(r.attendance);
                const exp = getRosterExpiryMeta(r.expiryDate);
                return `
                  <tr>
                    <td>
                      <strong>${escapeHtml(r.fullName)}</strong><br>
                      <small style="color:var(--color-muted)">${escapeHtml(r.employeeCode || "-")} • ${escapeHtml(r.company || "-")}</small>
                    </td>
                    <td>
                      ${escapeHtml(r.courseTitle || "-")}<br>
                      <small style="color:var(--color-muted)">${escapeHtml(formatThaiDate(r.trainingDate))}</small>
                    </td>
                    <td><span class="${att.cls}">${escapeHtml(att.label)}</span></td>
                    <td>${escapeHtml(r.certificateNo || "-")}</td>
                    <td>
                      ${r.expiryDate ? `${escapeHtml(formatThaiDate(r.expiryDate))}<br>` : ""}
                      <span class="${exp.cls}">${escapeHtml(exp.label)}</span>
                    </td>
                  </tr>`;
              })
              .join("")
          : `<tr><td colspan="5" style="text-align:center">${escapeHtml(t("portal.noRoster"))}</td></tr>`;

        body.innerHTML = `
          <div class="detail-grid">
            <div class="roster-kpi-grid">
              <div class="gate-stat-pill"><strong>${escapeHtml(t("portal.peopleUnit", { n: myRoster.length }))}</strong><span>${escapeHtml(t("portal.totalRoster"))}</span></div>
              <div class="gate-stat-pill"><strong>${escapeHtml(t("portal.peopleUnit", { n: passedCount }))}</strong><span>${escapeHtml(t("portal.passedRoster"))}</span></div>
              <div class="gate-stat-pill"><strong>${escapeHtml(t("portal.itemsUnit", { n: expiringCount }))}</strong><span>${escapeHtml(t("portal.expiringRoster"))}</span></div>
              <div class="gate-stat-pill"><strong>${escapeHtml(t("portal.itemsUnit", { n: expiredCount }))}</strong><span>${escapeHtml(t("portal.expiredRoster"))}</span></div>
            </div>

            <div class="admin-card">
              <h3>${escapeHtml(t("portal.addRosterTitle"))}</h3>
              <form id="member-add-roster-form" class="form-stack">
                <div class="form-row">
                  <div class="form-group">
                    <label>${escapeHtml(t("portal.traineeName"))} <span class="req">*</span></label>
                    <input name="fullName" type="text" required placeholder="${escapeHtml(t("reg.fullnamePlaceholder"))}">
                  </div>
                  <div class="form-group">
                    <label>${escapeHtml(t("portal.empCode"))}</label>
                    <input name="employeeCode" type="text" placeholder="EMP-099">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>${escapeHtml(t("reg.course"))}</label>
                    <select name="courseId">${courseOptions}</select>
                  </div>
                  <div class="form-group">
                    <label>${escapeHtml(t("portal.trainingDate"))}</label>
                    <input name="trainingDate" type="date">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>${escapeHtml(t("reg.phone"))}</label>
                    <input name="phone" type="tel" placeholder="08X-XXX-XXXX">
                  </div>
                  <div class="form-group">
                    <label>${escapeHtml(t("reg.notes"))}</label>
                    <input name="notes" type="text" placeholder="${escapeHtml(t("reg.notesPlaceholder"))}">
                  </div>
                </div>
                <div>
                  <button type="submit" class="btn btn-accent btn-sm">${escapeHtml(t("portal.addRosterBtn"))}</button>
                </div>
              </form>
            </div>

            <div class="table-card">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>${escapeHtml(t("portal.colTrainee"))}</th>
                    <th>${escapeHtml(t("portal.colCourseDate"))}</th>
                    <th>${escapeHtml(t("portal.colAtt"))}</th>
                    <th>${escapeHtml(t("portal.colCertNo"))}</th>
                    <th>${escapeHtml(t("portal.colExpiry"))}</th>
                  </tr>
                </thead>
                <tbody>${rosterRows}</tbody>
              </table>
            </div>
          </div>
        `;
      } else {
        body.innerHTML = `
          <div class="detail-grid">
            <div class="admin-card">
              <h3>${escapeHtml(t("portal.editProfileTitle"))}</h3>
              <form id="member-profile-form" class="form-stack">
                <div class="form-group">
                  <label>${escapeHtml(t("portal.emailAccount"))}</label>
                  <input type="email" value="${escapeHtml(user.email || "")}" disabled>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label for="prof-fullname">${escapeHtml(t("reg.fullname"))} <span class="req">*</span></label>
                    <input id="prof-fullname" name="fullName" type="text" required value="${escapeHtml(user.fullName || "")}">
                  </div>
                  <div class="form-group">
                    <label for="prof-phone">${escapeHtml(t("reg.phone"))} <span class="req">*</span></label>
                    <input id="prof-phone" name="phone" type="tel" required value="${escapeHtml(user.phone || "")}">
                  </div>
                </div>
                <div class="form-group">
                  <label for="prof-company">${escapeHtml(t("reg.company"))}</label>
                  <input id="prof-company" name="company" type="text" value="${escapeHtml(user.company || "")}">
                </div>
                <div>
                  <button type="submit" class="btn btn-accent btn-sm">${escapeHtml(t("portal.saveProfileBtn"))}</button>
                </div>
              </form>
            </div>

            <div class="admin-card">
              <h3>${escapeHtml(t("portal.changePwTitle"))}</h3>
              <form id="member-change-pw-form" class="form-stack">
                <div class="form-row">
                  <div class="form-group">
                    <label for="mem-cur-pw">${escapeHtml(t("portal.curPw"))} <span class="req">*</span></label>
                    <input id="mem-cur-pw" name="currentPassword" type="password" required>
                  </div>
                  <div class="form-group">
                    <label for="mem-new-pw">${escapeHtml(t("portal.newPw"))} <span class="req">*</span></label>
                    <input id="mem-new-pw" name="newPassword" type="password" minlength="6" required>
                  </div>
                </div>
                <div>
                  <button type="submit" class="btn btn-navy btn-sm">${escapeHtml(t("portal.updatePwBtn"))}</button>
                </div>
              </form>
            </div>
          </div>
        `;
      }

      openDialog("member-portal-dialog");
    }
  };
})();
