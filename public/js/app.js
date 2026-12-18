(function () {
  const {
    renderAll,
    openCourseDetailModal,
    populateRegistrationForm,
    openBookingReceiptModal,
    openMemberPortalModal,
    evaluateFactoryAssessment,
    renderAssessmentResults,
    renderLawsSection,
    renderInstructorsSection,
    openInstructorDetailModal,
    formatThaiDateRange,
    openDialog,
    closeDialog,
    showToast
  } = window.SafesiriUI;

  const state = {
    db: null,
    currentUser: window.SafesiriStorage.getCurrentUser(),
    isAdmin: window.SafesiriStorage.isAdminLoggedIn(),
    selectedCategory: "ALL",
    selectedFormat: "ALL",
    searchQuery: "",
    scheduleMonth: "ALL",
    scheduleProvince: "ALL",
    lawSearchQuery: "",
    lawCategory: "ALL",
    instructorSearchQuery: "",
    quizBusinessType: "2",
    quizHeadcount: 30,
    quizSelectedFactors: new Set()
  };

  let pendingAfterAuth = null;

  function getState() {
    return state;
  }

  async function commitDb(nextDb, skipSave) {
    if (skipSave) {
      state.db = nextDb;
    } else {
      state.db = await window.SafesiriStorage.save(nextDb);
    }
    renderAll(state.db, state);
  }

  function wireDialogCloseAndBackdrop() {
    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dlg = document.getElementById(btn.dataset.closeDialog);
        if (dlg && dlg.open) closeDialog(dlg);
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
      window.SafesiriAdmin.openConsole(state.db);
    } else {
      document.getElementById("login-error").hidden = true;
      document.getElementById("login-password").value = "";
      openDialog("admin-login-dialog");
      document.getElementById("login-password").focus();
    }
  }

  function setAuthModalMode(mode) {
    const targetMode = mode === "login" || mode === "forgot" ? mode : "register";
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
      const isGas = window.SafesiriStorage.mode === "gas";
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
        hintEl.textContent = isGas
          ? "กรอกอีเมลแล้วกด 'ขอรหัส OTP' ระบบจะส่งรหัส 6 หลักไปยังอีเมลของท่าน"
          : "กรอกอีเมลและเบอร์โทรศัพท์ที่ลงทะเบียนไว้เพื่อยืนยันตัวตนและตั้งรหัสผ่านใหม่";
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
      id: window.SafesiriStorage.generateId("asm"),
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
    state.db = await window.SafesiriStorage.saveAssessment(state.db, payload);
  }

  const VIEW_SECTIONS = {
    "top": ["top", "inhouse-section"],
    "courses-section": ["courses-section"],
    "schedule-section": ["schedule-section"],
    "assessment-section": ["assessment-section"],
    "laws-section": ["laws-section"],
    "instructors-section": ["instructors-section"],
    "contact-section": ["inhouse-section"]
  };
  const ALL_SECTION_IDS = ["top", "courses-section", "schedule-section", "assessment-section", "laws-section", "instructors-section", "inhouse-section"];

  function resolveViewFromHash(hashStr) {
    const raw = String(hashStr || "").replace(/^#/, "");
    if (!raw || raw === "main-content") return { viewId: "top", scrollTargetId: null };
    if (raw.startsWith("law-card-")) return { viewId: "laws-section", scrollTargetId: raw };
    if (VIEW_SECTIONS[raw]) return { viewId: raw, scrollTargetId: raw };
    return { viewId: "top", scrollTargetId: null };
  }

  function activateView(rawHashOrId, opts) {
    const options = opts || {};
    const resolved = resolveViewFromHash(rawHashOrId);
    const viewId = resolved.viewId;
    const visibleSet = new Set(VIEW_SECTIONS[viewId] || VIEW_SECTIONS["top"]);

    ALL_SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const shouldShow = visibleSet.has(id);
      const wasHidden = el.hidden;
      el.hidden = !shouldShow;
      el.classList.remove("section-view-enter");
      if (shouldShow && wasHidden) {
        void el.offsetWidth;
        el.classList.add("section-view-enter");
      }
    });

    document.querySelectorAll("#primary-nav .nav-link").forEach((link) => {
      const href = link.getAttribute("href") || "";
      link.classList.toggle("is-active", href === `#${viewId}`);
    });

    if (options.updateHash !== false && window.history && window.history.replaceState) {
      const nextHash = viewId === "top" ? window.location.pathname + window.location.search : `#${options.scrollTargetId || viewId}`;
      window.history.replaceState(null, "", nextHash);
    }

    if (options.scroll !== false) {
      const targetId = options.scrollTargetId || resolved.scrollTargetId;
      if (viewId === "top" && !targetId) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const targetEl = document.getElementById(targetId || viewId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    }
  }

  async function init() {
    state.db = await window.SafesiriStorage.load();
    state.currentUser = window.SafesiriStorage.getCurrentUser();
    state.isAdmin = window.SafesiriStorage.isAdminLoggedIn();
    (state.db.complianceFactors || []).forEach((f) => {
      if (f.defaultChecked) state.quizSelectedFactors.add(f.id);
    });
    renderAll(state.db, state);
    activateView(window.location.hash, { scroll: false, updateHash: false });
    wireDialogCloseAndBackdrop();
    window.SafesiriAdmin.initAdminHandlers(getState, commitDb);

    // Click-to-switch menu views (all internal #section links & law links)
    document.addEventListener("click", (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href === "#" || href === "#main-content") return;
      e.preventDefault();
      activateView(href, { scroll: true, updateHash: true });
    });

    window.addEventListener("hashchange", () => {
      activateView(window.location.hash, { scroll: true, updateHash: false });
    });

    // Language switcher (TH / EN / ZH)
    const langSwitcher = document.getElementById("lang-switcher");
    if (langSwitcher && window.SafesiriI18n) {
      langSwitcher.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-set-lang]");
        if (!btn) return;
        const nextLang = btn.dataset.setLang;
        if (nextLang === window.SafesiriI18n.getLang()) return;
        window.SafesiriI18n.setLang(nextLang);
        renderAll(state.db, state);
        showToast(window.SafesiriI18n.t("toast.langChanged"));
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

    // Hero search -> sync with catalog search & switch to Courses view
    document.getElementById("hero-search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("hero-search-input").value;
      state.searchQuery = val;
      document.getElementById("catalog-search-input").value = val;
      renderAll(state.db, state);
      activateView("#courses-section", { scrollTargetId: "courses-section" });
    });

    document.getElementById("catalog-search-input").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderAll(state.db, state);
    });

    const instructorSearchInput = document.getElementById("instructor-search-input");
    if (instructorSearchInput) {
      instructorSearchInput.addEventListener("input", (e) => {
        state.instructorSearchQuery = e.target.value;
        renderInstructorsSection(state.db, state);
      });
    }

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

      if (action === "open-member-auth") {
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
          document.getElementById("quiz-business-type").value = state.quizBusinessType;
          document.getElementById("quiz-headcount").value = String(state.quizHeadcount);
          closeDialog("member-portal-dialog");
          renderAll(state.db, state);
          activateView("#assessment-section", { scrollTargetId: "assessment-results-panel" });
          showToast("โหลดผลประเมินย้อนหลังเรียบร้อยแล้ว");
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
        await window.SafesiriStorage.logoutUser();
        state.currentUser = null;
        state.isAdmin = false;
        renderAll(state.db, state);
        showToast("ออกจากระบบเรียบร้อยแล้ว");
      } else if (action === "view-course") {
        openCourseDetailModal(state.db, trigger.dataset.courseId);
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
        window.SafesiriAdmin.openInstructorEditor(state.db, trigger.dataset.instructorId);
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
        window.SafesiriAdmin.openCourseEditor(state.db, trigger.dataset.courseId);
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
      closeDialog("course-detail-dialog");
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
      closeDialog("member-auth-dialog");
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
        const result = await window.SafesiriStorage.registerMember(state.db, {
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
        const result = await window.SafesiriStorage.loginUser(state.db, fd.get("identifier"), fd.get("password"));
        e.target.reset();
        await handleAuthSuccess(result);
        showToast("เข้าสู่ระบบเรียบร้อยแล้ว");
      } catch (err) {
        errEl.textContent = err.message || "เข้าสู่ระบบไม่สำเร็จ";
        errEl.hidden = false;
      }
    });

    // Member Forgot Password (OTP & Reset)
    document.getElementById("send-forgot-otp-btn").addEventListener("click", async () => {
      const email = document.getElementById("forgot-email").value.trim();
      const errEl = document.getElementById("mem-forgot-error");
      const okEl = document.getElementById("mem-forgot-success");
      errEl.hidden = true;
      okEl.hidden = true;
      if (!email) {
        errEl.textContent = "กรุณากรอกอีเมลก่อนขอรหัส OTP";
        errEl.hidden = false;
        return;
      }
      try {
        const res = await window.SafesiriStorage.requestPasswordReset(email);
        okEl.textContent = res.message || "ส่งรหัส OTP ไปยังอีเมลของท่านแล้ว";
        okEl.hidden = false;
      } catch (err) {
        errEl.textContent = err.message || "ไม่สามารถส่งรหัส OTP ได้";
        errEl.hidden = false;
      }
    });

    document.getElementById("member-forgot-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("mem-forgot-error");
      const okEl = document.getElementById("mem-forgot-success");
      errEl.hidden = true;
      okEl.hidden = true;
      const fd = new FormData(e.target);
      try {
        state.db = await window.SafesiriStorage.confirmPasswordReset(state.db, {
          email: fd.get("email"),
          code: fd.get("code"),
          phone: fd.get("phone"),
          newPassword: fd.get("newPassword")
        });
        e.target.reset();
        setAuthModalMode("login");
        showToast("ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว สามารถเข้าสู่ระบบได้ทันที");
      } catch (err) {
        errEl.textContent = err.message || "ตั้งรหัสผ่านใหม่ไม่สำเร็จ";
        errEl.hidden = false;
      }
    });

    // Member Portal Tabs & Forms
    document.getElementById("member-portal-tabs").addEventListener("click", (e) => {
      const tabBtn = e.target.closest("[data-member-tab]");
      if (!tabBtn || !state.currentUser) return;
      openMemberPortalModal(state.db, state.currentUser, tabBtn.dataset.memberTab);
    });

    document.getElementById("member-portal-body").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!state.currentUser) return;
      const fd = new FormData(e.target);
      if (e.target.id === "member-add-roster-form") {
        const courseId = String(fd.get("courseId") || "");
        const course = state.db.courses.find((c) => c.id === courseId);
        const entry = {
          id: window.SafesiriStorage.generateId("rst"),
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
          state.db = await window.SafesiriStorage.addRosterEntry(state.db, entry);
          openMemberPortalModal(state.db, state.currentUser, "roster");
          showToast("เพิ่มรายชื่อผู้เข้าอบรมเรียบร้อยแล้ว");
        } catch (err) {
          showToast(err.message || "บันทึกรายชื่อไม่สำเร็จ", "error");
        }
      } else if (e.target.id === "member-profile-form") {
        try {
          const res = await window.SafesiriStorage.updateMemberProfile(state.db, state.currentUser.id, {
            fullName: fd.get("fullName"),
            company: fd.get("company"),
            phone: fd.get("phone")
          });
          state.currentUser = res.user;
          state.db = res.db;
          renderAll(state.db, state);
          openMemberPortalModal(state.db, state.currentUser, "profile");
          showToast("อัปเดตข้อมูลสมาชิกเรียบร้อยแล้ว");
        } catch (err) {
          showToast(err.message || "อัปเดตข้อมูลไม่สำเร็จ", "error");
        }
      } else if (e.target.id === "member-change-pw-form") {
        try {
          state.db = await window.SafesiriStorage.changeMemberPassword(
            state.db,
            state.currentUser.id,
            String(fd.get("currentPassword") || ""),
            String(fd.get("newPassword") || "")
          );
          e.target.reset();
          showToast("เปลี่ยนรหัสผ่านเรียบร้อยแล้ว");
        } catch (err) {
          showToast(err.message || "เปลี่ยนรหัสผ่านไม่สำเร็จ", "error");
        }
      }
    });

    // Booking Receipt Actions
    document.getElementById("copy-booking-ref-btn").addEventListener("click", async (e) => {
      const ref = e.currentTarget.dataset.bookingRef || "";
      if (!ref) return;
      try {
        await navigator.clipboard.writeText(ref);
        showToast(`คัดลอกรหัสอ้างอิง ${ref} แล้ว`);
      } catch (_err) {
        showToast(`รหัสอ้างอิง: ${ref}`);
      }
    });

    document.getElementById("print-booking-receipt-btn").addEventListener("click", () => {
      document.body.classList.add("print-receipt");
      window.print();
    });
    window.addEventListener("afterprint", () => {
      document.body.classList.remove("print-receipt");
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
      const now = new Date();
      const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
      const bookingRef = `SS-${ym}-${Math.floor(1000 + Math.random() * 9000)}`;

      const entry = {
        id: window.SafesiriStorage.generateId("reg"),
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
        const result = await window.SafesiriStorage.addRegistration(state.db, entry);
        state.db = result.db;
        renderAll(state.db, state);
        e.target.reset();
        closeDialog("registration-dialog");
        openBookingReceiptModal(state.db, result.entry || entry, result.notifications);
        showToast("ส่งข้อมูลการลงทะเบียนเรียบร้อยแล้ว");
      } catch (err) {
        showToast(err.message || "ส่งข้อมูลการลงทะเบียนไม่สำเร็จ กรุณาลองใหม่อีกครั้ง", "error");
      }
    });

    // Admin Entry & Login
    document.getElementById("admin-entry-btn").addEventListener("click", openAdminEntry);
    document.getElementById("footer-admin-link").addEventListener("click", openAdminEntry);
    document.getElementById("open-admin-console-btn").addEventListener("click", () => {
      window.SafesiriAdmin.openConsole(state.db);
    });
    document.getElementById("quick-add-course-btn").addEventListener("click", () => {
      window.SafesiriAdmin.openCourseEditor(state.db, null);
    });
    document.getElementById("admin-logout-btn").addEventListener("click", async () => {
      await window.SafesiriStorage.logoutUser();
      state.isAdmin = false;
      state.currentUser = null;
      renderAll(state.db, state);
      showToast("ออกจากโหมด Admin The One safety แล้ว");
    });

    document.getElementById("admin-login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = document.getElementById("login-username").value.trim();
      const password = document.getElementById("login-password").value;
      const errEl = document.getElementById("login-error");

      try {
        const res = await window.SafesiriStorage.loginUser(state.db, username, password);
        if (!res.user || res.user.role !== "admin") {
          throw new Error("บัญชีนี้ไม่มีสิทธิ์ Admin The One safety");
        }
        errEl.hidden = true;
        state.currentUser = res.user;
        state.db = res.db;
        state.isAdmin = true;
        closeDialog("admin-login-dialog");
        renderAll(state.db, state);
        window.SafesiriAdmin.openConsole(state.db);
        showToast("เข้าสู่ระบบ Admin The One safety สำเร็จ");
      } catch (err) {
        errEl.textContent = err.message || "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
        errEl.hidden = false;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
