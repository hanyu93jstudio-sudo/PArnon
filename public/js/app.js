(function () {
  const {
    renderAll,
    getActiveGallerySlides,
    renderTrainingGallery,
    updateTrainingSliderPosition,
    openGalleryLightbox,
    getCoursePopupList,
    renderCoursePromoPopup,
    openCoursePromoPopup,
    renderInstructorsSection,
    openInstructorDetailModal,
    openCourseDetailModal,
    populateRegistrationForm,
    openBookingReceiptModal,
    openMemberPortalModal,
    evaluateFactoryAssessment,
    renderAssessmentResults,
    renderLawsSection,
    switchView,
    formatThaiDateRange,
    openDialog,
    closeDialog,
    showToast
  } = window.TheOneSafetyUI;

  const state = {
    db: null,
    currentUser: window.TheOneSafetyStorage.getCurrentUser(),
    isAdmin: window.TheOneSafetyStorage.isAdminLoggedIn(),
    currentView: "home",
    selectedCourseId: null,
    knowledgeTab: "assessment",
    galleryIndex: 0,
    galleryPaused: false,
    coursePopupIndex: 0,
    coursePopupFilter: "featured",
    selectedCategory: "ALL",
    selectedFormat: "ALL",
    searchQuery: "",
    scheduleCourse: "ALL",
    scheduleFormat: "ALL",
    scheduleMonth: "ALL",
    scheduleProvince: "ALL",
    schedulePage: 1,
    lawSearchQuery: "",
    lawCategory: "ALL",
    instructorSearchQuery: "",
    quizBusinessType: "2",
    quizHeadcount: 30,
    quizSelectedFactors: new Set()
  };

  let pendingAfterAuth = null;
  let pendingAfterAdminLogin = null;
  let galleryAutoplayTimer = null;
  let galleryHoverPaused = false;
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function stopGalleryAutoplay() {
    if (galleryAutoplayTimer) {
      clearInterval(galleryAutoplayTimer);
      galleryAutoplayTimer = null;
    }
  }

  function startGalleryAutoplay() {
    stopGalleryAutoplay();
    if (prefersReducedMotion || state.galleryPaused || galleryHoverPaused || !state.db) return;
    const slides = getActiveGallerySlides(state.db);
    if (slides.length <= 1) return;
    galleryAutoplayTimer = setInterval(() => {
      const activeSlides = getActiveGallerySlides(state.db);
      if (activeSlides.length <= 1) return;
      state.galleryIndex = (state.galleryIndex + 1) % activeSlides.length;
      updateTrainingSliderPosition(state.db, state);
    }, 5500);
  }

  function getState() {
    return state;
  }

  async function commitDb(nextDb, skipSave) {
    if (skipSave) {
      state.db = nextDb;
    } else {
      state.db = await window.TheOneSafetyStorage.save(nextDb);
    }
    renderAll(state.db, state);
    startGalleryAutoplay();
  }

  function wireDialogCloseAndBackdrop() {
    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeDialog(btn.dataset.closeDialog);
      });
    });

    document.querySelectorAll("dialog.modal").forEach((dlg) => {
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) closeDialog(dlg);
      });
    });
  }

  function openAdminEntry() {
    if (state.isAdmin) {
      window.TheOneSafetyAdmin.openConsole(state.db);
    } else {
      document.getElementById("login-error").hidden = true;
      document.getElementById("login-password").value = "";
      openDialog("admin-login-dialog");
      document.getElementById("login-password").focus();
    }
  }

  function setAuthModalMode(mode) {
    const targetMode = ["register", "login", "forgot"].includes(mode) ? mode : "register";
    document.querySelectorAll(".auth-mode-tab").forEach((b) => b.classList.toggle("is-active", b.dataset.authMode === targetMode));
    document.getElementById("member-register-form").hidden = targetMode !== "register";
    document.getElementById("member-login-form").hidden = targetMode !== "login";
    document.getElementById("member-forgot-form").hidden = targetMode !== "forgot";
    document.getElementById("mem-reg-error").hidden = true;
    document.getElementById("mem-login-error").hidden = true;
    const forgotErr = document.getElementById("mem-forgot-error");
    const forgotOk = document.getElementById("mem-forgot-success");
    if (forgotErr) forgotErr.hidden = true;
    if (forgotOk) forgotOk.hidden = true;

    if (targetMode === "forgot") {
      const isGas = window.TheOneSafetyStorage.mode === "gas";
      const otpRow = document.getElementById("forgot-otp-row");
      const phoneRow = document.getElementById("forgot-phone-row");
      const otpInput = document.getElementById("forgot-otp");
      const phoneInput = document.getElementById("forgot-phone");
      const hintEl = document.getElementById("forgot-mode-hint");
      if (otpRow) otpRow.hidden = !isGas;
      if (phoneRow) phoneRow.hidden = isGas;
      if (otpInput) otpInput.required = isGas;
      if (phoneInput) phoneInput.required = !isGas;
      if (hintEl) {
        const i18n = window.TheOneSafetyI18n;
        hintEl.textContent = isGas
          ? (i18n ? i18n.t("auth.forgotHintGas") : "กรอกอีเมลแล้วกด 'ขอรหัส OTP' ระบบจะส่งรหัส 6 หลักไปยังอีเมลของท่าน")
          : (i18n ? i18n.t("auth.forgotHintLocal") : "กรอกอีเมลและเบอร์โทรศัพท์ที่ลงทะเบียนไว้เพื่อยืนยันตัวตนและตั้งรหัสผ่านใหม่");
      }
    }
  }

  function openMemberAuthModal(mode, afterAction) {
    pendingAfterAuth = afterAction || null;
    setAuthModalMode(mode || "register");
    openDialog("member-auth-dialog");
  }

  async function saveCurrentAssessmentForUser() {
    if (!state.currentUser) return;
    const res = evaluateFactoryAssessment(state.db, state);
    const payload = {
      id: window.TheOneSafetyStorage.generateId("asm"),
      userId: state.currentUser.id,
      fullName: state.currentUser.fullName,
      company: state.currentUser.company || "-",
      phone: state.currentUser.phone || "",
      businessType: res.businessType,
      headcount: res.headcount,
      selectedFactorIds: Array.from(state.quizSelectedFactors),
      lawsSummary: res.laws.map((l) => l.code).join(", "),
      coursesSummary: res.courses.map((c) => c.code).join(", "),
      createdAt: new Date().toISOString()
    };
    state.db = await window.TheOneSafetyStorage.saveAssessment(state.db, payload);
  }

  function onEl(id, evt, fn) {
    const el = document.getElementById(id);
    if (el) el.addEventListener(evt, fn);
  }

  async function init() {
    state.db = await window.TheOneSafetyStorage.load();
    state.currentUser = window.TheOneSafetyStorage.getCurrentUser();
    state.isAdmin = window.TheOneSafetyStorage.isAdminLoggedIn();
    (state.db.complianceFactors || []).forEach((f) => {
      if (f.defaultChecked) state.quizSelectedFactors.add(f.id);
    });

    const params = new URLSearchParams(window.location.search || "");
    const pageName = document.body.dataset.page || "home";
    state.currentView = pageName;

    if (pageName === "course-detail") {
      state.selectedCourseId = (params.get("id") || params.get("course") || "").trim() || null;
    }
    if (pageName === "courses") {
      const fmt = (params.get("format") || "").trim();
      const cat = (params.get("category") || "").trim();
      const q = (params.get("q") || "").trim();
      if (fmt) state.selectedFormat = fmt;
      if (cat) state.selectedCategory = cat;
      if (q) {
        state.searchQuery = q;
        const catSearch = document.getElementById("catalog-search-input");
        if (catSearch) catSearch.value = q;
      }
    }
    if (pageName === "knowledge") {
      const h = (window.location.hash || "").replace(/^#/, "");
      if (h === "laws" || h === "instructors" || h === "assessment") {
        state.knowledgeTab = h;
      } else if (h.startsWith("law-card-")) {
        state.knowledgeTab = "laws";
      }
    }

    renderAll(state.db, state);
    if (pageName === "courses" && state.selectedFormat !== "ALL") {
      document.querySelectorAll(".format-chip").forEach((c) => c.classList.toggle("is-active", c.dataset.format === state.selectedFormat));
    }
    if (pageName === "knowledge" && (window.location.hash || "").startsWith("#law-card-")) {
      setTimeout(() => {
        const targetLaw = document.getElementById(window.location.hash.slice(1));
        if (targetLaw) targetLaw.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
    }

    startGalleryAutoplay();
    wireDialogCloseAndBackdrop();
    window.TheOneSafetyAdmin.initAdminHandlers(getState, commitDb);

    // Course & gallery welcome pop-ups stay OFF by default unless Admin explicitly enabled them
    const registerCourseId = (params.get("register") || "").trim();
    const entryMenus = (state.db.siteSettings && state.db.siteSettings.visibleMenus) || {};
    if (registerCourseId && ((state.db && state.db.courses) || []).some((c) => c && c.id === registerCourseId)) {
      populateRegistrationForm(state.db, { courseId: registerCourseId, currentUser: state.currentUser });
    } else if (pageName === "home" && getActiveGallerySlides(state.db).length > 0 && entryMenus.gallery !== false && entryMenus.galleryPopup === true) {
      openGalleryLightbox(state.db, state, 0);
    } else if (pageName === "home" && ((state.db && state.db.courses) || []).some((c) => c && c.active !== false) && entryMenus.coursePopup === true) {
      openCoursePromoPopup(state.db, state);
    }

    const coursePopupDlg = document.getElementById("welcome-course-popup-dialog");
    if (coursePopupDlg) {
      coursePopupDlg.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        const list = getCoursePopupList(state.db, state.coursePopupFilter);
        if (!list.length) return;
        e.preventDefault();
        const delta = e.key === "ArrowRight" ? 1 : -1;
        state.coursePopupIndex = ((state.coursePopupIndex + delta) % list.length + list.length) % list.length;
        renderCoursePromoPopup(state.db, state);
      });
    }

    // Language switcher (TH / EN / ZH)
    const langSwitcher = document.getElementById("lang-switcher");
    if (langSwitcher && window.TheOneSafetyI18n) {
      langSwitcher.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-set-lang]");
        if (!btn) return;
        const nextLang = btn.dataset.setLang;
        if (nextLang === window.TheOneSafetyI18n.getLang()) return;
        window.TheOneSafetyI18n.setLang(nextLang);
        renderAll(state.db, state);
        showToast(window.TheOneSafetyI18n.t("toast.langChanged"));
      });
    }

    // Training Gallery Slider interactions (hover pause, touch swipe, keyboard, lightbox)
    const sliderRoot = document.getElementById("training-slider-root");
    if (sliderRoot) {
      let touchStartX = 0;
      sliderRoot.addEventListener("mouseenter", () => {
        galleryHoverPaused = true;
        stopGalleryAutoplay();
      });
      sliderRoot.addEventListener("mouseleave", () => {
        galleryHoverPaused = false;
        startGalleryAutoplay();
      });
      sliderRoot.addEventListener("focusin", () => {
        galleryHoverPaused = true;
        stopGalleryAutoplay();
      });
      sliderRoot.addEventListener("focusout", (e) => {
        if (!sliderRoot.contains(e.relatedTarget)) {
          galleryHoverPaused = false;
          startGalleryAutoplay();
        }
      });
      sliderRoot.addEventListener("touchstart", (e) => {
        if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX;
      }, { passive: true });
      sliderRoot.addEventListener("touchend", (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 42) {
          state.galleryIndex += dx < 0 ? 1 : -1;
          updateTrainingSliderPosition(state.db, state);
          startGalleryAutoplay();
        }
      }, { passive: true });
      sliderRoot.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          state.galleryIndex += 1;
          updateTrainingSliderPosition(state.db, state);
          startGalleryAutoplay();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          state.galleryIndex -= 1;
          updateTrainingSliderPosition(state.db, state);
          startGalleryAutoplay();
        }
      });
    }

    const lightboxDlg = document.getElementById("gallery-lightbox-dialog");
    const lightboxPrev = document.getElementById("lightbox-prev-btn");
    const lightboxNext = document.getElementById("lightbox-next-btn");
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", () => {
        openGalleryLightbox(state.db, state, state.galleryIndex - 1);
        startGalleryAutoplay();
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", () => {
        openGalleryLightbox(state.db, state, state.galleryIndex + 1);
        startGalleryAutoplay();
      });
    }
    if (lightboxDlg) {
      let lbTouchStartX = 0;
      lightboxDlg.addEventListener("touchstart", (e) => {
        if (e.touches && e.touches[0]) lbTouchStartX = e.touches[0].clientX;
      }, { passive: true });
      lightboxDlg.addEventListener("touchend", (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - lbTouchStartX;
        if (Math.abs(dx) > 42) {
          openGalleryLightbox(state.db, state, state.galleryIndex + (dx < 0 ? 1 : -1));
          startGalleryAutoplay();
        }
      }, { passive: true });
      lightboxDlg.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          openGalleryLightbox(state.db, state, state.galleryIndex + 1);
          startGalleryAutoplay();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          openGalleryLightbox(state.db, state, state.galleryIndex - 1);
          startGalleryAutoplay();
        }
      });
    }

    // Mobile nav toggle & multi-page hash support
    const navToggle = document.getElementById("mobile-nav-toggle");
    const primaryNav = document.getElementById("primary-nav");
    if (navToggle && primaryNav) {
      const closeMobileNav = () => {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      };
      navToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = primaryNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(open));
      });
      primaryNav.addEventListener("click", (e) => {
        if (e.target.closest("a, button")) closeMobileNav();
      });
      document.addEventListener("click", (e) => {
        if (primaryNav.classList.contains("is-open") && !primaryNav.contains(e.target) && !navToggle.contains(e.target)) {
          closeMobileNav();
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && primaryNav.classList.contains("is-open")) closeMobileNav();
      });
    }

    function applyKnowledgeHash() {
      if ((document.body.dataset.page || "") !== "knowledge") return;
      const h = (window.location.hash || "").replace(/^#/, "");
      if (h === "assessment" || h === "laws" || h === "instructors") {
        state.knowledgeTab = h;
        renderAll(state.db, state);
      } else if (h.startsWith("law-card-")) {
        state.knowledgeTab = "laws";
        renderAll(state.db, state);
        setTimeout(() => {
          const el = document.getElementById(h);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 60);
      }
    }
    window.addEventListener("hashchange", applyKnowledgeHash);

    // Knowledge Hub sub-tab switching
    document.querySelectorAll("[data-knowledge-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        state.knowledgeTab = tabBtn.dataset.knowledgeTab || "assessment";
        window.location.hash = state.knowledgeTab;
        renderAll(state.db, state);
      });
    });

    onEl("hero-search-form", "submit", (e) => {
      e.preventDefault();
      const inputEl = document.getElementById("hero-search-input");
      const val = inputEl ? inputEl.value : "";
      window.location.href = `courses.html${val ? `?q=${encodeURIComponent(val)}` : ""}#catalog`;
    });

    onEl("catalog-search-input", "input", (e) => {
      state.searchQuery = e.target.value;
      renderAll(state.db, state);
    });

    onEl("instructor-search-input", "input", (e) => {
      state.instructorSearchQuery = e.target.value;
      renderInstructorsSection(state.db, state);
    });

    onEl("category-filter-bar", "click", (e) => {
      const tab = e.target.closest("[data-category]");
      if (!tab) return;
      state.selectedCategory = tab.dataset.category;
      renderAll(state.db, state);
    });

    const formatFiltersEl = document.querySelector(".format-filters");
    if (formatFiltersEl) {
      formatFiltersEl.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-format]");
        if (!chip) return;
        state.selectedFormat = chip.dataset.format;
        document.querySelectorAll(".format-chip").forEach((c) => c.classList.toggle("is-active", c === chip));
        renderAll(state.db, state);
      });
    }

    onEl("schedule-course-filter", "change", (e) => {
      state.scheduleCourse = e.target.value;
      state.schedulePage = 1;
      renderAll(state.db, state);
    });
    onEl("schedule-month-filter", "change", (e) => {
      state.scheduleMonth = e.target.value;
      state.schedulePage = 1;
      renderAll(state.db, state);
    });
    onEl("schedule-province-filter", "change", (e) => {
      state.scheduleProvince = e.target.value;
      state.schedulePage = 1;
      renderAll(state.db, state);
    });
    onEl("schedule-search-form", "submit", (e) => {
      e.preventDefault();
      state.schedulePage = 1;
      renderAll(state.db, state);
    });
    onEl("schedule-format-tabs", "click", (e) => {
      const tabBtn = e.target.closest("[data-sch-format]");
      if (!tabBtn) return;
      state.scheduleFormat = tabBtn.dataset.schFormat || "ALL";
      state.schedulePage = 1;
      renderAll(state.db, state);
    });
    onEl("reset-schedule-filter-btn", "click", () => {
      state.scheduleCourse = "ALL";
      state.scheduleFormat = "ALL";
      state.scheduleMonth = "ALL";
      state.scheduleProvince = "ALL";
      state.schedulePage = 1;
      renderAll(state.db, state);
    });

    // Contact Page Inquiry Form Submit
    const contactPageForm = document.getElementById("contact-page-form");
    if (contactPageForm) {
      contactPageForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const courseId = String(fd.get("courseId") || "");
        const course = state.db.courses.find((c) => c.id === courseId);
        const entry = {
          id: window.TheOneSafetyStorage.generateId("msg"),
          createdAt: new Date().toISOString(),
          fullName: String(fd.get("fullName") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          email: String(fd.get("email") || "").trim(),
          company: String(fd.get("company") || "").trim(),
          courseId,
          courseTitle: course ? `${course.code} — ${course.title}` : "",
          message: String(fd.get("message") || "").trim(),
          status: "new"
        };
        try {
          const res = await window.TheOneSafetyStorage.addContactMessage(state.db, entry);
          state.db = res.db;
          e.target.reset();
          showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.contactSent") : "ส่งข้อความเรียบร้อยแล้ว เจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุด");
        } catch (err) {
          showToast(err.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.contactFailed") : "ส่งข้อความไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"), "error");
        }
      });
    }

    // Factory Compliance Quiz events
    onEl("quiz-business-type", "change", (e) => {
      state.quizBusinessType = e.target.value;
      renderAssessmentResults(state.db, state);
    });
    onEl("quiz-headcount", "change", (e) => {
      state.quizHeadcount = Number(e.target.value || 30);
      renderAssessmentResults(state.db, state);
    });
    onEl("quiz-factors-grid", "change", (e) => {
      const cb = e.target.closest('input[name="quizFactor"]');
      if (!cb) return;
      if (cb.checked) state.quizSelectedFactors.add(cb.value);
      else state.quizSelectedFactors.delete(cb.value);
      cb.closest(".factor-option").classList.toggle("is-checked", cb.checked);
      renderAssessmentResults(state.db, state);
    });
    onEl("factory-assessment-form", "submit", async (e) => {
      e.preventDefault();
      if (!state.currentUser) {
        renderAssessmentResults(state.db, state);
        openMemberAuthModal("register", "unlock-assessment");
        showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.quizNeedAuth") : "กรุณาสมัครสมาชิกหรือเข้าสู่ระบบเพื่อดูผลประเมินฉบับเต็ม");
        return;
      }
      try {
        await saveCurrentAssessmentForUser();
        renderAssessmentResults(state.db, state);
        const resPanel = document.getElementById("assessment-results-panel");
        if (resPanel) resPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.quizSaved") : "วิเคราะห์ผลและบันทึกประวัติให้บริษัทของท่านเรียบร้อยแล้ว");
      } catch (err) {
        showToast(err.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.quizSaveFailed") : "บันทึกผลประเมินไม่สำเร็จ"), "error");
      }
    });
    onEl("quiz-reset-btn", "click", () => {
      state.quizBusinessType = "2";
      state.quizHeadcount = 30;
      const bizEl = document.getElementById("quiz-business-type");
      const hcEl = document.getElementById("quiz-headcount");
      if (bizEl) bizEl.value = "2";
      if (hcEl) hcEl.value = "30";
      state.quizSelectedFactors = new Set(
        (state.db.complianceFactors || []).filter((f) => f.defaultChecked).map((f) => f.id)
      );
      renderAll(state.db, state);
    });

    // Safety Law search & filter events
    onEl("law-search-input", "input", (e) => {
      state.lawSearchQuery = e.target.value;
      renderLawsSection(state.db, state);
    });
    onEl("law-category-filters", "click", (e) => {
      const chip = e.target.closest("[data-law-cat]");
      if (!chip) return;
      state.lawCategory = chip.dataset.lawCat;
      document.querySelectorAll("#law-category-filters .format-chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      renderLawsSection(state.db, state);
    });

    // Global action delegation (gallery, instructors, courses, member portal, receipts)
    document.body.addEventListener("click", async (e) => {
      const trigger = e.target.closest("[data-action]");
      if (!trigger) return;
      const action = trigger.dataset.action;

      if (action === "gallery-prev") {
        state.galleryIndex -= 1;
        updateTrainingSliderPosition(state.db, state);
        startGalleryAutoplay();
      } else if (action === "gallery-next") {
        state.galleryIndex += 1;
        updateTrainingSliderPosition(state.db, state);
        startGalleryAutoplay();
      } else if (action === "gallery-goto" || action === "lightbox-goto") {
        state.galleryIndex = Number(trigger.dataset.slideIndex || 0);
        updateTrainingSliderPosition(state.db, state);
        startGalleryAutoplay();
      } else if (action === "lightbox-view-course") {
        const courseId = trigger.dataset.courseId;
        closeDialog("gallery-lightbox-dialog");
        if (courseId) openCourseDetailModal(state.db, courseId);
      } else if (action === "gallery-toggle-autoplay") {
        state.galleryPaused = !state.galleryPaused;
        renderTrainingGallery(state.db, state);
        updateTrainingSliderPosition(state.db, state);
        if (state.galleryPaused) stopGalleryAutoplay();
        else startGalleryAutoplay();
      } else if (action === "open-gallery-lightbox") {
        openGalleryLightbox(state.db, state, Number(trigger.dataset.slideIndex || state.galleryIndex));
      } else if (action === "open-gallery-admin") {
        if (state.isAdmin) {
          window.TheOneSafetyAdmin.openConsole(state.db, "gallery");
        } else {
          pendingAfterAdminLogin = "gallery";
          openAdminEntry();
        }
      } else if (action === "floating-facebook-unlinked") {
        if (state.isAdmin) {
          window.TheOneSafetyAdmin.openConsole(state.db, "settings");
          setTimeout(() => {
            const fbInput = document.getElementById("set-facebook-url");
            if (fbInput) fbInput.focus();
          }, 80);
        } else {
          showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.fbSoon") : "กำลังอัปเดตลิงก์เพจ Facebook เร็วๆ นี้");
        }
      } else if (action === "open-member-auth") {
        openMemberAuthModal(trigger.dataset.mode || "register", trigger.dataset.after || null);
      } else if (action === "open-member-portal") {
        openMemberPortalModal(state.db, state.currentUser, "overview");
      } else if (action === "load-saved-assessment") {
        const asm = (state.db.assessments || []).find((a) => a.id === trigger.dataset.assessmentId);
        if (asm) {
          state.quizBusinessType = String(asm.businessType || "2");
          state.quizHeadcount = Number(asm.headcount || 30);
          const factorIds = Array.isArray(asm.selectedFactorIds)
            ? asm.selectedFactorIds
            : (Array.isArray(asm.selectedFactorIds_json) ? asm.selectedFactorIds_json : []);
          state.quizSelectedFactors = new Set(factorIds);
          const bizEl = document.getElementById("quiz-business-type");
          const hcEl = document.getElementById("quiz-headcount");
          const resPanel = document.getElementById("assessment-results-panel");
          if (bizEl) bizEl.value = state.quizBusinessType;
          if (hcEl) hcEl.value = String(state.quizHeadcount);
          closeDialog("member-portal-dialog");
          renderAll(state.db, state);
          if (resPanel) resPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
          showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.assessmentLoaded") : "โหลดผลประเมินย้อนหลังเรียบร้อยแล้ว");
        }
      } else if (action === "quote-saved-assessment") {
        const asm = (state.db.assessments || []).find((a) => a.id === trigger.dataset.assessmentId);
        if (asm) {
          const factorIds = Array.isArray(asm.selectedFactorIds)
            ? asm.selectedFactorIds
            : (Array.isArray(asm.selectedFactorIds_json) ? asm.selectedFactorIds_json : []);
          const res = evaluateFactoryAssessment(state.db, {
            quizBusinessType: String(asm.businessType || "2"),
            quizHeadcount: Number(asm.headcount || 30),
            quizSelectedFactors: new Set(factorIds)
          });
          const courseSummary = res.courses.map((c) => `${c.code} ${c.title}`).join(", ");
          const inspectSummary = res.inspections.slice(0, 4).join(" / ");
          const summaryNote = [
            `[ขอใบเสนอราคาจากประวัติผลประเมินโรงงาน]`,
            `ประเภทกิจการ: บัญชี ${res.businessType}, ลูกจ้างราว ${res.headcount} คน`,
            `หลักสูตรที่เข้าข่าย: ${courseSummary || "-"}`,
            `การตรวจรับรองความปลอดภัย: ${inspectSummary || "-"}`
          ].join("\n");
          closeDialog("member-portal-dialog");
          populateRegistrationForm(state.db, {
            type: "In-House",
            courseId: res.courses[0] ? res.courses[0].id : undefined,
            seats: Math.min(res.headcount, 30),
            notes: summaryNote,
            currentUser: state.currentUser
          });
        }
      } else if (action === "view-booking-receipt") {
        const reg = (state.db.registrations || []).find((r) => r.id === trigger.dataset.regId);
        if (reg) {
          openBookingReceiptModal(state.db, reg);
        }
      } else if (action === "member-logout") {
        await window.TheOneSafetyStorage.logoutUser();
        state.currentUser = null;
        state.isAdmin = false;
        renderAll(state.db, state);
        showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.loggedOut") : "ออกจากระบบเรียบร้อยแล้ว");
      } else if (action === "open-course-popup") {
        openCoursePromoPopup(state.db, state);
      } else if (action === "carousel-prev" || action === "carousel-next") {
        const track = document.getElementById("featured-courses-track");
        if (track) {
          const step = action === "carousel-next" ? 320 : -320;
          track.scrollBy({ left: step, behavior: "smooth" });
        }
      } else if (action === "related-prev" || action === "related-next") {
        const track = document.getElementById("related-courses-track");
        if (track) {
          const step = action === "related-next" ? 310 : -310;
          track.scrollBy({ left: step, behavior: "smooth" });
        }
      } else if (action === "popup-prev" || action === "popup-next") {
        const list = getCoursePopupList(state.db, state.coursePopupFilter);
        if (list.length > 0) {
          const delta = action === "popup-next" ? 1 : -1;
          state.coursePopupIndex = ((state.coursePopupIndex + delta) % list.length + list.length) % list.length;
          renderCoursePromoPopup(state.db, state);
        }
      } else if (action === "popup-select-course") {
        const idx = Number(trigger.dataset.popupIndex);
        if (!Number.isNaN(idx)) {
          state.coursePopupIndex = idx;
          renderCoursePromoPopup(state.db, state);
        }
      } else if (action === "popup-filter") {
        state.coursePopupFilter = trigger.dataset.popupFilter === "all" ? "all" : "featured";
        state.coursePopupIndex = 0;
        renderCoursePromoPopup(state.db, state);
      } else if (action === "popup-view-course") {
        closeDialog("welcome-course-popup-dialog");
        openCourseDetailModal(state.db, trigger.dataset.courseId);
      } else if (action === "popup-register-course") {
        closeDialog("welcome-course-popup-dialog");
        populateRegistrationForm(state.db, { courseId: trigger.dataset.courseId, currentUser: state.currentUser });
      } else if (action === "open-courses-admin") {
        closeDialog("welcome-course-popup-dialog");
        if (state.isAdmin) {
          window.TheOneSafetyAdmin.openConsole(state.db, "courses");
        } else {
          pendingAfterAdminLogin = "courses";
          openAdminEntry();
        }
      } else if (action === "view-course") {
        e.preventDefault();
        window.location.href = `course-detail.html?id=${encodeURIComponent(trigger.dataset.courseId)}`;
      } else if (action === "pick-category-card") {
        state.selectedCategory = trigger.dataset.category || "ALL";
        renderAll(state.db, state);
        const catWrap = document.getElementById("courses-catalog-wrap");
        if (catWrap) catWrap.scrollIntoView({ behavior: "smooth" });
      } else if (action === "scroll-full-catalog") {
        state.selectedCategory = "ALL";
        state.selectedFormat = "ALL";
        renderAll(state.db, state);
        const catWrap = document.getElementById("courses-catalog-wrap");
        if (catWrap) catWrap.scrollIntoView({ behavior: "smooth" });
      } else if (action === "goto-online-courses") {
        window.location.href = "courses.html?format=Online#catalog";
      } else if (action === "open-inhouse-quote") {
        populateRegistrationForm(state.db, { type: "In-House", currentUser: state.currentUser });
      } else if (action === "copy-line-id") {
        e.preventDefault();
        const lineId = (state.db.siteSettings && state.db.siteSettings.lineId) || "@theonesafety";
        try { await navigator.clipboard.writeText(lineId); } catch (_e) {}
        showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.lineCopied", { lineId }) : `คัดลอก LINE ID: ${lineId} เรียบร้อยแล้ว`);
      } else if (action === "schedule-page") {
        state.schedulePage = Math.max(1, Number(trigger.dataset.page || 1));
        renderAll(state.db, state);
      } else if (action === "print-schedule") {
        window.print();
      } else if (action === "view-instructor") {
        openInstructorDetailModal(state.db, trigger.dataset.instructorId);
      } else if (action === "view-course-from-instructor") {
        closeDialog("instructor-detail-dialog");
        openCourseDetailModal(state.db, trigger.dataset.courseId);
      } else if (action === "reset-instructor-filters") {
        state.instructorSearchQuery = "";
        const insSearchEl = document.getElementById("instructor-search-input");
        if (insSearchEl) insSearchEl.value = "";
        renderInstructorsSection(state.db, state);
      } else if (action === "admin-edit-instructor" && state.isAdmin) {
        closeDialog("instructor-detail-dialog");
        window.TheOneSafetyAdmin.openInstructorEditor(state.db, trigger.dataset.instructorId);
      } else if (action === "register-course") {
        populateRegistrationForm(state.db, { courseId: trigger.dataset.courseId, currentUser: state.currentUser });
      } else if (action === "register-schedule") {
        populateRegistrationForm(state.db, {
          courseId: trigger.dataset.courseId,
          scheduleId: trigger.dataset.scheduleId,
          type: "Public",
          currentUser: state.currentUser
        });
      } else if (action === "register-schedule-from-detail") {
        closeDialog("course-detail-dialog");
        populateRegistrationForm(state.db, {
          courseId: trigger.dataset.courseId,
          scheduleId: trigger.dataset.scheduleId,
          type: "Public",
          currentUser: state.currentUser
        });
      } else if (action === "reset-course-filters") {
        state.selectedCategory = "ALL";
        state.selectedFormat = "ALL";
        state.searchQuery = "";
        const catSearch = document.getElementById("catalog-search-input");
        const heroSearch = document.getElementById("hero-search-input");
        if (catSearch) catSearch.value = "";
        if (heroSearch) heroSearch.value = "";
        document.querySelectorAll(".format-chip").forEach((c) => c.classList.toggle("is-active", c.dataset.format === "ALL"));
        renderAll(state.db, state);
      } else if (action === "reset-law-filters") {
        state.lawSearchQuery = "";
        state.lawCategory = "ALL";
        const lawSearch = document.getElementById("law-search-input");
        if (lawSearch) lawSearch.value = "";
        document.querySelectorAll("#law-category-filters .format-chip").forEach((c) => c.classList.toggle("is-active", c.dataset.lawCat === "ALL"));
        renderLawsSection(state.db, state);
      } else if (action === "print-assessment") {
        window.print();
      } else if (action === "quote-from-assessment") {
        const res = evaluateFactoryAssessment(state.db, state);
        const courseSummary = res.courses.map((c) => `${c.code} ${c.title}`).join(", ");
        const inspectSummary = res.inspections.slice(0, 4).join(" / ");
        const summaryNote = [
          `[ขอใบเสนอราคาจากแบบประเมินโรงงาน]`,
          `ประเภทกิจการ: บัญชี ${res.businessType}, ลูกจ้างราว ${res.headcount} คน`,
          `หลักสูตรที่เข้าข่าย: ${courseSummary || "-"}`,
          `การตรวจรับรองความปลอดภัย: ${inspectSummary || "-"}`
        ].join("\n");
        populateRegistrationForm(state.db, {
          type: "In-House",
          courseId: res.courses[0] ? res.courses[0].id : undefined,
          seats: Math.min(res.headcount, 30),
          notes: summaryNote,
          currentUser: state.currentUser
        });
      } else if (action === "admin-edit-course" && state.isAdmin) {
        window.TheOneSafetyAdmin.openCourseEditor(state.db, trigger.dataset.courseId);
      } else if (action === "admin-toggle-course" && state.isAdmin) {
        try {
          const nextDb = JSON.parse(JSON.stringify(state.db));
          const course = nextDb.courses.find((c) => c.id === trigger.dataset.courseId);
          if (course) {
            course.active = course.active === false;
            await commitDb(nextDb);
            showToast(course.active ? "เปิดแสดงหลักสูตรแล้ว" : "ซ่อนหลักสูตรแล้ว");
          }
        } catch (err) {
          showToast(err.message || "บันทึกการเปลี่ยนแปลงไม่สำเร็จ", "error");
        }
      }
    });

    onEl("detail-register-btn", "click", (e) => {
      const courseId = e.currentTarget.dataset.courseId;
      closeDialog("course-detail-dialog");
      populateRegistrationForm(state.db, { courseId, currentUser: state.currentUser });
    });

    onEl("header-register-btn", "click", () => {
      populateRegistrationForm(state.db, { currentUser: state.currentUser });
    });

    onEl("open-inhouse-quote-btn", "click", () => {
      populateRegistrationForm(state.db, { type: "In-House", currentUser: state.currentUser });
    });

    // Member Auth Tab Switch & Submit
    document.querySelectorAll(".auth-mode-tab").forEach((tab) => {
      tab.addEventListener("click", () => setAuthModalMode(tab.dataset.authMode));
    });

    async function handleAuthSuccess(result) {
      state.currentUser = result.user;
      state.db = result.db;
      state.isAdmin = result.user.role === "admin";
      closeDialog("member-auth-dialog");
      if (pendingAfterAuth === "unlock-assessment") {
        pendingAfterAuth = null;
        await saveCurrentAssessmentForUser();
        renderAll(state.db, state);
        const resPanel = document.getElementById("assessment-results-panel");
        if (resPanel) resPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        renderAll(state.db, state);
      }
    }

    onEl("member-register-form", "submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("mem-reg-error");
      if (errEl) errEl.hidden = true;
      const fd = new FormData(e.target);
      try {
        const result = await window.TheOneSafetyStorage.registerMember(state.db, {
          fullName: fd.get("fullName"),
          company: fd.get("company"),
          phone: fd.get("phone"),
          email: fd.get("email"),
          password: fd.get("password")
        });
        e.target.reset();
        await handleAuthSuccess(result);
        showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.authRegSuccess") : "สมัครสมาชิกสำเร็จ! ปลดล็อกผลการประเมินเรียบร้อยแล้ว");
      } catch (err) {
        if (errEl) {
          errEl.textContent = err.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.authRegFailed") : "สมัครสมาชิกไม่สำเร็จ");
          errEl.hidden = false;
        }
      }
    });

    onEl("member-login-form", "submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("mem-login-error");
      if (errEl) errEl.hidden = true;
      const fd = new FormData(e.target);
      try {
        const result = await window.TheOneSafetyStorage.loginUser(state.db, fd.get("identifier"), fd.get("password"));
        e.target.reset();
        await handleAuthSuccess(result);
        showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.authLoginSuccess") : "เข้าสู่ระบบเรียบร้อยแล้ว");
      } catch (err) {
        if (errEl) {
          errEl.textContent = err.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.authLoginFailed") : "เข้าสู่ระบบไม่สำเร็จ");
          errEl.hidden = false;
        }
      }
    });

    // Member Forgot Password (OTP & Reset)
    const sendOtpBtn = document.getElementById("send-forgot-otp-btn");
    if (sendOtpBtn) {
      sendOtpBtn.addEventListener("click", async () => {
        const email = document.getElementById("forgot-email").value.trim();
        const errEl = document.getElementById("mem-forgot-error");
        const okEl = document.getElementById("mem-forgot-success");
        errEl.hidden = true;
        okEl.hidden = true;
        if (!email) {
          errEl.textContent = window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.otpEmailRequired") : "กรุณากรอกอีเมลก่อนขอรหัส OTP";
          errEl.hidden = false;
          return;
        }
        try {
          const res = await window.TheOneSafetyStorage.requestPasswordReset(email);
          okEl.textContent = res.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.otpSent") : "ส่งรหัส OTP ไปยังอีเมลของท่านแล้ว");
          okEl.hidden = false;
        } catch (err) {
          errEl.textContent = err.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.otpSendFailed") : "ไม่สามารถส่งรหัส OTP ได้");
          errEl.hidden = false;
        }
      });
    }

    const forgotForm = document.getElementById("member-forgot-form");
    if (forgotForm) {
      forgotForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errEl = document.getElementById("mem-forgot-error");
        const okEl = document.getElementById("mem-forgot-success");
        errEl.hidden = true;
        okEl.hidden = true;
        const fd = new FormData(e.target);
        try {
          state.db = await window.TheOneSafetyStorage.confirmPasswordReset(state.db, {
            email: fd.get("email"),
            code: fd.get("code"),
            phone: fd.get("phone"),
            newPassword: fd.get("newPassword")
          });
          e.target.reset();
          setAuthModalMode("login");
          showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.resetPwSuccess") : "ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว สามารถเข้าสู่ระบบได้ทันที");
        } catch (err) {
          errEl.textContent = err.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.resetPwFailed") : "ตั้งรหัสผ่านใหม่ไม่สำเร็จ");
          errEl.hidden = false;
        }
      });
    }

    // Member Portal Tabs & Forms
    const memberTabs = document.getElementById("member-portal-tabs");
    if (memberTabs) {
      memberTabs.addEventListener("click", (e) => {
        const tabBtn = e.target.closest("[data-member-tab]");
        if (!tabBtn || !state.currentUser) return;
        openMemberPortalModal(state.db, state.currentUser, tabBtn.dataset.memberTab);
      });
    }

    const memberBody = document.getElementById("member-portal-body");
    if (memberBody) {
      memberBody.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!state.currentUser) return;
        const fd = new FormData(e.target);
        if (e.target.id === "member-add-roster-form") {
          const courseId = String(fd.get("courseId") || "");
          const course = state.db.courses.find((c) => c.id === courseId);
          const entry = {
            id: window.TheOneSafetyStorage.generateId("rst"),
            registrationId: "",
            userId: state.currentUser.id,
            company: state.currentUser.company || "",
            employeeCode: String(fd.get("employeeCode") || "").trim(),
            fullName: String(fd.get("fullName") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
            email: "",
            courseId,
            courseTitle: course ? course.title : "",
            scheduleId: "",
            trainingDate: String(fd.get("trainingDate") || ""),
            attendance: "registered",
            certificateNo: "",
            issuedDate: "",
            expiryDate: "",
            notes: String(fd.get("notes") || "").trim()
          };
          try {
            state.db = await window.TheOneSafetyStorage.addRosterEntry(state.db, entry);
            openMemberPortalModal(state.db, state.currentUser, "roster");
            showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.rosterAdded") : "เพิ่มรายชื่อผู้เข้าอบรมเรียบร้อยแล้ว");
          } catch (err) {
            showToast(err.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.rosterFailed") : "บันทึกรายชื่อไม่สำเร็จ"), "error");
          }
        } else if (e.target.id === "member-profile-form") {
          try {
            const res = await window.TheOneSafetyStorage.updateMemberProfile(state.db, state.currentUser.id, {
              fullName: fd.get("fullName"),
              company: fd.get("company"),
              phone: fd.get("phone")
            });
            state.currentUser = res.user;
            state.db = res.db;
            renderAll(state.db, state);
            openMemberPortalModal(state.db, state.currentUser, "profile");
            showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.profileUpdated") : "อัปเดตข้อมูลสมาชิกเรียบร้อยแล้ว");
          } catch (err) {
            showToast(err.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.profileFailed") : "อัปเดตข้อมูลไม่สำเร็จ"), "error");
          }
        } else if (e.target.id === "member-change-pw-form") {
          try {
            state.db = await window.TheOneSafetyStorage.changeMemberPassword(
              state.db,
              state.currentUser.id,
              String(fd.get("currentPassword") || ""),
              String(fd.get("newPassword") || "")
            );
            e.target.reset();
            showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.pwChanged") : "เปลี่ยนรหัสผ่านเรียบร้อยแล้ว");
          } catch (err) {
            showToast(err.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.pwChangeFailed") : "เปลี่ยนรหัสผ่านไม่สำเร็จ"), "error");
          }
        }
      });
    }

    // Booking Receipt Actions
    const copyRefBtn = document.getElementById("copy-booking-ref-btn");
    if (copyRefBtn) {
      copyRefBtn.addEventListener("click", async (e) => {
        const ref = e.currentTarget.dataset.bookingRef || "";
        if (!ref) return;
        try {
          await navigator.clipboard.writeText(ref);
          showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.refCopied", { ref }) : `คัดลอกรหัสอ้างอิง ${ref} แล้ว`);
        } catch (_err) {
          showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.refCopied", { ref }) : `รหัสอ้างอิง: ${ref}`);
        }
      });
    }

    const printReceiptBtn = document.getElementById("print-booking-receipt-btn");
    if (printReceiptBtn) {
      printReceiptBtn.addEventListener("click", () => {
        document.body.classList.add("print-receipt");
        window.print();
      });
    }
    window.addEventListener("afterprint", () => {
      document.body.classList.remove("print-receipt");
    });

    // Registration Form Submit
    onEl("registration-form", "submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const courseId = String(fd.get("courseId") || "");
      const scheduleId = String(fd.get("scheduleId") || "");
      const type = String(fd.get("type") || "Public");
      const course = state.db.courses.find((c) => c.id === courseId);
      const sch = state.db.schedules.find((s) => s.id === scheduleId);
      const now = new Date();
      const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
      const bookingRef = `ONE-${ym}-${Math.floor(1000 + Math.random() * 9000)}`;

      const entry = {
        id: window.TheOneSafetyStorage.generateId("reg"),
        bookingRef,
        userId: state.currentUser ? state.currentUser.id : "",
        createdAt: now.toISOString(),
        type,
        courseId,
        courseTitle: course ? course.title : "",
        scheduleId: type === "In-House" ? "" : scheduleId,
        scheduleLabel: type === "In-House"
          ? "ขอจัดอบรม In-House"
          : (sch ? `${formatThaiDateRange(sch.startDate, sch.endDate)} (${sch.province})` : "ยังไม่ระบุรอบ"),
        seats: Math.max(1, Number(fd.get("seats") || 1)),
        fullName: String(fd.get("fullName") || "").trim(),
        company: String(fd.get("company") || "").trim(),
        phone: String(fd.get("phone") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        notes: String(fd.get("notes") || "").trim(),
        status: "pending"
      };

      try {
        const result = await window.TheOneSafetyStorage.addRegistration(state.db, entry);
        state.db = result && result.db ? result.db : result;
        renderAll(state.db, state);
        e.target.reset();
        closeDialog("registration-dialog");
        openBookingReceiptModal(state.db, (result && result.entry) || entry, result && result.notifications);
        showToast(window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.regSubmitted") : "ส่งข้อมูลการลงทะเบียนเรียบร้อยแล้ว เจ้าหน้าที่จะติดต่อกลับโดยเร็ว");
      } catch (err) {
        showToast(err.message || (window.TheOneSafetyI18n ? window.TheOneSafetyI18n.t("toast.regFailed") : "ส่งข้อมูลการลงทะเบียนไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"), "error");
      }
    });

    // Admin Entry & Login
    onEl("admin-entry-btn", "click", openAdminEntry);
    onEl("footer-admin-link", "click", openAdminEntry);
    onEl("open-admin-console-btn", "click", () => {
      window.TheOneSafetyAdmin.openConsole(state.db);
    });
    onEl("quick-add-course-btn", "click", () => {
      window.TheOneSafetyAdmin.openCourseEditor(state.db, null);
    });
    onEl("quick-add-gallery-btn", "click", () => {
      window.TheOneSafetyAdmin.openConsole(state.db, "gallery");
    });
    onEl("admin-logout-btn", "click", async () => {
      await window.TheOneSafetyStorage.logoutUser();
      state.isAdmin = false;
      state.currentUser = null;
      renderAll(state.db, state);
      showToast("ออกจากโหมด Admin THE ONE SAFETY แล้ว");
    });

    onEl("admin-login-form", "submit", async (e) => {
      e.preventDefault();
      const username = document.getElementById("login-username").value.trim();
      const password = document.getElementById("login-password").value;
      const errEl = document.getElementById("login-error");

      try {
        const res = await window.TheOneSafetyStorage.loginUser(state.db, username, password);
        if (!res.user || res.user.role !== "admin") {
          throw new Error("บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ (Admin)");
        }
        errEl.hidden = true;
        state.currentUser = res.user;
        state.db = res.db;
        state.isAdmin = true;
        closeDialog("admin-login-dialog");
        renderAll(state.db, state);
        const targetTab = pendingAfterAdminLogin || undefined;
        pendingAfterAdminLogin = null;
        window.TheOneSafetyAdmin.openConsole(state.db, targetTab);
        showToast("เข้าสู่ระบบ Admin THE ONE SAFETY สำเร็จ");
      } catch (err) {
        errEl.textContent = err.message || "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
        errEl.hidden = false;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
