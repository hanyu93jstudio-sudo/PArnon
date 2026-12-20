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

  function formatMoney(num) {
    const n = Number(num || 0);
    return n.toLocaleString("th-TH");
  }

  function formatThaiDate(isoDate) {
    if (!isoDate) return "-";
    const parts = String(isoDate).split("-");
    if (parts.length !== 3) return isoDate;
    const year = Number(parts[0]) + 543;
    const monthIdx = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    return `${day} ${THAI_MONTHS_SHORT[monthIdx] || parts[1]} ${year}`;
  }

  function formatThaiDateRange(startDate, endDate) {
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
    const parts = monthKey.split("-");
    if (parts.length !== 2) return monthKey;
    const year = Number(parts[0]) + 543;
    const mIdx = Number(parts[1]) - 1;
    return `${THAI_MONTHS_FULL[mIdx] || parts[1]} ${year}`;
  }

  function getScheduleStatusMeta(sch) {
    if (!sch) return { label: "ไม่ระบุ", cls: "badge" };
    if (sch.status === "full" || Number(sch.seatsLeft) <= 0) {
      return { label: "เต็มแล้ว", cls: "badge badge-danger" };
    }
    if (sch.status === "almost_full" || Number(sch.seatsLeft) <= 5) {
      return { label: "ใกล้เต็ม", cls: "badge badge-amber" };
    }
    if (sch.status === "closed") {
      return { label: "ปิดรับสมัคร", cls: "badge" };
    }
    return { label: "เปิดรับสมัคร", cls: "badge badge-teal" };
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
    const s = db.siteSettings;
    const rawLogoUrl = String(s.logoUrl || "assets/the-one-logo.jpg").trim();
    const logoSrc = rawLogoUrl === "assets/the-one-logo.jpg"
      ? "assets/the-one-logo.jpg?v=20261220f"
      : rawLogoUrl;
    document.title = `${s.brandName} — ${s.brandSubtitle || "หลักสูตรอบรมความปลอดภัยในการทำงาน"}`;
    document.getElementById("brand-name").innerHTML = renderBrandWordmark(s.brandName);
    document.getElementById("brand-subtitle").textContent = s.brandSubtitle;
    const brandLogoImg = document.getElementById("brand-logo-img");
    if (brandLogoImg) brandLogoImg.src = logoSrc;
    const licenses = Array.isArray(s.licenses) ? s.licenses.filter((l) => l && (l.number || l.label)) : [];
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
      heroLicensesWrap.hidden = licenses.length === 0;
      if (heroLicensesCount) {
        heroLicensesCount.textContent = licenses.length ? `${licenses.length} รายการรับรอง` : "";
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
          <span class="footer-license-chip">
            <span>${escapeHtml(lic.label || "ใบอนุญาต")}:</span>
            <strong class="tabular-nums">${escapeHtml(lic.number || "-")}</strong>
          </span>`
        )
        .join("");
    }
    const phoneLink = document.getElementById("utility-phone");
    phoneLink.textContent = `โทร: ${s.primaryPhone}`;
    phoneLink.href = `tel:${s.primaryPhone.replace(/[^0-9+]/g, "")}`;
    document.getElementById("utility-line").textContent = `LINE: ${s.lineId}`;

    const modeBadge = document.getElementById("storage-mode-badge");
    if (window.TheOneSafetyStorage.mode === "gas") {
      modeBadge.textContent = "Google Sheets DB";
      modeBadge.title = "เชื่อมต่อฐานข้อมูล Google Sheets ผ่าน Apps Script";
    } else if (window.TheOneSafetyStorage.mode === "server") {
      modeBadge.textContent = "Server Sync (db.json)";
      modeBadge.title = "บันทึกข้อมูลจริงลงไฟล์ data/db.json บนเครื่อง";
    } else {
      modeBadge.textContent = "Local Browser Mode";
      modeBadge.title = "บันทึกข้อมูลในเบราว์เซอร์ (รองรับ Export/Import JSON)";
    }

    const memberSlot = document.getElementById("member-utility-slot");
    if (memberSlot) {
      if (state.currentUser) {
        memberSlot.innerHTML = `
          <span class="member-greeting">สวัสดี, <strong>${escapeHtml(state.currentUser.fullName)}</strong>${state.currentUser.company ? ` (${escapeHtml(state.currentUser.company)})` : ""}</span>
          <button type="button" class="btn-utility-admin" data-action="open-member-portal">ประวัติของฉัน</button>
          <button type="button" class="btn-utility-admin" data-action="member-logout">ออกจากระบบ</button>
        `;
      } else {
        memberSlot.innerHTML = `
          <button type="button" class="btn-utility-admin" data-action="open-member-auth" data-mode="register">สมัครสมาชิก</button>
          <button type="button" class="btn-utility-admin" data-action="open-member-auth" data-mode="login">เข้าสู่ระบบสมาชิก</button>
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

    document.getElementById("footer-brand-name").innerHTML = renderBrandWordmark(s.brandName);
    document.getElementById("footer-copyright-brand").textContent = s.brandName;
    document.getElementById("footer-address").textContent = s.address;
    document.getElementById("footer-phone-public").textContent = s.primaryPhone;
    document.getElementById("footer-phone-inhouse").textContent = s.inhousePhone;
    document.getElementById("footer-phone-irata").textContent = s.irataPhone;
    document.getElementById("footer-email").textContent = s.email;
    document.getElementById("footer-line").textContent = s.lineId;
    document.getElementById("footer-year").textContent = String(new Date().getFullYear() + 543);

    const fbUrl = sanitizeExternalUrl(s.facebookUrl);
    const fbLabel = (s.facebookLabel || "").trim() || "ติดตามเพจ Facebook";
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

    const statsGrid = document.getElementById("hero-stats-grid");
    statsGrid.innerHTML = (s.stats || [])
      .filter((st) => st && (st.value || st.label))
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
      upcomingList.innerHTML = `<li class="upcoming-mini-item"><span class="upcoming-mini-meta">ยังไม่มีรอบเปิดรับสมัครในขณะนี้</span></li>`;
    } else {
      upcomingList.innerHTML = openRounds
        .map((sch) => {
          const course = db.courses.find((c) => c.id === sch.courseId);
          return `
            <li class="upcoming-mini-item">
              <div>
                <span class="upcoming-mini-date">${escapeHtml(formatThaiDateRange(sch.startDate, sch.endDate))}</span>
                <span class="upcoming-mini-title">${escapeHtml(course ? course.title : "หลักสูตรอบรม")}</span>
                <span class="upcoming-mini-meta">${escapeHtml(sch.province)} • คงเหลือ ${Number(sch.seatsLeft)} ที่นั่ง</span>
              </div>
              <button type="button" class="btn btn-sm btn-outline" data-action="register-schedule" data-schedule-id="${escapeHtml(sch.id)}" data-course-id="${escapeHtml(sch.courseId)}">จอง</button>
            </li>`;
        })
        .join("");
    }

    const adminBar = document.getElementById("admin-session-bar");
    const adminEntryBtn = document.getElementById("admin-entry-btn");
    adminBar.hidden = !state.isAdmin;
    adminEntryBtn.innerHTML = state.isAdmin
      ? `<span>เปิด Admin Console</span>`
      : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg><span>เข้าสู่ระบบ Admin</span>`;

    const visibleMenus = Object.assign({
      gallery: true,
      courses: true,
      schedule: true,
      assessment: true,
      laws: true,
      inhouse: true,
      contact: true,
      headerRegister: true,
      memberAuth: true,
      heroLicenses: true,
      heroPanel: true,
      floatingFacebook: true
    }, s.visibleMenus || {});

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
  }

  function renderCategoryTabs(db, state) {
    const bar = document.getElementById("category-filter-bar");
    const visibleCourses = state.isAdmin
      ? db.courses
      : db.courses.filter((c) => c.active !== false);

    const sortedCats = db.categories.slice().sort((a, b) => (a.order || 99) - (b.order || 99));
    const tabs = [
      `<button type="button" role="tab" aria-selected="${state.selectedCategory === "ALL"}" class="cat-tab ${state.selectedCategory === "ALL" ? "is-active" : ""}" data-category="ALL">ทั้งหมด (${visibleCourses.length})</button>`
    ];

    sortedCats.forEach((cat) => {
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

    const filtered = db.courses.filter((course) => {
      if (!state.isAdmin && course.active === false) return false;
      if (state.selectedCategory !== "ALL" && course.categoryId !== state.selectedCategory) return false;
      if (state.selectedFormat !== "ALL" && !(course.formats || []).includes(state.selectedFormat)) return false;
      if (q) {
        const haystack = [
          course.code,
          course.title,
          course.summary,
          course.legalRef,
          course.targetAudience
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    countEl.textContent = `พบ ${filtered.length} หลักสูตร`;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <p>ไม่พบหลักสูตรที่ตรงกับเงื่อนไขการค้นหา</p>
          <button type="button" class="btn btn-outline btn-sm" data-action="reset-course-filters">ล้างตัวกรองทั้งหมด</button>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((course) => {
        const cat = db.categories.find((c) => c.id === course.categoryId);
        const catColor = (cat && cat.color) || "#273142";
        const nextRound = db.schedules
          .filter((s) => s.courseId === course.id && s.status !== "closed" && s.status !== "full")
          .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];

        const formatBadges = (course.formats || [])
          .map((fmt) => `<span class="badge badge-subtle">${escapeHtml(fmt)}</span>`)
          .join("");

        const hiddenBadge = course.active === false ? `<span class="badge badge-danger">ซ่อนอยู่</span>` : "";

        const photoHtml = course.imageUrl
          ? `<div class="course-card-media course-card-media--photo">
               <img src="${escapeHtml(course.imageUrl)}" alt="${escapeHtml(course.title)}" loading="lazy">
             </div>`
          : "";

        return `
          <article class="course-card ${course.featured ? "course-card--featured" : ""}" style="--cat-color:${escapeHtml(catColor)}">
            ${photoHtml}
            <div class="course-card-body">
              <div class="course-card-top">
                <div class="course-headband-left">
                  <span class="course-code-pill">${escapeHtml(course.code)}</span>
                  <span class="cat-dot" style="background:${escapeHtml(catColor)}" aria-hidden="true"></span>
                  <span class="course-cat-label">${escapeHtml(cat ? cat.name : "หลักสูตรความปลอดภัย")}</span>
                </div>
                <div class="course-card-tags">
                  ${course.featured ? `<span class="course-featured-flag">แนะนำ</span>` : ""}
                  ${formatBadges}
                  ${hiddenBadge}
                </div>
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
                       <span>รอบถัดไป: ${escapeHtml(formatThaiDateRange(nextRound.startDate, nextRound.endDate))} (${escapeHtml(nextRound.province)})</span>
                     </div>`
                  : ""
              }

              <div class="course-card-footer">
                <div class="course-meta-inline">
                  <div class="course-meta-pill">
                    <span>ระยะเวลา</span>
                    <strong>${escapeHtml(course.duration)}</strong>
                  </div>
                  <div class="course-meta-pill">
                    <span>ค่าอบรม Public</span>
                    <strong>${formatMoney(course.pricePublic)} บ.</strong>
                  </div>
                </div>

                <div class="course-card-actions">
                  <button type="button" class="btn btn-outline btn-sm" data-action="view-course" data-course-id="${escapeHtml(course.id)}">รายละเอียด</button>
                  <button type="button" class="btn btn-accent btn-sm" data-action="register-course" data-course-id="${escapeHtml(course.id)}">สมัครอบรม</button>
                </div>
              </div>

              ${
                state.isAdmin
                  ? `<div class="course-card-admin-strip">
                       <button type="button" class="btn btn-navy btn-sm flex-1" data-action="admin-edit-course" data-course-id="${escapeHtml(course.id)}">แก้ไขหลักสูตร</button>
                       <button type="button" class="btn btn-outline btn-sm" data-action="admin-toggle-course" data-course-id="${escapeHtml(course.id)}">${course.active === false ? "เปิดแสดง" : "ซ่อน"}</button>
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

    monthSelect.innerHTML = `<option value="ALL">ทุกเดือน</option>` +
      months.map((m) => `<option value="${escapeHtml(m)}" ${state.scheduleMonth === m ? "selected" : ""}>${escapeHtml(formatMonthKeyLabel(m))}</option>`).join("");

    provinceSelect.innerHTML = `<option value="ALL">ทุกจังหวัด / รูปแบบ</option>` +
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
        const course = db.courses.find((c) => c.id === sch.courseId);
        const statusMeta = getScheduleStatusMeta(sch);
        const isDisabled = sch.status === "full" || sch.status === "closed" || Number(sch.seatsLeft) <= 0;

        return `
          <tr>
            <td data-label="วันที่อบรม">
              <div>
                <strong>${escapeHtml(formatThaiDateRange(sch.startDate, sch.endDate))}</strong><br>
                <small class="muted-sub">${escapeHtml(sch.timeRange || "09:00 - 16:00 น.")}</small>
              </div>
            </td>
            <td data-label="หลักสูตร">
              <div>
                <strong>${escapeHtml(course ? course.title : "หลักสูตรอบรม")}</strong><br>
                <small class="muted-sub">${escapeHtml(course ? course.code : "")} • ${escapeHtml(sch.format || "Public")}</small>
              </div>
            </td>
            <td data-label="สถานที่">
              <div>
                ${escapeHtml(sch.location)}<br>
                <small class="muted-sub">${escapeHtml(sch.province)}</small>
              </div>
            </td>
            <td data-label="ราคา/ท่าน">
              <strong>${course ? `${formatMoney(course.pricePublic)} บ.` : "-"}</strong>
            </td>
            <td data-label="ที่นั่งคงเหลือ">
              <div>
                <strong>${Number(sch.seatsLeft)}</strong> / ${Number(sch.capacity)}
                <div class="seat-meter" aria-hidden="true">
                  <span class="seat-meter-fill ${Number(sch.seatsLeft) <= 5 ? "is-low" : ""}" style="width:${Math.max(4, Math.min(100, Math.round((Number(sch.seatsLeft) / Math.max(1, Number(sch.capacity))) * 100)))}%"></span>
                </div>
              </div>
            </td>
            <td data-label="สถานะ">
              <span class="${statusMeta.cls}">${statusMeta.label}</span>
            </td>
            <td data-label="ดำเนินการ">
              <button type="button" class="btn btn-sm ${isDisabled ? "btn-outline" : "btn-accent"}" ${isDisabled ? "disabled" : ""} data-action="register-schedule" data-schedule-id="${escapeHtml(sch.id)}" data-course-id="${escapeHtml(sch.courseId)}">
                ${isDisabled ? "เต็มแล้ว" : "สมัครอบรม"}
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function openCourseDetailModal(db, courseId) {
    const course = db.courses.find((c) => c.id === courseId);
    if (!course) return;
    const cat = db.categories.find((c) => c.id === course.categoryId);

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
                     <span class="upcoming-mini-meta">คงเหลือ ${Number(sch.seatsLeft)} ที่นั่ง • <span class="${st.cls}">${st.label}</span></span>
                   </div>
                   <button type="button" class="btn btn-sm btn-accent" data-action="register-schedule-from-detail" data-schedule-id="${escapeHtml(sch.id)}" data-course-id="${escapeHtml(course.id)}">จองรอบนี้</button>
                 </li>`;
             })
             .join("")}
         </ul>`
      : `<p class="muted-sub no-margin">ยังไม่มีรอบ Public ที่เปิดรับสมัครขณะนี้ สามารถสอบถามเพื่อขอจัดอบรม In-House ได้ทันที</p>`;

    document.getElementById("course-detail-body").innerHTML = `
      <div class="detail-grid">
        <p class="no-margin">${escapeHtml(course.summary)}</p>
        <div class="detail-info-cards">
          <div class="detail-info-box"><span>ระยะเวลาอบรม</span><strong>${escapeHtml(course.duration)}</strong></div>
          <div class="detail-info-box"><span>ราคา Public</span><strong>${formatMoney(course.pricePublic)} บาท/ท่าน</strong></div>
          <div class="detail-info-box"><span>รูปแบบ In-House</span><strong>${escapeHtml(course.priceInhouseNote || "สอบถามราคาเหมา")}</strong></div>
        </div>
        <div class="detail-section">
          <h3>กฎหมาย / มาตรฐานอ้างอิง</h3>
          <p class="no-margin">${escapeHtml(course.legalRef || "-")}</p>
        </div>
        <div class="detail-section">
          <h3>กลุ่มเป้าหมาย / คุณสมบัติผู้เข้าอบรม</h3>
          <p class="no-margin">${escapeHtml(course.targetAudience || "-")}</p>
        </div>
        <div class="detail-section">
          <h3>หัวข้อการอบรม</h3>
          <ul class="detail-list">${syllabusHtml || "<li>ตามหลักสูตรมาตรฐานกรมสวัสดิการและคุ้มครองแรงงาน</li>"}</ul>
        </div>
        <div class="detail-section">
          <h3>สิ่งที่ผู้เข้าอบรมจะได้รับ</h3>
          <ul class="detail-list">${deliverablesHtml || "<li>วุฒิบัตรรับรองการผ่านอบรม</li>"}</ul>
        </div>
        <div class="detail-section">
          <h3>รอบอบรมที่เปิดรับสมัคร</h3>
          ${schedulesHtml}
        </div>
      </div>
    `;

    const regBtn = document.getElementById("detail-register-btn");
    regBtn.dataset.courseId = course.id;
    document.getElementById("course-detail-dialog").showModal();
  }

  function populateRegistrationForm(db, options) {
    const opts = options || {};
    const typeSelect = document.getElementById("reg-type");
    const courseSelect = document.getElementById("reg-course");
    const scheduleSelect = document.getElementById("reg-schedule");

    const activeCourses = db.courses.filter((c) => c.active !== false);
    courseSelect.innerHTML = activeCourses
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`)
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
        `<option value="">-- ยังไม่ระบุรอบ / ให้เจ้าหน้าที่แนะนำ --</option>` +
        rounds
          .map(
            (s) =>
              `<option value="${escapeHtml(s.id)}">${escapeHtml(formatThaiDateRange(s.startDate, s.endDate))} — ${escapeHtml(s.province)} (เหลือ ${Number(s.seatsLeft)} ที่นั่ง)</option>`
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

    document.getElementById("registration-dialog").showModal();
  }

  function renderLawsSection(db, state) {
    const grid = document.getElementById("laws-grid");
    const countEl = document.getElementById("law-result-count");
    if (!grid || !countEl) return;

    const laws = db.safetyLaws || [];
    const q = (state.lawSearchQuery || "").trim().toLowerCase();
    const catFilter = state.lawCategory || "ALL";

    const filtered = laws.filter((law) => {
      if (catFilter !== "ALL" && law.category !== catFilter) return false;
      if (q) {
        const hay = [
          law.code,
          law.title,
          law.yearBE,
          law.category,
          law.summary,
          law.keywords,
          ...(law.actions || []),
          ...(law.inspections || [])
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    countEl.textContent = `พบ ${filtered.length} ฉบับ`;

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <p>ไม่พบกฎหมายที่ตรงกับคำค้นหา</p>
          <button type="button" class="btn btn-outline btn-sm" data-action="reset-law-filters">แสดงกฎหมายทั้งหมด</button>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((law) => {
        const linkedCourses = (law.courseIds || [])
          .map((cid) => db.courses.find((c) => c.id === cid))
          .filter(Boolean);

        const actionsList = (law.actions || []).map((a) => `<li>${escapeHtml(a)}</li>`).join("");
        const inspectionsList = (law.inspections || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("");
        const courseButtons = linkedCourses
          .map(
            (c) =>
              `<button type="button" class="law-course-btn" data-action="view-course" data-course-id="${escapeHtml(c.id)}">อบรม: ${escapeHtml(c.code)} ${escapeHtml(c.title)}</button>`
          )
          .join("");

        return `
          <article class="law-card law-gazette-row" id="law-card-${escapeHtml(law.id)}">
            <div class="law-gazette-meta">
              <span class="law-code-tag">${escapeHtml(law.code || "กฎหมายความปลอดภัย")}</span>
              <span class="badge">${escapeHtml(law.category || "กฎหมายความปลอดภัย")}</span>
              ${law.yearBE ? `<span class="law-year-label tabular-nums">พ.ศ. ${escapeHtml(law.yearBE)}</span>` : ""}
            </div>
            <div class="law-gazette-body">
              <h3>${escapeHtml(law.title)}</h3>
              <p class="law-summary">${escapeHtml(law.summary)}</p>
              <div class="law-details-box">
                <div>
                  <strong>สิ่งที่สถานประกอบการต้องดำเนินการ</strong>
                  <ul>${actionsList || "<li>ปฏิบัติตามมาตรฐานความปลอดภัยที่กฎหมายกำหนด</li>"}</ul>
                </div>
                <div>
                  <strong>การตรวจสอบความปลอดภัย / ตรวจวัดที่เกี่ยวข้อง</strong>
                  <ul>${inspectionsList || "<li>จัดเก็บเอกสารการตรวจประเมินให้พร้อมตรวจ</li>"}</ul>
                </div>
              </div>
              ${courseButtons ? `<div class="law-course-chips">${courseButtons}</div>` : ""}
            </div>
          </article>`;
      })
      .join("");
  }

  function renderQuizFactors(db, state) {
    const grid = document.getElementById("quiz-factors-grid");
    if (!grid) return;
    const factors = db.complianceFactors || [];
    const selected = state.quizSelectedFactors || new Set();

    grid.innerHTML = factors
      .map((f) => {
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
        extraCoursesSet.add("หลักสูตร จป.ระดับเทคนิค (สำหรับกิจการบัญชี 2 ลูกจ้าง 20–49 คน)");
      } else if (headcount >= 50 && headcount <= 99) {
        actionsSet.add("บัญชี 2 (50–99 คน): ต้องจัดให้มี จป.ระดับเทคนิคขั้นสูง อย่างน้อย 1 คน และส่งอบรมภายใน 180 วัน");
        extraCoursesSet.add("หลักสูตร จป.ระดับเทคนิคขั้นสูง (สำหรับกิจการบัญชี 2 ลูกจ้าง 50–99 คน)");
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
      "1": "บัญชี 1 (ความเสี่ยงสูง)",
      "2": "บัญชี 2 (ความเสี่ยงปานกลาง)",
      "3": "บัญชี 3 (กิจการทั่วไป)"
    };
    const hcLabels = {
      "1": "1 คน",
      "10": "2 – 19 คน",
      "30": "20 – 49 คน",
      "70": "50 – 99 คน",
      "200": "100 – 499 คน",
      "600": "500 คนขึ้นไป"
    };

    if (!state.currentUser) {
      panel.innerHTML = `
        <div class="assessment-gate-box">
          <div>
            <span class="badge badge-amber">กรุณาสมัครสมาชิกก่อนดูผลประเมินฉบับเต็ม</span>
            <h3>ระบบวิเคราะห์เบื้องต้นสำหรับ ${escapeHtml(bizNames[res.businessType] || "")} (${escapeHtml(hcLabels[String(res.headcount)] || "")}) เสร็จเรียบร้อยแล้ว</h3>
            <p class="assessment-gate-desc">สมัครสมาชิกฟรีเพียง 30 วินาที เพื่อปลดล็อกรายชื่อกฎหมายที่เข้าข่าย สิ่งที่ต้องทำ หลักสูตรอบรม รายการตรวจความปลอดภัย และบันทึกประวัติให้บริษัทของท่าน</p>
          </div>

          <div class="assessment-gate-preview">
            <div class="gate-stat-pill"><strong>${res.laws.length} ฉบับ</strong><span>กฎหมายที่เข้าข่าย</span></div>
            <div class="gate-stat-pill"><strong>${res.actions.length} ข้อ</strong><span>สิ่งที่ต้องดำเนินการ</span></div>
            <div class="gate-stat-pill"><strong>${res.courses.length + res.extraCourses.length} หลักสูตร</strong><span>หลักสูตรที่ต้องอบรม</span></div>
            <div class="gate-stat-pill"><strong>${res.inspections.length} รายการ</strong><span>การตรวจสอบความปลอดภัย</span></div>
          </div>

          <div class="inline-actions">
            <button type="button" class="btn btn-accent" data-action="open-member-auth" data-mode="register" data-after="unlock-assessment">สมัครสมาชิกฟรีเพื่อดูผลวิเคราะห์ฉบับเต็ม</button>
            <button type="button" class="btn btn-navy" data-action="open-member-auth" data-mode="login" data-after="unlock-assessment">เข้าสู่ระบบสมาชิก</button>
          </div>
        </div>
      `;
      return;
    }

    const lawsHtml = res.laws
      .map(
        (l) => `
          <li>
            <strong>${escapeHtml(l.code)}</strong> — ${escapeHtml(l.title)}
            <a href="#law-card-${escapeHtml(l.id)}" class="link-subtle result-law-link">[ดูรายละเอียด]</a>
          </li>`
      )
      .join("");

    const actionsHtml = res.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join("");
    const inspectionsHtml = res.inspections.map((i) => `<li>${escapeHtml(i)}</li>`).join("");

    const coursesHtml =
      res.courses
        .map(
          (c) => `
          <li class="result-course-item">
            <div>
              <strong>${escapeHtml(c.code)} — ${escapeHtml(c.title)}</strong>
              <small>${escapeHtml(c.duration)} • Public ${formatMoney(c.pricePublic)} บ./ท่าน</small>
            </div>
            <div class="inline-actions-compact no-print">
              <button type="button" class="btn btn-outline btn-sm" data-action="view-course" data-course-id="${escapeHtml(c.id)}">ดูรายละเอียด</button>
              <button type="button" class="btn btn-accent btn-sm" data-action="register-course" data-course-id="${escapeHtml(c.id)}">สมัคร</button>
            </div>
          </li>`
        )
        .join("") +
      res.extraCourses
        .map(
          (txt) => `
          <li class="result-course-item">
            <div>
              <strong>${escapeHtml(txt)}</strong>
              <small>ตำแหน่งเฉพาะตามกฎกระทรวง จป. พ.ศ. 2565</small>
            </div>
          </li>`
        )
        .join("");

    panel.innerHTML = `
      <div class="results-header">
        <div>
          <h3>สรุปผลการประเมินความสอดคล้องกฎหมายโรงงานของท่าน</h3>
          <p>${escapeHtml(bizNames[res.businessType] || "")} • จำนวนลูกจ้าง ${escapeHtml(hcLabels[String(res.headcount)] || String(res.headcount))} • เลือกปัจจัยหน้างาน ${res.selectedFactors.length} ข้อ</p>
        </div>
        <div class="inline-actions no-print">
          <button type="button" class="btn btn-outline btn-sm" data-action="print-assessment">พิมพ์ / บันทึก PDF</button>
          <button type="button" class="btn btn-accent btn-sm" data-action="quote-from-assessment">ขอใบเสนอราคาตามผลประเมินนี้</button>
        </div>
      </div>

      <div class="results-four-grid">
        <div class="result-pillar">
          <h4>1. เข้าข่ายกฎหมายอะไรบ้าง <span class="badge">${res.laws.length} ฉบับ</span></h4>
          <ul class="result-list">${lawsHtml}</ul>
        </div>

        <div class="result-pillar">
          <h4>2. ต้องดำเนินการอะไรบ้าง <span class="badge">${res.actions.length} รายการ</span></h4>
          <ul class="result-list">${actionsHtml}</ul>
        </div>

        <div class="result-pillar">
          <h4>3. ต้องอบรมหลักสูตรอะไรบ้าง <span class="badge badge-teal">${res.courses.length + res.extraCourses.length} หลักสูตร</span></h4>
          <ul class="result-course-list">${coursesHtml}</ul>
        </div>

        <div class="result-pillar">
          <h4>4. ต้องตรวจสอบความปลอดภัยอะไรบ้าง <span class="badge badge-amber">${res.inspections.length} รายการ</span></h4>
          <ul class="result-list">${inspectionsHtml}</ul>
        </div>
      </div>
    `;
  }

  function getActiveGallerySlides(db) {
    return (db.trainingGallery || [])
      .filter((item) => item && item.active !== false && item.imageUrl)
      .slice()
      .sort((a, b) => Number(a.order || 999) - Number(b.order || 999));
  }

  function formatCounter(idx, total) {
    if (!total) return "00 / 00";
    return `${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  }

  function renderTrainingGallery(db, state) {
    const root = document.getElementById("training-slider-root");
    const counterEl = document.getElementById("gallery-slide-counter");
    const manageBtn = document.getElementById("gallery-admin-manage-btn");
    if (!root) return;

    if (manageBtn) {
      manageBtn.hidden = !state.isAdmin;
    }

    const slides = getActiveGallerySlides(db);
    if (slides.length === 0) {
      state.galleryIndex = 0;
      if (counterEl) counterEl.textContent = "00 / 00";
      root.innerHTML = `
        <div class="gallery-empty-card">
          <p class="no-margin">ยังไม่มีภาพบรรยากาศการอบรมที่เปิดแสดงในขณะนี้</p>
          ${state.isAdmin ? `<div style="margin-top:0.85rem;"><button type="button" class="btn btn-accent btn-sm" data-action="open-gallery-admin">+ เพิ่มภาพการอบรมแรก</button></div>` : ""}
        </div>`;
      return;
    }

    if (state.galleryIndex >= slides.length || state.galleryIndex < 0) {
      state.galleryIndex = 0;
    }
    const currentIdx = state.galleryIndex;
    if (counterEl) counterEl.textContent = formatCounter(currentIdx, slides.length);

    const slidesHtml = slides
      .map((slide, idx) => {
        const course = slide.courseId ? db.courses.find((c) => c.id === slide.courseId) : null;
        return `
          <div class="training-slide" role="group" aria-roledescription="slide" aria-label="ภาพที่ ${idx + 1} จาก ${slides.length}">
            <img
              class="training-slide-img"
              src="${escapeHtml(slide.imageUrl)}"
              alt="${escapeHtml(slide.title || "ภาพกิจกรรมการอบรมที่ผ่านมา")}"
              loading="${idx === 0 ? "eager" : "lazy"}"
              data-action="open-gallery-lightbox"
              data-slide-index="${idx}"
            >
            <div class="training-slide-scrim" aria-hidden="true"></div>
            <div class="training-slide-overlay">
              <div class="training-slide-meta">
                ${slide.dateLabel ? `<span class="slide-meta-pill slide-meta-pill--gold">${escapeHtml(slide.dateLabel)}</span>` : ""}
                ${slide.location ? `<span class="slide-meta-pill slide-meta-pill--silver">${escapeHtml(slide.location)}</span>` : ""}
                ${course ? `<button type="button" class="slide-course-link" data-action="view-course" data-course-id="${escapeHtml(course.id)}">หลักสูตร: ${escapeHtml(course.code)} →</button>` : ""}
              </div>
              <h3 class="training-slide-title">${escapeHtml(slide.title || "กิจกรรมการฝึกอบรมความปลอดภัย")}</h3>
              ${slide.caption ? `<p class="training-slide-caption">${escapeHtml(slide.caption)}</p>` : ""}
            </div>
          </div>`;
      })
      .join("");

    const thumbsHtml = slides.length > 1
      ? `<div class="training-thumbs-row" role="tablist" aria-label="เลือกดูภาพการอบรม">
           ${slides
             .map(
               (slide, idx) => `
               <button
                 type="button"
                 role="tab"
                 aria-selected="${idx === currentIdx}"
                 class="training-thumb-btn ${idx === currentIdx ? "is-active" : ""}"
                 data-action="gallery-goto"
                 data-slide-index="${idx}"
                 aria-label="ดูภาพที่ ${idx + 1}: ${escapeHtml(slide.title || "")}"
               >
                 <img class="training-thumb-img" src="${escapeHtml(slide.imageUrl)}" alt="" loading="lazy">
                 <span class="training-thumb-label">${escapeHtml(slide.title || `ภาพที่ ${idx + 1}`)}</span>
               </button>`
             )
             .join("")}
         </div>`
      : "";

    const navControlsHtml = slides.length > 1
      ? `<button type="button" class="slider-nav-btn slider-nav-prev" data-action="gallery-prev" aria-label="ภาพก่อนหน้า">
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
         </button>
         <button type="button" class="slider-nav-btn slider-nav-next" data-action="gallery-next" aria-label="ภาพถัดไป">
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
         </button>`
      : "";

    const pauseBtnHtml = slides.length > 1
      ? `<button type="button" class="slider-pill-btn" data-action="gallery-toggle-autoplay" aria-pressed="${Boolean(state.galleryPaused)}">
           ${state.galleryPaused ? "▶ เล่นสไลด์" : "⏸ หยุดชั่วคราว"}
         </button>`
      : "";

    root.innerHTML = `
      <div class="training-slider-viewport" role="region" aria-roledescription="carousel" aria-label="สไลด์ภาพกิจกรรมการอบรมที่ผ่านมา" tabindex="0">
        <div class="slider-top-controls">
          ${pauseBtnHtml}
          <button type="button" class="slider-pill-btn" data-action="open-gallery-lightbox" data-slide-index="${currentIdx}" aria-label="ขยายดูภาพขนาดเต็ม">
            ⤢ ขยายภาพ
          </button>
        </div>
        ${navControlsHtml}
        <div id="training-slider-track" class="training-slider-track" style="transform:translateX(-${currentIdx * 100}%)">
          ${slidesHtml}
        </div>
      </div>
      ${thumbsHtml}
    `;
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
    document.querySelectorAll("#training-slider-root .training-thumb-btn").forEach((btn, idx) => {
      const active = idx === state.galleryIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  function openGalleryLightbox(db, state, index) {
    const slides = getActiveGallerySlides(db);
    if (!slides.length) return;
    const total = slides.length;
    const idx = ((Number(index) % total) + total) % total;
    state.galleryIndex = idx;
    updateTrainingSliderPosition(db, state);

    const slide = slides[idx];
    const metaParts = [slide.dateLabel, slide.location].filter(Boolean);
    document.getElementById("lightbox-meta").textContent = metaParts.length ? metaParts.join(" • ") : `ภาพที่ ${idx + 1} / ${total}`;
    document.getElementById("lightbox-title").textContent = slide.title || "ภาพกิจกรรมการอบรมที่ผ่านมา";
    const imgEl = document.getElementById("lightbox-image");
    imgEl.src = slide.imageUrl;
    imgEl.alt = slide.title || "ภาพกิจกรรมการอบรมที่ผ่านมา";
    document.getElementById("lightbox-caption").textContent = slide.caption || "";

    const prevBtn = document.getElementById("lightbox-prev-btn");
    const nextBtn = document.getElementById("lightbox-next-btn");
    if (prevBtn) prevBtn.hidden = total <= 1;
    if (nextBtn) nextBtn.hidden = total <= 1;

    const dlg = document.getElementById("gallery-lightbox-dialog");
    if (dlg && !dlg.open) dlg.showModal();
  }

  window.TheOneSafetyUI = {
    escapeHtml,
    formatMoney,
    formatThaiDate,
    formatThaiDateRange,
    getScheduleStatusMeta,
    showToast,
    renderAll(db, state) {
      renderSiteChrome(db, state);
      renderTrainingGallery(db, state);
      renderCategoryTabs(db, state);
      renderCourseGrid(db, state);
      renderSchedules(db, state);
      renderQuizFactors(db, state);
      renderAssessmentResults(db, state);
      renderLawsSection(db, state);
    },
    getActiveGallerySlides,
    renderTrainingGallery,
    updateTrainingSliderPosition,
    openGalleryLightbox,
    evaluateFactoryAssessment,
    renderAssessmentResults,
    renderLawsSection,
    openCourseDetailModal,
    populateRegistrationForm,
    openMemberPortalModal(db, user) {
      if (!user) return;
      document.getElementById("member-portal-subtitle").textContent = `${user.fullName} • ${user.company || "-"} (${user.email})`;
      const myAssessments = (db.assessments || []).filter((a) => user.role === "admin" || a.userId === user.id);
      const myRegs = (db.registrations || []).filter((r) => user.role === "admin" || r.userId === user.id);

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
                  <span class="upcoming-mini-date">${escapeHtml(r.type)} • ${Number(r.seats)} ท่าน • สถานะ: ${escapeHtml(r.status)}</span>
                  <span class="upcoming-mini-title">${escapeHtml(r.courseTitle)}</span>
                  <span class="upcoming-mini-meta">${escapeHtml(r.scheduleLabel || "-")}</span>
                </div>
              </li>`
            )
            .join("")
        : `<li class="upcoming-mini-item"><span class="upcoming-mini-meta">ยังไม่มีประวัติการสมัครอบรมหรือขอใบเสนอราคา</span></li>`;

      document.getElementById("member-portal-body").innerHTML = `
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
      document.getElementById("member-portal-dialog").showModal();
    }
  };
})();
