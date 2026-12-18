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

  function i18n() {
    return window.SafesiriI18n;
  }

  function t(key, vars) {
    return i18n() ? i18n().t(key, vars) : key;
  }

  function formatMoney(num) {
    const n = Number(num || 0);
    return n.toLocaleString("th-TH");
  }

  function formatThaiDate(isoDate) {
    if (i18n()) return i18n().formatDate(isoDate);
    if (!isoDate) return "-";
    const parts = String(isoDate).split("-");
    if (parts.length !== 3) return isoDate;
    const year = Number(parts[0]) + 543;
    const monthIdx = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    return `${day} ${THAI_MONTHS_SHORT[monthIdx] || parts[1]} ${year}`;
  }

  function formatThaiDateRange(startDate, endDate) {
    if (i18n()) return i18n().formatDateRange(startDate, endDate);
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
    if (i18n()) return i18n().formatMonthKey(monthKey);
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
    if (!expiryDate) return { label: "ไม่มีกำหนดหมดอายุ", cls: "badge", state: "none", daysLeft: null };
    const exp = new Date(String(expiryDate) + "T00:00:00");
    if (Number.isNaN(exp.getTime())) return { label: expiryDate, cls: "badge", state: "none", daysLeft: null };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      return { label: `หมดอายุแล้ว (${Math.abs(diffDays)} วัน)`, cls: "badge badge-danger", state: "expired", daysLeft: diffDays };
    }
    if (diffDays <= 60) {
      return { label: `ใกล้หมดอายุ (${diffDays} วัน)`, cls: "badge badge-amber", state: "expiring", daysLeft: diffDays };
    }
    return { label: `ปกติ (เหลือ ${diffDays} วัน)`, cls: "badge badge-teal", state: "valid", daysLeft: diffDays };
  }

  const ATTENDANCE_LABELS = {
    registered: { label: "ลงทะเบียนแล้ว", cls: "badge" },
    attended: { label: "เข้าอบรมแล้ว", cls: "badge badge-amber" },
    passed: { label: "สอบผ่าน / ออกวุฒิบัตร", cls: "badge badge-teal" },
    failed: { label: "ไม่ผ่านเกณฑ์", cls: "badge badge-danger" },
    absent: { label: "ขาดอบรม", cls: "badge badge-danger" }
  };

  let lastPointerAnchor = null;
  document.addEventListener("pointerdown", (e) => {
    lastPointerAnchor = { x: e.clientX, y: e.clientY, time: performance.now() };
  }, { passive: true });

  const dialogCloseTimers = new WeakMap();
  const dialogSwipeWired = new WeakSet();

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function rubberband(overshoot, dimension, constant) {
    const k = constant == null ? 0.45 : constant;
    return (overshoot * dimension * k) / (dimension + k * Math.abs(overshoot));
  }

  function wireDialogGestures(dlg) {
    if (!dlg || dialogSwipeWired.has(dlg)) return;
    dialogSwipeWired.add(dlg);

    dlg.addEventListener("cancel", (e) => {
      e.preventDefault();
      closeDialog(dlg);
    });

    const handleTargets = dlg.querySelectorAll(".modal-sheet-grabber, .modal-header");
    handleTargets.forEach((handle) => {
      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        if (e.target.closest("button, a, input, select, textarea, label")) return;
        if (prefersReducedMotion()) return;

        const startY = e.clientY;
        let currentDy = 0;
        const samples = [{ y: startY, t: performance.now() }];
        dlg.classList.add("is-dragging");
        try { handle.setPointerCapture(e.pointerId); } catch (_err) {}

        function onMove(ev) {
          const rawDy = ev.clientY - startY;
          currentDy = rawDy >= 0 ? rawDy : rubberband(rawDy, 160, 0.35);
          const scale = rawDy > 0 ? Math.max(0.965, 1 - currentDy / 2400) : 1;
          dlg.style.transform = `translate3d(0, ${currentDy.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
          const now = performance.now();
          samples.push({ y: ev.clientY, t: now });
          if (samples.length > 5) samples.shift();
        }

        function onEnd() {
          handle.removeEventListener("pointermove", onMove);
          handle.removeEventListener("pointerup", onEnd);
          handle.removeEventListener("pointercancel", onEnd);
          dlg.classList.remove("is-dragging");

          const last = samples[samples.length - 1];
          const first = samples[0];
          const dt = Math.max(1, last.t - first.t);
          const velocity = ((last.y - first.y) / dt) * 1000; // px/s
          const projected = currentDy + (velocity / 1000) * 0.992 / (1 - 0.992) * 0.25;

          if (currentDy > 110 || (currentDy > 24 && projected > 140)) {
            closeDialog(dlg);
          } else {
            dlg.style.transform = "";
          }
        }

        handle.addEventListener("pointermove", onMove);
        handle.addEventListener("pointerup", onEnd);
        handle.addEventListener("pointercancel", onEnd);
      });
    });
  }

  function openDialog(target, triggerEl) {
    const dlg = typeof target === "string" ? document.getElementById(target) : target;
    if (!dlg) return;

    const pendingTimer = dialogCloseTimers.get(dlg);
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      dialogCloseTimers.delete(dlg);
    }

    wireDialogGestures(dlg);
    dlg.classList.remove("is-closing");
    dlg.style.transform = "";

    let originX = "50%";
    let originY = "46%";
    const anchorRect = triggerEl && triggerEl.getBoundingClientRect ? triggerEl.getBoundingClientRect() : null;
    const ax = anchorRect ? anchorRect.left + anchorRect.width / 2 : (lastPointerAnchor && performance.now() - lastPointerAnchor.time < 500 ? lastPointerAnchor.x : null);
    const ay = anchorRect ? anchorRect.top + anchorRect.height / 2 : (lastPointerAnchor && performance.now() - lastPointerAnchor.time < 500 ? lastPointerAnchor.y : null);
    if (ax != null && ay != null) {
      const oxPct = Math.max(18, Math.min(82, (ax / Math.max(1, window.innerWidth)) * 100));
      const oyPct = Math.max(14, Math.min(86, (ay / Math.max(1, window.innerHeight)) * 100));
      originX = `${oxPct.toFixed(1)}%`;
      originY = `${oyPct.toFixed(1)}%`;
    }
    dlg.style.transformOrigin = `${originX} ${originY}`;

    if (!dlg.open) {
      dlg.showModal();
    }
  }

  function closeDialog(target) {
    const dlg = typeof target === "string" ? document.getElementById(target) : target;
    if (!dlg || !dlg.open) return;

    if (prefersReducedMotion()) {
      dlg.style.transform = "";
      dlg.classList.remove("is-closing");
      dlg.close();
      return;
    }

    if (dlg.classList.contains("is-closing")) return;
    dlg.classList.add("is-closing");
    dlg.style.transform = "";

    const finish = () => {
      const tid = dialogCloseTimers.get(dlg);
      if (tid) {
        clearTimeout(tid);
        dialogCloseTimers.delete(dlg);
      }
      dlg.classList.remove("is-closing");
      dlg.style.transform = "";
      if (dlg.open) dlg.close();
    };

    const timer = setTimeout(finish, 230);
    dialogCloseTimers.set(dlg, timer);
  }

  function showToast(message, variant) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const isErr = variant === "error";
    const el = document.createElement("div");
    el.className = `toast ${isErr ? "toast-error" : "toast-success"}`;
    const iconSvg = isErr
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="8.5 12.5 11 15 15.8 9.5"></polyline></svg>`;
    el.innerHTML = `<span class="toast-icon" aria-hidden="true">${iconSvg}</span><span class="toast-msg">${escapeHtml(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.classList.add("is-leaving");
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  function renderSiteChrome(db, state) {
    if (i18n()) i18n().applyStaticTranslations();
    const s = i18n() ? i18n().localizeSiteSettings(db.siteSettings) : db.siteSettings;
    const logoSrc = s.logoUrl || "assets/the-one-logo.jpg";
    document.title = `${s.brandName} — ${s.brandSubtitle || "SAFETY TRAINING"}`;
    document.getElementById("brand-name").textContent = s.brandName;
    document.getElementById("brand-subtitle").textContent = s.brandSubtitle;
    const brandLogoImg = document.getElementById("brand-logo-img");
    if (brandLogoImg) brandLogoImg.src = logoSrc;
    const shortUtilityLicense = String(s.heroEyebrow || "")
      .replace(/^ศูนย์ฝึกอบรมความปลอดภัยในการทำงาน\s*[•|-]\s*/i, "")
      .replace(/^Occupational Safety Training Center\s*[•|-]\s*/i, "")
      .replace(/^职业安全培训中心\s*[•|-]\s*/i, "");
    document.getElementById("utility-license").textContent = shortUtilityLicense;
    const phoneLink = document.getElementById("utility-phone");
    phoneLink.textContent = `${t("utility.telPrefix")}: ${s.primaryPhone}`;
    phoneLink.href = `tel:${s.primaryPhone.replace(/[^0-9+]/g, "")}`;
    document.getElementById("utility-line").textContent = `LINE: ${s.lineId}`;

    const modeBadge = document.getElementById("storage-mode-badge");
    if (modeBadge) {
      if (window.SafesiriStorage.mode === "gas") {
        modeBadge.textContent = "Google Sheets DB";
        modeBadge.title = "เชื่อมต่อฐานข้อมูล Google Sheets ผ่าน Apps Script";
      } else if (window.SafesiriStorage.mode === "server") {
        modeBadge.textContent = "Server Sync (db.json)";
        modeBadge.title = "บันทึกข้อมูลจริงลงไฟล์ data/db.json บนเครื่อง";
      } else {
        modeBadge.textContent = "Local Browser Mode";
        modeBadge.title = "บันทึกข้อมูลในเบราว์เซอร์ (รองรับ Export/Import JSON)";
      }
    }

    const memberSlot = document.getElementById("member-utility-slot");
    if (memberSlot) {
      if (state.currentUser) {
        const isAdminUser = state.currentUser.role === "admin";
        const displayName = isAdminUser ? "Admin The One safety" : state.currentUser.fullName;
        const displayCompany = !isAdminUser && state.currentUser.company ? ` (${escapeHtml(state.currentUser.company)})` : "";
        memberSlot.innerHTML = `
          <span class="member-greeting">${escapeHtml(t("utility.hello"))} <strong>${escapeHtml(displayName)}</strong>${displayCompany}</span>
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
    annBar.hidden = !s.announcementEnabled || !s.announcementText;
    document.getElementById("announcement-text").textContent = s.announcementText || "";

    document.getElementById("hero-eyebrow").textContent = s.heroEyebrow;
    document.getElementById("hero-title").textContent = s.heroTitle;
    document.getElementById("hero-description").textContent = s.heroDescription;
    document.getElementById("tax-benefit-text").textContent = s.taxBenefitNote;
    document.getElementById("inhouse-phone-display").textContent = s.inhousePhone;

    document.getElementById("footer-brand-name").textContent = s.brandName;
    document.getElementById("footer-copyright-brand").textContent = s.brandName;
    document.getElementById("footer-address").textContent = s.address;
    document.getElementById("footer-phone-public").textContent = s.primaryPhone;
    document.getElementById("footer-phone-inhouse").textContent = s.inhousePhone;
    document.getElementById("footer-phone-irata").textContent = s.irataPhone;
    document.getElementById("footer-email").textContent = s.email;
    document.getElementById("footer-line").textContent = s.lineId;
    const curYear = new Date().getFullYear();
    document.getElementById("footer-year").textContent = String((!i18n() || i18n().getLang() === "th") ? curYear + 543 : curYear);

    const floatingEl = document.getElementById("floating-fb-logo");
    if (floatingEl) {
      let fbRaw = String(s.facebookUrl || "").trim();
      if (fbRaw && !/^https?:\/\//i.test(fbRaw)) {
        fbRaw = /^[\w.-]+\.[a-z]{2,}/i.test(fbRaw) ? `https://${fbRaw}` : "";
      }
      let safeFbUrl = "";
      if (fbRaw) {
        try {
          const parsed = new URL(fbRaw);
          if (parsed.protocol === "http:" || parsed.protocol === "https:") safeFbUrl = parsed.href;
        } catch (_err) {}
      }
      const showFloating = s.floatingLogoEnabled !== false;
      floatingEl.hidden = !showFloating;
      if (showFloating) {
        floatingEl.href = safeFbUrl || "https://www.facebook.com";
        const floatImg = document.getElementById("floating-fb-img");
        if (floatImg) floatImg.src = logoSrc;
        const floatTip = document.getElementById("floating-fb-tooltip");
        if (floatTip) floatTip.textContent = `Facebook: ${s.brandName || "The One safety"}`;
      }
    }

    const statsGrid = document.getElementById("hero-stats-grid");
    statsGrid.innerHTML = (s.stats || [])
      .map(
        (st) => `
        <div class="stat-tile">
          <strong>${escapeHtml(st.value)}</strong>
          <span>${escapeHtml(st.label)}</span>
        </div>`
      )
      .join("");

    const upcomingList = document.getElementById("hero-upcoming-list");
    const openRounds = db.schedules
      .filter((sch) => sch.status !== "closed")
      .slice()
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .slice(0, 3);

    if (openRounds.length === 0) {
      upcomingList.innerHTML = `<li class="upcoming-mini-item"><span class="upcoming-mini-meta">${escapeHtml(t("hero.noRounds"))}</span></li>`;
    } else {
      upcomingList.innerHTML = openRounds
        .map((sch) => {
          const rawCourse = db.courses.find((c) => c.id === sch.courseId);
          const course = rawCourse && i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
          return `
            <li class="upcoming-mini-item">
              <div>
                <span class="upcoming-mini-date">${escapeHtml(formatThaiDateRange(sch.startDate, sch.endDate))}</span>
                <span class="upcoming-mini-title">${escapeHtml(course ? course.title : "Training Course")}</span>
                <span class="upcoming-mini-meta">${escapeHtml(sch.province)} • ${escapeHtml(t("hero.seatsLeft", { n: Number(sch.seatsLeft) }))}</span>
              </div>
              <button type="button" class="btn btn-sm btn-outline" data-action="register-schedule" data-schedule-id="${escapeHtml(sch.id)}" data-course-id="${escapeHtml(sch.courseId)}">${escapeHtml(t("hero.bookBtn"))}</button>
            </li>`;
        })
        .join("");
    }

    const adminBar = document.getElementById("admin-session-bar");
    const adminEntryBtn = document.getElementById("admin-entry-btn");
    adminBar.hidden = !state.isAdmin;
    adminEntryBtn.innerHTML = state.isAdmin
      ? `<span>${escapeHtml(t("utility.adminOpen"))}</span>`
      : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg><span>${escapeHtml(t("utility.adminLogin"))}</span>`;
  }

  function renderCategoryTabs(db, state) {
    const bar = document.getElementById("category-filter-bar");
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

        const mediaHtml = course.imageUrl
          ? `<div class="course-card-media course-card-media--photo">
               <img src="${escapeHtml(course.imageUrl)}" alt="${escapeHtml(course.title)}" loading="lazy" referrerpolicy="no-referrer">
               ${course.featured ? `<span class="course-featured-flag course-featured-flag--overlay">${escapeHtml(t("courses.featured"))}</span>` : ""}
             </div>`
          : `<div class="course-card-media course-card-headband" style="--cat-color:${escapeHtml(catColor)}">
               <div class="course-headband-left">
                 <span class="course-code-pill">${escapeHtml(course.code)}</span>
                 <span class="cat-dot" style="background:${escapeHtml(catColor)}" aria-hidden="true"></span>
                 <span class="course-cat-label">${escapeHtml(cat ? cat.name : "")}</span>
               </div>
               ${course.featured ? `<span class="course-featured-flag">${escapeHtml(t("courses.featured"))}</span>` : ""}
             </div>`;

        const formatBadges = (course.formats || [])
          .map((fmt) => `<span class="badge badge-subtle">${escapeHtml(fmt)}</span>`)
          .join("");

        const hiddenBadge = course.active === false ? `<span class="badge badge-danger">${escapeHtml(t("courses.hidden"))}</span>` : "";

        return `
          <article class="course-card">
            ${mediaHtml}
            <div class="course-card-body">
              <div class="course-card-tags">
                ${formatBadges}
                ${hiddenBadge}
              </div>
              <h3 class="course-card-title">${escapeHtml(course.title)}</h3>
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
                       <span>${escapeHtml(t("courses.nextRound", { date: formatThaiDateRange(nextRound.startDate, nextRound.endDate), province: nextRound.province }))}</span>
                     </div>`
                  : ""
              }

              <div class="course-meta-list">
                <div class="course-meta-row">
                  <span>${escapeHtml(t("courses.durationLabel"))}</span>
                  <strong>${escapeHtml(course.duration)}</strong>
                </div>
                <div class="course-meta-row">
                  <span>${escapeHtml(t("courses.publicFeeLabel"))}</span>
                  <strong>${escapeHtml(t("courses.bahtPerPerson", { price: formatMoney(course.pricePublic) }))}</strong>
                </div>
              </div>

              <div class="course-card-actions">
                <button type="button" class="btn btn-outline btn-sm" data-action="view-course" data-course-id="${escapeHtml(course.id)}">${escapeHtml(t("courses.detailBtn"))}</button>
                <button type="button" class="btn btn-accent btn-sm" data-action="register-course" data-course-id="${escapeHtml(course.id)}">${escapeHtml(t("courses.registerBtn"))}</button>
              </div>

              ${
                state.isAdmin
                  ? `<div class="course-card-admin-strip">
                       <button type="button" class="btn btn-navy btn-sm flex-1" data-action="admin-edit-course" data-course-id="${escapeHtml(course.id)}">${escapeHtml(t("courses.adminEdit"))}</button>
                       <button type="button" class="btn btn-outline btn-sm" data-action="admin-toggle-course" data-course-id="${escapeHtml(course.id)}">${escapeHtml(course.active === false ? t("courses.adminShow") : t("courses.adminHide"))}</button>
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
    const monthSelect = document.getElementById("schedule-month-filter");
    const provinceSelect = document.getElementById("schedule-province-filter");
    const tbody = document.getElementById("schedule-table-body");
    const emptyEl = document.getElementById("schedule-empty");

    const months = Array.from(new Set(db.schedules.map((s) => (s.startDate || "").slice(0, 7)).filter(Boolean))).sort();
    const provinces = Array.from(new Set(db.schedules.map((s) => s.province).filter(Boolean))).sort();

    monthSelect.innerHTML = `<option value="ALL">${escapeHtml(t("schedule.allMonths"))}</option>` +
      months.map((m) => `<option value="${escapeHtml(m)}" ${state.scheduleMonth === m ? "selected" : ""}>${escapeHtml(formatMonthKeyLabel(m))}</option>`).join("");

    provinceSelect.innerHTML = `<option value="ALL">${escapeHtml(t("schedule.allLocations"))}</option>` +
      provinces.map((p) => `<option value="${escapeHtml(p)}" ${state.scheduleProvince === p ? "selected" : ""}>${escapeHtml(p)}</option>`).join("");

    const filtered = db.schedules
      .filter((sch) => {
        if (state.scheduleMonth !== "ALL" && !(sch.startDate || "").startsWith(state.scheduleMonth)) return false;
        if (state.scheduleProvince !== "ALL" && sch.province !== state.scheduleProvince) return false;
        return true;
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));

    if (filtered.length === 0) {
      tbody.innerHTML = "";
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    tbody.innerHTML = filtered
      .map((sch) => {
        const rawCourse = db.courses.find((c) => c.id === sch.courseId);
        const course = rawCourse && i18n() ? i18n().localizeCourse(rawCourse) : rawCourse;
        const statusMeta = getScheduleStatusMeta(sch);
        const isDisabled = sch.status === "full" || sch.status === "closed" || Number(sch.seatsLeft) <= 0;

        return `
          <tr>
            <td data-label="${escapeHtml(t("schedule.colDate"))}">
              <strong>${escapeHtml(formatThaiDateRange(sch.startDate, sch.endDate))}</strong><br>
              <small class="muted-sub">${escapeHtml(sch.timeRange || "09:00 - 16:00")}</small>
            </td>
            <td data-label="${escapeHtml(t("schedule.colCourse"))}">
              <strong>${escapeHtml(course ? course.title : "Training Course")}</strong><br>
              <small class="muted-sub">${escapeHtml(course ? course.code : "")} • ${escapeHtml(sch.format || "Public")}</small>
            </td>
            <td data-label="${escapeHtml(t("schedule.colLocation"))}">
              ${escapeHtml(sch.location)}<br>
              <small class="muted-sub">${escapeHtml(sch.province)}</small>
            </td>
            <td data-label="${escapeHtml(t("schedule.colPrice"))}">
              <strong>${course ? `${formatMoney(course.pricePublic)} ${escapeHtml(t("courses.bahtShort"))}` : "-"}</strong>
            </td>
            <td data-label="${escapeHtml(t("schedule.colSeats"))}">
              <strong>${Number(sch.seatsLeft)}</strong> / ${Number(sch.capacity)}
            </td>
            <td data-label="${escapeHtml(t("schedule.colStatus"))}">
              <span class="${statusMeta.cls}">${statusMeta.label}</span>
            </td>
            <td data-label="${escapeHtml(t("schedule.colAction"))}">
              <button type="button" class="btn btn-sm ${isDisabled ? "btn-outline" : "btn-accent"}" ${isDisabled ? "disabled" : ""} data-action="register-schedule" data-schedule-id="${escapeHtml(sch.id)}" data-course-id="${escapeHtml(sch.courseId)}">
                ${escapeHtml(isDisabled ? t("schedule.statusFull") : t("courses.registerBtn"))}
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
             .map((sch) => {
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

    const courseMediaHtml = course.imageUrl
      ? `<div class="detail-course-cover"><img src="${escapeHtml(course.imageUrl)}" alt="${escapeHtml(course.title)}" referrerpolicy="no-referrer"></div>`
      : "";

    document.getElementById("course-detail-body").innerHTML = `
      <div class="detail-grid">
        ${courseMediaHtml}
        <p class="no-margin">${escapeHtml(course.summary)}</p>
        <div class="detail-info-cards">
          <div class="detail-info-box"><span>${escapeHtml(t("detail.duration"))}</span><strong>${escapeHtml(course.duration)}</strong></div>
          <div class="detail-info-box"><span>${escapeHtml(t("detail.publicPrice"))}</span><strong>${escapeHtml(t("courses.bahtPerPerson", { price: formatMoney(course.pricePublic) }))}</strong></div>
          <div class="detail-info-box"><span>${escapeHtml(t("detail.inhouseFormat"))}</span><strong>${escapeHtml(course.priceInhouseNote || "-")}</strong></div>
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
          <ul class="detail-list">${syllabusHtml || "<li>Standard Curriculum</li>"}</ul>
        </div>
        <div class="detail-section">
          <h3>${escapeHtml(t("detail.deliverables"))}</h3>
          <ul class="detail-list">${deliverablesHtml || "<li>Training Certificate</li>"}</ul>
        </div>
        <div class="detail-section">
          <h3>${escapeHtml(t("detail.openRounds"))}</h3>
          ${schedulesHtml}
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
          .map(
            (s) =>
              `<option value="${escapeHtml(s.id)}">${escapeHtml(formatThaiDateRange(s.startDate, s.endDate))} — ${escapeHtml(s.province)} (${escapeHtml(t("hero.seatsLeft", { n: Number(s.seatsLeft) }))})</option>`
          )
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
          .map(
            (rawC) => {
              const c = i18n() ? i18n().localizeCourse(rawC) : rawC;
              return `<button type="button" class="law-course-btn" data-action="view-course" data-course-id="${escapeHtml(c.id)}">${escapeHtml(t("laws.courseChipPrefix"))}${escapeHtml(c.code)} ${escapeHtml(c.title)}</button>`;
            }
          )
          .join("");

        return `
          <article class="law-card" id="law-card-${escapeHtml(law.id)}">
            <div class="law-card-head">
              <span class="badge">${escapeHtml(law.category || "")}</span>
              <span class="badge badge-subtle">${escapeHtml(law.code || law.yearBE || "")}</span>
            </div>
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
          </article>`;
      })
      .join("");
  }

  function firstInitialChar(word) {
    const chars = Array.from(String(word || "").trim());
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
      grid.innerHTML = `
        <div class="empty-state">
          <p>${escapeHtml(t("instructors.empty"))}</p>
          <button type="button" class="btn btn-outline btn-sm" data-action="reset-instructor-filters">${escapeHtml(t("instructors.resetFilter"))}</button>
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
              ${expText ? `<span class="badge badge-gold">${escapeHtml(expText)}</span>` : ""}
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
      ? `<span class="badge badge-gold">${escapeHtml(t("instructors.expYears", { n: rawIns.experienceYears }))}</span>`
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
          <p style="margin:0 0 0.45rem;font-weight:600;color:var(--color-accent-dark, #865C11)">${escapeHtml(ins.title || "")}</p>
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

    // Core JorPor & KPO calculation per Ministerial Regulation B.E. 2565
    addLawById("law-osh-act-2554");
    addLawById("law-jorpor-2565");

    const needsPositionalJorPor =
      (businessType === "1" && headcount >= 2) ||
      (businessType === "2" && headcount >= 2) ||
      (businessType === "3" && headcount >= 20);

    if (needsPositionalJorPor) {
      actionsSet.add("แต่งตั้ง จป.ระดับหัวหน้างาน (ทุกคน) และ จป.ระดับบริหาร (ทุกคน) และส่งอบรมภายใน 120 วันนับแต่วันแต่งตั้ง");
      courseIdsSet.add("crs-jorpor-sup");
      courseIdsSet.add("crs-jorpor-mgmt");
      inspectionsSet.add("ตรวจติดตามรายงานการขึ้นทะเบียน จป. และหลักฐานการแต่งตั้งให้พร้อมแสดงต่อพนักงานตรวจแรงงาน");
    } else {
      actionsSet.add("กิจการบัญชี 3 ที่มีลูกจ้างต่ำกว่า 20 คน ยังไม่เข้าเกณฑ์ต้องแต่งตั้ง จป. แต่ต้องดูแลความปลอดภัยตาม พ.ร.บ. 2554");
    }

    if (businessType === "1" && headcount >= 2) {
      actionsSet.add("บัญชี 1 (เสี่ยงสูง): ต้องจัดให้มี จป.ระดับวิชาชีพ ประจำสถานประกอบการอย่างน้อย 1 คน (แต่งตั้งภายใน 180 วัน)");
      extraCoursesSet.add("จัดจ้าง/แต่งตั้ง จป.ระดับวิชาชีพ (วุฒิอาชีวอนามัยและความปลอดภัยตามกฎหมาย)");
    } else if (businessType === "2") {
      if (headcount >= 20 && headcount <= 49) {
        actionsSet.add("บัญชี 2 (20–49 คน): ต้องจัดให้มี จป.ระดับเทคนิค อย่างน้อย 1 คน และส่งอบรมภายใน 180 วัน");
        if (db.courses.some((c) => c.id === "crs-jorpor-tech")) courseIdsSet.add("crs-jorpor-tech");
        else extraCoursesSet.add("หลักสูตร จป.ระดับเทคนิค (สำหรับกิจการบัญชี 2 ลูกจ้าง 20–49 คน)");
      } else if (headcount >= 50 && headcount <= 99) {
        actionsSet.add("บัญชี 2 (50–99 คน): ต้องจัดให้มี จป.ระดับเทคนิคขั้นสูง อย่างน้อย 1 คน และส่งอบรมภายใน 180 วัน");
        if (db.courses.some((c) => c.id === "crs-jorpor-tech-adv")) courseIdsSet.add("crs-jorpor-tech-adv");
        else extraCoursesSet.add("หลักสูตร จป.ระดับเทคนิคขั้นสูง (สำหรับกิจการบัญชี 2 ลูกจ้าง 50–99 คน)");
      } else if (headcount >= 100) {
        actionsSet.add("บัญชี 2 (100 คนขึ้นไป): ต้องจัดให้มี จป.ระดับวิชาชีพ อย่างน้อย 1 คน");
        extraCoursesSet.add("จัดจ้าง/แต่งตั้ง จป.ระดับวิชาชีพ (สำหรับกิจการบัญชี 2 ลูกจ้าง 100 คนขึ้นไป)");
      }
    }

    if (headcount >= 50) {
      const kpoCount = headcount >= 500 ? 11 : (headcount >= 100 ? 7 : 5);
      actionsSet.add(`จัดตั้งคณะกรรมการ คปอ. ไม่น้อยกว่า ${kpoCount} คน (อบรมภายใน 60 วัน) และจัดประชุมอย่างน้อยเดือนละ 1 ครั้ง`);
      courseIdsSet.add("crs-kpo");
      inspectionsSet.add("จัดเก็บรายงานการประชุม คปอ. ประจำเดือน และติดตามการแก้ไขข้อบกพร่องด้านความปลอดภัย");
    }

    // Selected factory work hazards / equipment factors
    selectedFactors.forEach((factor) => {
      (factor.lawIds || []).forEach(addLawById);
      (factor.actions || []).forEach((a) => actionsSet.add(a));
      (factor.courseIds || []).forEach((cid) => courseIdsSet.add(cid));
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
      .map(
        (rawL) => {
          const l = i18n() ? i18n().localizeLaw(rawL) : rawL;
          return `
          <li>
            <strong>${escapeHtml(l.code)}</strong> — ${escapeHtml(l.title)}
            <a href="#law-card-${escapeHtml(l.id)}" class="link-subtle result-law-link">[${escapeHtml(t("quiz.viewLaw"))}]</a>
          </li>`;
        }
      )
      .join("");

    const actionsHtml = res.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join("");
    const inspectionsHtml = res.inspections.map((i) => `<li>${escapeHtml(i)}</li>`).join("");

    const coursesHtml =
      res.courses
        .map(
          (rawC) => {
            const c = i18n() ? i18n().localizeCourse(rawC) : rawC;
            return `
          <li class="result-course-item">
            <div>
              <strong>${escapeHtml(c.code)} — ${escapeHtml(c.title)}</strong>
              <small>${escapeHtml(c.duration)} • Public ${formatMoney(c.pricePublic)} THB</small>
            </div>
            <div class="inline-actions-compact no-print">
              <button type="button" class="btn btn-outline btn-sm" data-action="view-course" data-course-id="${escapeHtml(c.id)}">${escapeHtml(t("quiz.viewCourse"))}</button>
              <button type="button" class="btn btn-accent btn-sm" data-action="register-course" data-course-id="${escapeHtml(c.id)}">${escapeHtml(t("courses.registerBtn"))}</button>
            </div>
          </li>`;
          }
        )
        .join("") +
      res.extraCourses
        .map(
          (txt) => `
          <li class="result-course-item">
            <div>
              <strong>${escapeHtml(txt)}</strong>
              <small>B.E. 2565 Safety Officer Regulation</small>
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

  function openBookingReceiptModal(db, regEntry, notifications) {
    if (!regEntry) return;
    const s = db.siteSettings || {};
    const course = db.courses.find((c) => c.id === regEntry.courseId);
    const seats = Math.max(1, Number(regEntry.seats || 1));
    const unitPrice = course ? Number(course.pricePublic || 0) : 0;
    const estTotal = regEntry.type === "In-House"
      ? (course && course.priceInhouseNote ? course.priceInhouseNote : "เจ้าหน้าที่ประเมินราคาตามจำนวนผู้เข้าอบรมและสถานที่")
      : (unitPrice > 0 ? `${formatMoney(unitPrice * seats)} บาท (${formatMoney(unitPrice)} บ. × ${seats} ท่าน)` : "ตามอัตราที่กำหนด");

    const refCode = regEntry.bookingRef || regEntry.id;
    const notifyNotes = [];
    if (notifications) {
      if (notifications.customerEmail) notifyNotes.push("ส่งอีเมลยืนยันไปยังผู้ติดต่อแล้ว");
      if (notifications.adminEmail || notifications.telegram || notifications.line) notifyNotes.push("แจ้งเตือนทีมงานฝ่ายอบรมเรียบร้อยแล้ว");
    }

    document.getElementById("copy-booking-ref-btn").dataset.bookingRef = refCode;
    document.getElementById("booking-receipt-body").innerHTML = `
      <div class="receipt-sheet">
        <div class="receipt-head">
          <div>
            <strong>${escapeHtml(s.brandName || "THE ONE")} — ${escapeHtml(s.brandSubtitle || "SAFETY TRAINING")}</strong>
            <p>${escapeHtml(s.address || "")}</p>
            <p>โทร: ${escapeHtml(s.primaryPhone || "")} • อีเมล: ${escapeHtml(s.email || "")} • LINE: ${escapeHtml(s.lineId || "")}</p>
          </div>
          <div class="receipt-ref-box">
            <span>รหัสอ้างอิง (Booking Ref)</span>
            <strong>${escapeHtml(refCode)}</strong>
            <small>วันที่: ${escapeHtml(formatThaiDate(String(regEntry.createdAt || "").slice(0, 10)))}</small>
          </div>
        </div>

        <div class="receipt-grid">
          <div><span>รูปแบบการอบรม</span><strong>${escapeHtml(regEntry.type)}</strong></div>
          <div><span>จำนวนผู้เข้าอบรม</span><strong>${seats} ท่าน</strong></div>
          <div><span>หลักสูตร</span><strong>${escapeHtml(regEntry.courseTitle || (course ? course.title : "-"))}</strong></div>
          <div><span>รอบอบรม / กำหนดการ</span><strong>${escapeHtml(regEntry.scheduleLabel || "-")}</strong></div>
          <div><span>ชื่อผู้ติดต่อ</span><strong>${escapeHtml(regEntry.fullName)}</strong></div>
          <div><span>บริษัท / หน่วยงาน</span><strong>${escapeHtml(regEntry.company || "-")}</strong></div>
          <div><span>เบอร์โทร / อีเมล</span><strong>${escapeHtml(regEntry.phone)}${regEntry.email ? " • " + escapeHtml(regEntry.email) : ""}</strong></div>
          <div><span>ประมาณการค่าใช้จ่ายเบื้องต้น</span><strong>${escapeHtml(estTotal)}</strong></div>
        </div>

        ${regEntry.notes ? `<div class="receipt-notes"><strong>หมายเหตุ:</strong> ${escapeHtml(regEntry.notes)}</div>` : ""}

        <div class="receipt-footnote">
          <p>${escapeHtml(s.taxBenefitNote || "")}</p>
          <p>${notifyNotes.length ? escapeHtml(notifyNotes.join(" • ")) : "เจ้าหน้าที่จะติดต่อกลับเพื่อยืนยันที่นั่ง/ออกใบเสนอราคาทางการภายใน 24 ชั่วโมง"}</p>
        </div>
      </div>
    `;
    openDialog("booking-receipt-dialog");
  }

  window.SafesiriUI = {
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
    renderAll(db, state) {
      renderSiteChrome(db, state);
      renderCategoryTabs(db, state);
      renderCourseGrid(db, state);
      renderSchedules(db, state);
      renderQuizFactors(db, state);
      renderAssessmentResults(db, state);
      renderLawsSection(db, state);
      renderInstructorsSection(db, state);
    },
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
                    <span class="upcoming-mini-date">${escapeHtml(String(a.createdAt || "").slice(0, 10))} • บัญชี ${escapeHtml(a.businessType)} (ลูกจ้าง ${Number(a.headcount)} คน)</span>
                    <span class="upcoming-mini-title">${escapeHtml(a.lawsSummary || "ผลการประเมินโรงงาน")}</span>
                    <span class="upcoming-mini-meta">หลักสูตรที่เกี่ยวข้อง: ${escapeHtml(a.coursesSummary || "-")}</span>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:0.35rem;flex-shrink:0">
                    <button type="button" class="btn btn-sm btn-navy" data-action="load-saved-assessment" data-assessment-id="${escapeHtml(a.id)}">ดูผลเต็ม / พิมพ์</button>
                    <button type="button" class="btn btn-sm btn-accent" data-action="quote-saved-assessment" data-assessment-id="${escapeHtml(a.id)}">ขอราคา</button>
                  </div>
                </li>`
              )
              .join("")
          : `<li class="upcoming-mini-item"><span class="upcoming-mini-meta">ยังไม่มีประวัติการทำแบบทดสอบโรงงานที่บันทึกไว้</span></li>`;

        const regHtml = myRegs.length
          ? myRegs
              .map(
                (r) => `
                <li class="upcoming-mini-item">
                  <div>
                    <span class="upcoming-mini-date">${escapeHtml(r.bookingRef || r.id)} • ${escapeHtml(r.type)} • ${Number(r.seats)} ท่าน • สถานะ: ${escapeHtml(r.status)}</span>
                    <span class="upcoming-mini-title">${escapeHtml(r.courseTitle)}</span>
                    <span class="upcoming-mini-meta">${escapeHtml(r.scheduleLabel || "-")}</span>
                  </div>
                  <button type="button" class="btn btn-sm btn-outline" data-action="view-booking-receipt" data-reg-id="${escapeHtml(r.id)}">ดูใบยืนยัน / พิมพ์</button>
                </li>`
              )
              .join("")
          : `<li class="upcoming-mini-item"><span class="upcoming-mini-meta">ยังไม่มีประวัติการสมัครอบรมหรือขอใบเสนอราคา</span></li>`;

        body.innerHTML = `
          <div class="detail-grid">
            <div class="detail-section">
              <h3>ประวัติการประเมินกฎหมายโรงงาน (${myAssessments.length})</h3>
              <ul class="upcoming-mini-list">${asmHtml}</ul>
            </div>
            <div class="detail-section">
              <h3>ประวัติการสมัครอบรม / ขอใบเสนอราคา (${myRegs.length})</h3>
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
          .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`)
          .join("");

        const rosterRows = myRoster.length
          ? myRoster
              .map((r) => {
                const att = ATTENDANCE_LABELS[r.attendance] || { label: r.attendance || "-", cls: "badge" };
                const exp = getRosterExpiryMeta(r.expiryDate);
                return `
                  <tr>
                    <td>
                      <strong>${escapeHtml(r.fullName)}</strong><br>
                      <small style="color:var(--color-muted)">${escapeHtml(r.employeeCode || "-")} • ${escapeHtml(r.company || "-")}</small>
                    </td>
                    <td>
                      ${escapeHtml(r.courseTitle || "-")}<br>
                      <small style="color:var(--color-muted)">อบรม: ${escapeHtml(formatThaiDate(r.trainingDate))}</small>
                    </td>
                    <td><span class="${att.cls}">${att.label}</span></td>
                    <td>${escapeHtml(r.certificateNo || "-")}</td>
                    <td>
                      ${r.expiryDate ? `${escapeHtml(formatThaiDate(r.expiryDate))}<br>` : ""}
                      <span class="${exp.cls}">${exp.label}</span>
                    </td>
                  </tr>`;
              })
              .join("")
          : `<tr><td colspan="5" style="text-align:center">ยังไม่มีรายชื่อผู้เข้าอบรมของบริษัท</td></tr>`;

        body.innerHTML = `
          <div class="detail-grid">
            <div class="roster-kpi-grid">
              <div class="gate-stat-pill"><strong>${myRoster.length} คน</strong><span>รายชื่อทั้งหมด</span></div>
              <div class="gate-stat-pill"><strong>${passedCount} คน</strong><span>ผ่านอบรม/มีวุฒิบัตร</span></div>
              <div class="gate-stat-pill"><strong>${expiringCount} รายการ</strong><span>ใกล้หมดอายุ (≤ 60 วัน)</span></div>
              <div class="gate-stat-pill"><strong>${expiredCount} รายการ</strong><span>หมดอายุ/ต้องทบทวน</span></div>
            </div>

            <div class="admin-card">
              <h3>ส่งรายชื่อพนักงานเข้าอบรม / บันทึกประวัติ</h3>
              <form id="member-add-roster-form" class="form-stack">
                <div class="form-row">
                  <div class="form-group">
                    <label>ชื่อ-นามสกุลผู้เข้าอบรม <span class="req">*</span></label>
                    <input name="fullName" type="text" required placeholder="เช่น นายสมศักดิ์ มั่นคง">
                  </div>
                  <div class="form-group">
                    <label>รหัสพนักงาน / แผนก</label>
                    <input name="employeeCode" type="text" placeholder="เช่น EMP-099">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>หลักสูตร</label>
                    <select name="courseId">${courseOptions}</select>
                  </div>
                  <div class="form-group">
                    <label>วันที่อบรม</label>
                    <input name="trainingDate" type="date">
                  </div>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>เบอร์โทร</label>
                    <input name="phone" type="tel" placeholder="08X-XXX-XXXX">
                  </div>
                  <div class="form-group">
                    <label>หมายเหตุ</label>
                    <input name="notes" type="text" placeholder="เช่น รอบที่สมัครหรือตำแหน่ง">
                  </div>
                </div>
                <div>
                  <button type="submit" class="btn btn-accent btn-sm">+ เพิ่มรายชื่อผู้เข้าอบรม</button>
                </div>
              </form>
            </div>

            <div class="table-card">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>ชื่อ-นามสกุล / รหัส</th>
                    <th>หลักสูตร &amp; วันที่อบรม</th>
                    <th>สถานะอบรม</th>
                    <th>เลขที่วุฒิบัตร</th>
                    <th>กำหนดทบทวน/หมดอายุ</th>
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
              <h3>แก้ไขข้อมูลสถานประกอบการ / ผู้ติดต่อ</h3>
              <form id="member-profile-form" class="form-stack">
                <div class="form-group">
                  <label>อีเมล (บัญชีเข้าสู่ระบบ)</label>
                  <input type="email" value="${escapeHtml(user.email || "")}" disabled>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label for="prof-fullname">ชื่อ-นามสกุล ผู้ติดต่อ <span class="req">*</span></label>
                    <input id="prof-fullname" name="fullName" type="text" required value="${escapeHtml(user.fullName || "")}">
                  </div>
                  <div class="form-group">
                    <label for="prof-phone">เบอร์โทรศัพท์ <span class="req">*</span></label>
                    <input id="prof-phone" name="phone" type="tel" required value="${escapeHtml(user.phone || "")}">
                  </div>
                </div>
                <div class="form-group">
                  <label for="prof-company">ชื่อบริษัท / สถานประกอบการ</label>
                  <input id="prof-company" name="company" type="text" value="${escapeHtml(user.company || "")}">
                </div>
                <div>
                  <button type="submit" class="btn btn-accent btn-sm">บันทึกข้อมูลส่วนตัว</button>
                </div>
              </form>
            </div>

            <div class="admin-card">
              <h3>เปลี่ยนรหัสผ่านสมาชิก</h3>
              <form id="member-change-pw-form" class="form-stack">
                <div class="form-row">
                  <div class="form-group">
                    <label for="mem-cur-pw">รหัสผ่านปัจจุบัน <span class="req">*</span></label>
                    <input id="mem-cur-pw" name="currentPassword" type="password" required>
                  </div>
                  <div class="form-group">
                    <label for="mem-new-pw">รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร) <span class="req">*</span></label>
                    <input id="mem-new-pw" name="newPassword" type="password" minlength="6" required>
                  </div>
                </div>
                <div>
                  <button type="submit" class="btn btn-navy btn-sm">อัปเดตรหัสผ่าน</button>
                </div>
              </form>
            </div>
          </div>
        `;
      }

      if (!document.getElementById("member-portal-dialog").open) {
        openDialog("member-portal-dialog");
      }
    }
  };
})();
