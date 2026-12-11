(function () {
  const LOCAL_STORAGE_KEY = "safesiri_safety_course_db_v1";
  const SESSION_KEY = "safesiri_admin_session_v1";
  const USER_SESSION_KEY = "safesiri_user_session_v1";
  const TOKEN_KEY = "safesiri_auth_token_v1";
  const GAS_URL_OVERRIDE_KEY = "safesiri_gas_url_v1";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeDb(raw) {
    const base = clone(window.SafesiriSeed);
    const merged = Object.assign({}, base, raw || {});
    merged.siteSettings = Object.assign({}, base.siteSettings, (raw && raw.siteSettings) || {});
    merged.adminAuth = Object.assign({}, base.adminAuth, (raw && raw.adminAuth) || {});
    merged.categories = Array.isArray(raw && raw.categories) && raw.categories.length ? raw.categories : base.categories;
    merged.courses = Array.isArray(raw && raw.courses) && raw.courses.length ? raw.courses : base.courses;
    merged.schedules = Array.isArray(raw && raw.schedules) ? raw.schedules : base.schedules;
    merged.registrations = Array.isArray(raw && raw.registrations) ? raw.registrations : [];
    merged.safetyLaws = Array.isArray(raw && raw.safetyLaws) && raw.safetyLaws.length ? raw.safetyLaws : base.safetyLaws;
    merged.complianceFactors = Array.isArray(raw && raw.complianceFactors) && raw.complianceFactors.length ? raw.complianceFactors : base.complianceFactors;
    merged.members = Array.isArray(raw && raw.members) ? raw.members : [];
    merged.assessments = Array.isArray(raw && raw.assessments) ? raw.assessments : [];
    return merged;
  }

  async function sha256Hex(text) {
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      const data = new TextEncoder().encode(text);
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    let h = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "fnv_" + (h >>> 0).toString(16);
  }

  function getGasUrl() {
    const override = (localStorage.getItem(GAS_URL_OVERRIDE_KEY) || "").trim();
    const fromCfg = (window.SafesiriConfig && window.SafesiriConfig.GAS_WEB_APP_URL) || "";
    return (override || fromCfg).trim();
  }

  async function gasGet(action) {
    const gasUrl = getGasUrl();
    const token = sessionStorage.getItem(TOKEN_KEY) || "";
    const sep = gasUrl.includes("?") ? "&" : "?";
    const url = `${gasUrl}${sep}action=${encodeURIComponent(action)}&token=${encodeURIComponent(token)}`;
    const res = await fetch(url, { method: "GET", redirect: "follow" });
    if (!res.ok) throw new Error("เชื่อมต่อ Google Sheets API ไม่สำเร็จ");
    return await res.json();
  }

  async function gasPost(action, payload) {
    const gasUrl = getGasUrl();
    const token = sessionStorage.getItem(TOKEN_KEY) || "";
    const res = await fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      redirect: "follow",
      body: JSON.stringify({ action, token, payload: payload || {} })
    });
    if (!res.ok) throw new Error("ส่งคำขอไปยัง Google Sheets API ไม่สำเร็จ");
    const json = await res.json();
    if (!json.ok) {
      throw new Error(json.error || "Google Sheets API error");
    }
    return json;
  }

  window.SafesiriStorage = {
    mode: "local",

    getGasUrl,
    setGasUrl(url) {
      const clean = (url || "").trim();
      if (clean) localStorage.setItem(GAS_URL_OVERRIDE_KEY, clean);
      else localStorage.removeItem(GAS_URL_OVERRIDE_KEY);
    },

    getCurrentUser() {
      try {
        const raw = sessionStorage.getItem(USER_SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (_e) {
        return null;
      }
    },

    setSession(user, token) {
      if (user) {
        sessionStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
        if (token) sessionStorage.setItem(TOKEN_KEY, token);
        if (user.role === "admin") sessionStorage.setItem(SESSION_KEY, "1");
        else sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.removeItem(USER_SESSION_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(SESSION_KEY);
      }
    },

    async load() {
      const gasUrl = getGasUrl();
      if (gasUrl) {
        try {
          const resp = await gasGet("public_data");
          if (resp && resp.ok && resp.data) {
            this.mode = "gas";
            if (resp.data.currentUser) {
              this.setSession(resp.data.currentUser, sessionStorage.getItem(TOKEN_KEY));
            } else if (sessionStorage.getItem(TOKEN_KEY)) {
              this.setSession(null, null);
            }
            return normalizeDb(resp.data);
          }
        } catch (err) {
          console.warn("GAS load failed, falling back:", err);
        }
      }

      const canTryHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
      if (canTryHttp) {
        try {
          const healthRes = await fetch("/api/health", { cache: "no-store" });
          if (healthRes.ok) {
            const dataRes = await fetch("/api/data", { cache: "no-store" });
            if (dataRes.ok) {
              this.mode = "server";
              const json = await dataRes.json();
              return normalizeDb(json);
            }
          }
        } catch (_err) {
          // Fall back to localStorage
        }
      }

      this.mode = "local";
      try {
        const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (cached) return normalizeDb(JSON.parse(cached));
      } catch (_err) {
        // Ignore corrupt cache
      }
      const seeded = normalizeDb(window.SafesiriSeed);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    },

    async save(db) {
      const normalized = normalizeDb(db);
      if (this.mode === "gas") {
        await gasPost("admin_save_all", {
          siteSettings: normalized.siteSettings,
          categories: normalized.categories,
          courses: normalized.courses,
          schedules: normalized.schedules,
          safetyLaws: normalized.safetyLaws,
          complianceFactors: normalized.complianceFactors,
          registrations: normalized.registrations
        });
        return normalized;
      }
      if (this.mode === "server") {
        const res = await fetch("/api/data", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(normalized, null, 2)
        });
        if (!res.ok) throw new Error("บันทึกข้อมูลลง Server ไม่สำเร็จ");
        return normalized;
      }
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
      return normalized;
    },

    async syncToGas(db) {
      const normalized = normalizeDb(db);
      await gasPost("admin_save_all", {
        siteSettings: normalized.siteSettings,
        categories: normalized.categories,
        courses: normalized.courses,
        schedules: normalized.schedules,
        safetyLaws: normalized.safetyLaws,
        complianceFactors: normalized.complianceFactors,
        registrations: normalized.registrations
      });
    },

    async registerMember(db, payload) {
      const email = String(payload.email || "").trim().toLowerCase();
      const phone = String(payload.phone || "").trim();
      const fullName = String(payload.fullName || "").trim();
      const company = String(payload.company || "").trim();
      const password = String(payload.password || "");

      if (this.mode === "gas") {
        const res = await gasPost("register_member", { email, phone, fullName, company, password });
        this.setSession(res.user, res.token);
        return { user: res.user, db: await this.load() };
      }

      const passwordHash = await sha256Hex(password);
      if (this.mode === "server") {
        const res = await fetch("/api/members/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, phone, fullName, company, passwordHash })
        });
        const json = await res.json();
        if (!res.ok || !json.ok) throw new Error(json.error || "สมัครสมาชิกไม่สำเร็จ");
        this.setSession(json.user, "local-session");
        return { user: json.user, db: await this.load() };
      }

      const next = normalizeDb(db);
      if (next.members.some((m) => String(m.email || "").toLowerCase() === email)) {
        throw new Error("อีเมลนี้ถูกสมัครสมาชิกไว้แล้ว");
      }
      const newUser = {
        id: this.generateId("usr"),
        email,
        phone,
        fullName,
        company,
        passwordHash,
        role: "member",
        createdAt: new Date().toISOString()
      };
      next.members.push(newUser);
      await this.save(next);
      const safeUser = { id: newUser.id, email, phone, fullName, company, role: "member", createdAt: newUser.createdAt };
      this.setSession(safeUser, "local-session");
      return { user: safeUser, db: next };
    },

    async loginUser(db, identifier, password) {
      const idNorm = String(identifier || "").trim().toLowerCase();
      if (this.mode === "gas") {
        const res = await gasPost("login", { identifier: idNorm, password });
        this.setSession(res.user, res.token);
        return { user: res.user, db: await this.load() };
      }

      // Check Admin first
      if (idNorm === String((db.adminAuth && db.adminAuth.username) || "admin").toLowerCase()) {
        const okAdmin = await this.verifyPassword(password, db.adminAuth);
        if (okAdmin) {
          const adminUser = {
            id: "usr-admin-1",
            username: db.adminAuth.username,
            email: db.siteSettings.email || "admin@safesiri.com",
            phone: db.siteSettings.primaryPhone || "",
            fullName: "ผู้ดูแลระบบ (Admin)",
            company: db.siteSettings.brandName || "SAFESIRI",
            role: "admin"
          };
          this.setSession(adminUser, "local-admin");
          return { user: adminUser, db };
        }
      }

      const pwHash = await sha256Hex(password);
      const member = (db.members || []).find(
        (m) =>
          (String(m.email || "").toLowerCase() === idNorm || String(m.phone || "") === idNorm) &&
          m.passwordHash === pwHash
      );
      if (!member) {
        throw new Error("อีเมล/เบอร์โทร หรือรหัสผ่านไม่ถูกต้อง");
      }
      const safeUser = {
        id: member.id,
        email: member.email,
        phone: member.phone,
        fullName: member.fullName,
        company: member.company,
        role: member.role || "member",
        createdAt: member.createdAt
      };
      this.setSession(safeUser, "local-session");
      return { user: safeUser, db };
    },

    async logoutUser() {
      if (this.mode === "gas") {
        try { await gasPost("logout", {}); } catch (_e) { /* ignore */ }
      }
      this.setSession(null, null);
    },

    async saveAssessment(db, assessmentPayload) {
      if (this.mode === "gas") {
        await gasPost("save_assessment", assessmentPayload);
        return await this.load();
      }
      if (this.mode === "server") {
        const res = await fetch("/api/assessments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(assessmentPayload)
        });
        if (!res.ok) throw new Error("บันทึกแบบประเมินไม่สำเร็จ");
        return await this.load();
      }
      const next = normalizeDb(db);
      next.assessments.unshift(assessmentPayload);
      await this.save(next);
      return next;
    },

    async addRegistration(db, entry) {
      if (this.mode === "gas") {
        await gasPost("submit_registration", entry);
        return await this.load();
      }
      if (this.mode === "server") {
        const res = await fetch("/api/registrations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry)
        });
        if (!res.ok) throw new Error("ส่งข้อมูลการลงทะเบียนไม่สำเร็จ");
        return await this.load();
      }

      const next = normalizeDb(db);
      next.registrations.unshift(entry);
      if (entry.type === "Public" && entry.scheduleId) {
        const sch = next.schedules.find((s) => s.id === entry.scheduleId);
        if (sch) {
          sch.seatsLeft = Math.max(0, Number(sch.seatsLeft || 0) - Math.max(1, Number(entry.seats || 1)));
          if (sch.seatsLeft === 0) sch.status = "full";
          else if (sch.seatsLeft <= 5) sch.status = "almost_full";
        }
      }
      await this.save(next);
      return next;
    },

    async resetToDefault() {
      if (this.mode === "server") {
        const res = await fetch("/api/reset", { method: "POST" });
        if (!res.ok) throw new Error("รีเซ็ตข้อมูลไม่สำเร็จ");
        return normalizeDb(await res.json());
      }
      const fresh = normalizeDb(window.SafesiriSeed);
      if (this.mode === "gas") {
        await this.syncToGas(fresh);
        return fresh;
      }
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    },

    isAdminLoggedIn() {
      const user = this.getCurrentUser();
      if (user && user.role === "admin") return true;
      return sessionStorage.getItem(SESSION_KEY) === "1";
    },

    setAdminLoggedIn(active) {
      if (active) sessionStorage.setItem(SESSION_KEY, "1");
      else {
        sessionStorage.removeItem(SESSION_KEY);
        const user = this.getCurrentUser();
        if (user && user.role === "admin") this.setSession(null, null);
      }
    },

    async verifyPassword(inputPassword, authObj) {
      if (!authObj) return false;
      if (authObj.plainFallback && inputPassword === authObj.plainFallback) return true;
      const hash = await sha256Hex(inputPassword);
      return hash === authObj.passwordHash;
    },

    async hashPassword(newPassword) {
      return await sha256Hex(newPassword);
    },

    generateId(prefix) {
      return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    }
  };
})();
