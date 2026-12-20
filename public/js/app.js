(function () {
  const { renderAll, getActiveGallerySlides, renderTrainingGallery, updateTrainingSliderPosition, openGalleryLightbox, openCourseDetailModal, populateRegistrationForm, openMemberPortalModal, evaluateFactoryAssessment, renderAssessmentResults, renderLawsSection, formatThaiDateRange, showToast } = window.TheOneSafetyUI;

  const state = {
    db: null,
    currentUser: window.TheOneSafetyStorage.getCurrentUser(),
    isAdmin: window.TheOneSafetyStorage.isAdminLoggedIn(),
    galleryIndex: 0,
    galleryPaused: false,
    selectedCategory: "ALL",
    selectedFormat: "ALL",
    searchQuery: "",
    scheduleMonth: "ALL",
    scheduleProvince: "ALL",
    lawSearchQuery: "",
    lawCategory: "ALL",
    quizBusinessType: "2",
    quizHeadcount: 30,
    quizSelectedFactors: new Set()
  };

  let pendingAfterAuth = null;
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
        const dlg = document.getElementById(btn.dataset.closeDialog);
        if (dlg && dlg.open) dlg.close();
      });
    });

    document.querySelectorAll("dialog.modal").forEach((dlg) => {
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
    });
  }

  function openAdminEntry() {
    if (state.isAdmin) {
      window.TheOneSafetyAdmin.openConsole(state.db);
    } else {
      document.getElementById("login-error").hidden = true;
      document.getElementById("login-password").value = "";
      document.getElementById("admin-login-dialog").showModal();
      document.getElementById("login-password").focus();
    }
  }

  function setAuthModalMode(mode) {
    const isReg = mode !== "login";
    document.querySelectorAll(".auth-mode-tab").forEach((b) => b.classList.toggle("is-active", b.dataset.authMode === (isReg ? "register" : "login")));
    document.getElementById("member-register-form").hidden = !isReg;
    document.getElementById("member-login-form").hidden = isReg;
    document.getElementById("mem-reg-error").hidden = true;
    document.getElementById("mem-login-error").hidden = true;
  }

  function openMemberAuthModal(mode, afterAction) {
    pendingAfterAuth = afterAction || null;
    setAuthModalMode(mode || "register");
    document.getElementById("member-auth-dialog").showModal();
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

  async function init() {
    state.db = await window.TheOneSafetyStorage.load();
    state.currentUser = window.TheOneSafetyStorage.getCurrentUser();
    state.isAdmin = window.TheOneSafetyStorage.isAdminLoggedIn();
    (state.db.complianceFactors || []).forEach((f) => {
      if (f.defaultChecked) state.quizSelectedFactors.add(f.id);
    });
    renderAll(state.db, state);
    startGalleryAutoplay();
    wireDialogCloseAndBackdrop();
    window.TheOneSafetyAdmin.initAdminHandlers(getState, commitDb);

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
      lightboxPrev.addEventListener("click", () => openGalleryLightbox(state.db, state, state.galleryIndex - 1));
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", () => openGalleryLightbox(state.db, state, state.galleryIndex + 1));
    }
    if (lightboxDlg) {
      lightboxDlg.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          openGalleryLightbox(state.db, state, state.galleryIndex + 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          openGalleryLightbox(state.db, state, state.galleryIndex - 1);
        }
      });
    }

    // Mobile nav toggle
    const navToggle = document.getElementById("mobile-nav-toggle");
    const primaryNav = document.getElementById("primary-nav");
    navToggle.addEventListener("click", () => {
      const open = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    // Hero search -> sync with catalog search & scroll
    document.getElementById("hero-search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("hero-search-input").value;
      state.searchQuery = val;
      document.getElementById("catalog-search-input").value = val;
      renderAll(state.db, state);
      document.getElementById("courses-section").scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("catalog-search-input").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderAll(state.db, state);
    });

    // Category filter click
    document.getElementById("category-filter-bar").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-category]");
      if (!tab) return;
      state.selectedCategory = tab.dataset.category;
      renderAll(state.db, state);
    });

    // Format chip click
    document.querySelector(".format-filters").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-format]");
      if (!chip) return;
      state.selectedFormat = chip.dataset.format;
      document.querySelectorAll(".format-chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      renderAll(state.db, state);
    });

    // Schedule filters
    document.getElementById("schedule-month-filter").addEventListener("change", (e) => {
      state.scheduleMonth = e.target.value;
      renderAll(state.db, state);
    });
    document.getElementById("schedule-province-filter").addEventListener("change", (e) => {
      state.scheduleProvince = e.target.value;
      renderAll(state.db, state);
    });
    document.getElementById("reset-schedule-filter-btn").addEventListener("click", () => {
      state.scheduleMonth = "ALL";
      state.scheduleProvince = "ALL";
      renderAll(state.db, state);
    });

    // Factory Compliance Quiz events
    document.getElementById("quiz-business-type").addEventListener("change", (e) => {
      state.quizBusinessType = e.target.value;
      renderAssessmentResults(state.db, state);
    });
    document.getElementById("quiz-headcount").addEventListener("change", (e) => {
      state.quizHeadcount = Number(e.target.value || 30);
      renderAssessmentResults(state.db, state);
    });
    document.getElementById("quiz-factors-grid").addEventListener("change", (e) => {
      const cb = e.target.closest('input[name="quizFactor"]');
      if (!cb) return;
      if (cb.checked) state.quizSelectedFactors.add(cb.value);
      else state.quizSelectedFactors.delete(cb.value);
      cb.closest(".factor-option").classList.toggle("is-checked", cb.checked);
      renderAssessmentResults(state.db, state);
    });
    document.getElementById("factory-assessment-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!state.currentUser) {
        renderAssessmentResults(state.db, state);
        openMemberAuthModal("register", "unlock-assessment");
        showToast("กรุณาสมัครสมาชิกหรือเข้าสู่ระบบเพื่อดูผลประเมินฉบับเต็ม");
        return;
      }
      try {
        await saveCurrentAssessmentForUser();
        renderAssessmentResults(state.db, state);
        document.getElementById("assessment-results-panel").scrollIntoView({ behavior: "smooth", block: "nearest" });
        showToast("วิเคราะห์ผลและบันทึกประวัติให้บริษัทของท่านเรียบร้อยแล้ว");
      } catch (err) {
        showToast(err.message || "บันทึกผลประเมินไม่สำเร็จ", "error");
      }
    });
    document.getElementById("quiz-reset-btn").addEventListener("click", () => {
      state.quizBusinessType = "2";
      state.quizHeadcount = 30;
      document.getElementById("quiz-business-type").value = "2";
      document.getElementById("quiz-headcount").value = "30";
      state.quizSelectedFactors = new Set(
        (state.db.complianceFactors || []).filter((f) => f.defaultChecked).map((f) => f.id)
      );
      renderAll(state.db, state);
    });

    // Safety Law search & filter events
    document.getElementById("law-search-input").addEventListener("input", (e) => {
      state.lawSearchQuery = e.target.value;
      renderLawsSection(state.db, state);
    });
    document.getElementById("law-category-filters").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-law-cat]");
      if (!chip) return;
      state.lawCategory = chip.dataset.lawCat;
      document.querySelectorAll("#law-category-filters .format-chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      renderLawsSection(state.db, state);
    });

    // Global action delegation (cards, schedule rows, detail modal)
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
      } else if (action === "gallery-goto") {
        state.galleryIndex = Number(trigger.dataset.slideIndex || 0);
        updateTrainingSliderPosition(state.db, state);
        startGalleryAutoplay();
      } else if (action === "gallery-toggle-autoplay") {
        state.galleryPaused = !state.galleryPaused;
        renderTrainingGallery(state.db, state);
        if (state.galleryPaused) stopGalleryAutoplay();
        else startGalleryAutoplay();
      } else if (action === "open-gallery-lightbox") {
        openGalleryLightbox(state.db, state, Number(trigger.dataset.slideIndex || state.galleryIndex));
      } else if (action === "open-gallery-admin" && state.isAdmin) {
        window.TheOneSafetyAdmin.openConsole(state.db, "gallery");
      } else if (action === "floating-facebook-unlinked") {
        if (state.isAdmin) {
          window.TheOneSafetyAdmin.openConsole(state.db, "settings");
          setTimeout(() => {
            const fbInput = document.getElementById("set-facebook-url");
            if (fbInput) fbInput.focus();
          }, 80);
        } else {
          showToast("กำลังอัปเดตลิงก์เพจ Facebook เร็วๆ นี้");
        }
      } else if (action === "open-member-auth") {
        openMemberAuthModal(trigger.dataset.mode || "register", trigger.dataset.after || null);
      } else if (action === "open-member-portal") {
        openMemberPortalModal(state.db, state.currentUser);
      } else if (action === "member-logout") {
        await window.TheOneSafetyStorage.logoutUser();
        state.currentUser = null;
        state.isAdmin = false;
        renderAll(state.db, state);
        showToast("ออกจากระบบเรียบร้อยแล้ว");
      } else if (action === "view-course") {
        openCourseDetailModal(state.db, trigger.dataset.courseId);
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
        document.getElementById("course-detail-dialog").close();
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
        document.getElementById("catalog-search-input").value = "";
        document.getElementById("hero-search-input").value = "";
        document.querySelectorAll(".format-chip").forEach((c) => c.classList.toggle("is-active", c.dataset.format === "ALL"));
        renderAll(state.db, state);
      } else if (action === "reset-law-filters") {
        state.lawSearchQuery = "";
        state.lawCategory = "ALL";
        document.getElementById("law-search-input").value = "";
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

    document.getElementById("detail-register-btn").addEventListener("click", (e) => {
      const courseId = e.currentTarget.dataset.courseId;
      document.getElementById("course-detail-dialog").close();
      populateRegistrationForm(state.db, { courseId, currentUser: state.currentUser });
    });

    document.getElementById("header-register-btn").addEventListener("click", () => {
      populateRegistrationForm(state.db, { currentUser: state.currentUser });
    });

    document.getElementById("open-inhouse-quote-btn").addEventListener("click", () => {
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
      document.getElementById("member-auth-dialog").close();
      if (pendingAfterAuth === "unlock-assessment") {
        pendingAfterAuth = null;
        await saveCurrentAssessmentForUser();
        renderAll(state.db, state);
        document.getElementById("assessment-results-panel").scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        renderAll(state.db, state);
      }
    }

    document.getElementById("member-register-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("mem-reg-error");
      errEl.hidden = true;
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
        showToast("สมัครสมาชิกสำเร็จ! ปลดล็อกผลการประเมินเรียบร้อยแล้ว");
      } catch (err) {
        errEl.textContent = err.message || "สมัครสมาชิกไม่สำเร็จ";
        errEl.hidden = false;
      }
    });

    document.getElementById("member-login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("mem-login-error");
      errEl.hidden = true;
      const fd = new FormData(e.target);
      try {
        const result = await window.TheOneSafetyStorage.loginUser(state.db, fd.get("identifier"), fd.get("password"));
        e.target.reset();
        await handleAuthSuccess(result);
        showToast("เข้าสู่ระบบเรียบร้อยแล้ว");
      } catch (err) {
        errEl.textContent = err.message || "เข้าสู่ระบบไม่สำเร็จ";
        errEl.hidden = false;
      }
    });

    // Registration Form Submit
    document.getElementById("registration-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const courseId = String(fd.get("courseId") || "");
      const scheduleId = String(fd.get("scheduleId") || "");
      const type = String(fd.get("type") || "Public");
      const course = state.db.courses.find((c) => c.id === courseId);
      const sch = state.db.schedules.find((s) => s.id === scheduleId);

      const entry = {
        id: window.TheOneSafetyStorage.generateId("reg"),
        userId: state.currentUser ? state.currentUser.id : "",
        createdAt: new Date().toISOString(),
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
        state.db = await window.TheOneSafetyStorage.addRegistration(state.db, entry);
        renderAll(state.db, state);
        e.target.reset();
        document.getElementById("registration-dialog").close();
        showToast("ส่งข้อมูลการลงทะเบียนเรียบร้อยแล้ว เจ้าหน้าที่จะติดต่อกลับโดยเร็ว");
      } catch (err) {
        showToast(err.message || "ส่งข้อมูลการลงทะเบียนไม่สำเร็จ กรุณาลองใหม่อีกครั้ง", "error");
      }
    });

    // Admin Entry & Login
    document.getElementById("admin-entry-btn").addEventListener("click", openAdminEntry);
    document.getElementById("footer-admin-link").addEventListener("click", openAdminEntry);
    document.getElementById("open-admin-console-btn").addEventListener("click", () => {
      window.TheOneSafetyAdmin.openConsole(state.db);
    });
    document.getElementById("quick-add-course-btn").addEventListener("click", () => {
      window.TheOneSafetyAdmin.openCourseEditor(state.db, null);
    });
    const quickGalleryBtn = document.getElementById("quick-add-gallery-btn");
    if (quickGalleryBtn) {
      quickGalleryBtn.addEventListener("click", () => {
        window.TheOneSafetyAdmin.openConsole(state.db, "gallery");
      });
    }
    const manageGalleryBtn = document.getElementById("gallery-admin-manage-btn");
    if (manageGalleryBtn) {
      manageGalleryBtn.addEventListener("click", () => {
        window.TheOneSafetyAdmin.openConsole(state.db, "gallery");
      });
    }
    document.getElementById("admin-logout-btn").addEventListener("click", async () => {
      await window.TheOneSafetyStorage.logoutUser();
      state.isAdmin = false;
      state.currentUser = null;
      renderAll(state.db, state);
      showToast("ออกจากโหมด Admin แล้ว");
    });

    document.getElementById("admin-login-form").addEventListener("submit", async (e) => {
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
        document.getElementById("admin-login-dialog").close();
        renderAll(state.db, state);
        window.TheOneSafetyAdmin.openConsole(state.db);
        showToast("เข้าสู่ระบบ Admin สำเร็จ");
      } catch (err) {
        errEl.textContent = err.message || "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
        errEl.hidden = false;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
