(function () {
  const LOCAL_STORAGE_KEY = "the_one_safety_course_db_v1";
  const SESSION_KEY = "the_one_safety_admin_session_v1";
  const USER_SESSION_KEY = "the_one_safety_user_session_v1";
  const TOKEN_KEY = "the_one_safety_auth_token_v1";
  const GAS_URL_OVERRIDE_KEY = "the_one_safety_gas_url_v1";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeDb(raw) {
    const base = clone(window.TheOneSafetySeed);
    const merged = Object.assign({}, base, raw || {});
    merged.siteSettings = Object.assign({}, base.siteSettings, (raw && raw.siteSettings) || {});
    merged.siteSettings.visibleMenus = Object.assign(
      {},
      base.siteSettings.visibleMenus,
      (raw && raw.siteSettings && raw.siteSettings.visibleMenus) || {}
    );
    merged.siteSettings.pageBanners = Object.assign(
      {},
      base.siteSettings.pageBanners || {},
      (raw && raw.siteSettings && raw.siteSettings.pageBanners) || {}
    );
    [
      "aboutMission",
      "aboutExpertise",
      "aboutCertifications",
      "aboutWhyChooseUs",
      "serviceFormats",
      "additionalServices",
      "serviceAdvantages",
      "serviceProcess",
      "projectStats",
      "homeProjectsHighlights"
    ].forEach((k) => {
      if (!Array.isArray(merged.siteSettings[k])) {
        merged.siteSettings[k] = clone(base.siteSettings[k] || []);
      }
    });
    merged.siteSettings.licenses = Array.isArray(raw && raw.siteSettings && raw.siteSettings.licenses)
      ? raw.siteSettings.licenses
      : (Array.isArray(base.siteSettings.licenses) ? base.siteSettings.licenses : []);
    if (Array.isArray(merged.siteSettings.stats)) {
      merged.siteSettings.stats = merged.siteSettings.stats.filter(
        (st) => st && st.label !== "ศูนย์ฝึกอบรมทั่วประเทศ" && st.value !== "7+ จังหวัด"
      );
    }
    merged.adminAuth = Object.assign({}, base.adminAuth, (raw && raw.adminAuth) || {});
    merged.categories = Array.isArray(raw && raw.categories) ? raw.categories : base.categories;
    merged.courses = Array.isArray(raw && raw.courses) ? raw.courses : base.courses;
    merged.schedules = Array.isArray(raw && raw.schedules) ? raw.schedules : base.schedules;
    merged.registrations = Array.isArray(raw && raw.registrations) ? raw.registrations : [];
    merged.safetyLaws = Array.isArray(raw && raw.safetyLaws) ? raw.safetyLaws : base.safetyLaws;
    merged.complianceFactors = Array.isArray(raw && raw.complianceFactors) ? raw.complianceFactors : base.complianceFactors;
    merged.members = Array.isArray(raw && raw.members) ? raw.members : [];
    merged.assessments = Array.isArray(raw && raw.assessments) ? raw.assessments : [];
    merged.roster = Array.isArray(raw && raw.roster)
      ? raw.roster
      : (Array.isArray(base.roster) ? base.roster : []);
    merged.projects = Array.isArray(raw && raw.projects)
      ? raw.projects
      : (Array.isArray(base.projects) ? base.projects : []);
    merged.clients = Array.isArray(raw && raw.clients)
      ? raw.clients
      : (Array.isArray(base.clients) ? base.clients : []);
    merged.testimonials = Array.isArray(raw && raw.testimonials)
      ? raw.testimonials
      : (Array.isArray(base.testimonials) ? base.testimonials : []);
    merged.contactMessages = Array.isArray(raw && raw.contactMessages) ? raw.contactMessages : [];
    const MOCK_INSTRUCTOR_RECORDS = {
      "ins-01": "อาจารย์อรรถพล สุขสวัสดิ์",
      "ins-02": "อาจารย์ธนากร วัฒนไพศาล",
      "ins-03": "อาจารย์ปิยะพงษ์ เจริญกิจ"
    };
    const useSeedInstructors =
      !raw ||
      !Array.isArray(raw.instructors) ||
      (raw.instructors.length === 0 && !(raw.siteSettings && raw.siteSettings.visibleMenus));
    merged.instructors = (useSeedInstructors
      ? (Array.isArray(base.instructors) ? base.instructors : [])
      : raw.instructors
    )
      .filter((ins) => {
        if (!ins || typeof ins !== "object") return false;
        const mockName = MOCK_INSTRUCTOR_RECORDS[ins.id];
        return !(mockName && String(ins.name || "").trim() === mockName);
      })
      .map((ins) => {
        return Object.assign({}, ins, {
          certifications: Array.isArray(ins.certifications) ? ins.certifications : [],
          courseIds: Array.isArray(ins.courseIds) ? ins.courseIds : [],
          customSections: Array.isArray(ins.customSections)
            ? ins.customSections.filter((s) => s && (String(s.title || "").trim() || String(s.content || "").trim()))
            : []
        });
      });
    merged.trainingGallery = Array.isArray(raw && raw.trainingGallery)
      ? raw.trainingGallery
      : (Array.isArray(base.trainingGallery) ? base.trainingGallery : []);
    return merged;
  }

  function sha256FallbackHex(text) {
    const utf8 = unescape(encodeURIComponent(String(text)));
    const words = [];
    for (let i = 0; i < utf8.length; i += 1) {
      words[i >> 2] = (words[i >> 2] || 0) | ((utf8.charCodeAt(i) & 0xff) << (24 - (i % 4) * 8));
    }
    const bitLen = utf8.length * 8;
    words[bitLen >> 5] = (words[bitLen >> 5] || 0) | (0x80 << (24 - (bitLen % 32)));
    words[((bitLen + 64 >> 9) << 4) + 15] = bitLen;

    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Array(64);
    const rotr = (n, x) => (x >>> n) | (x << (32 - n));

    for (let i = 0; i < words.length; i += 16) {
      for (let j = 0; j < 16; j += 1) w[j] = words[i + j] || 0;
      for (let j = 16; j < 64; j += 1) {
        const s0 = rotr(7, w[j - 15]) ^ rotr(18, w[j - 15]) ^ (w[j - 15] >>> 3);
        const s1 = rotr(17, w[j - 2]) ^ rotr(19, w[j - 2]) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let j = 0; j < 64; j += 1) {
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + k[j] + w[j]) | 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
      h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7]
      .map((x) => (x >>> 0).toString(16).padStart(8, "0"))
      .join("");
  }

  async function sha256Hex(text) {
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      const data = new TextEncoder().encode(text);
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return sha256FallbackHex(text);
  }

  function getGasUrl() {
    const override = (localStorage.getItem(GAS_URL_OVERRIDE_KEY) || "").trim();
    const fromCfg = (window.TheOneSafetyConfig && window.TheOneSafetyConfig.GAS_WEB_APP_URL) || "";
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

  window.TheOneSafetyStorage = {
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
      const seeded = normalizeDb(window.TheOneSafetySeed);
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
          registrations: normalized.registrations,
          roster: normalized.roster,
          instructors: normalized.instructors,
          members: normalized.members,
          assessments: normalized.assessments,
          trainingGallery: normalized.trainingGallery,
          projects: normalized.projects,
          clients: normalized.clients,
          testimonials: normalized.testimonials,
          contactMessages: normalized.contactMessages
        });
        normalized.members = (normalized.members || []).map((m) => {
          const clean = Object.assign({}, m);
          delete clean.newPassword;
          return clean;
        });
        return normalized;
      }
      normalized.members = (normalized.members || []).map((m) => {
        const clean = Object.assign({}, m);
        delete clean.newPassword;
        return clean;
      });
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
        registrations: normalized.registrations,
        roster: normalized.roster,
        instructors: normalized.instructors,
        members: normalized.members,
        assessments: normalized.assessments,
        trainingGallery: normalized.trainingGallery,
        projects: normalized.projects,
        clients: normalized.clients,
        testimonials: normalized.testimonials,
        contactMessages: normalized.contactMessages
      });
    },

    async deleteMember(db, memberId) {
      if (this.mode === "gas") {
        await gasPost("admin_delete_member", { memberId });
        return await this.load();
      }
      const next = normalizeDb(db);
      next.members = (next.members || []).filter((m) => m.id !== memberId || m.role === "admin");
      return await this.save(next);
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
            email: db.siteSettings.email || "admin@theonesafety.com",
            phone: db.siteSettings.primaryPhone || "",
            fullName: "ผู้ดูแลระบบ (Admin)",
            company: db.siteSettings.brandName || "THE ONE SAFETY",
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
        const res = await gasPost("submit_registration", entry);
        return {
          db: await this.load(),
          entry: res.entry || entry,
          notifications: res.notifications || null
        };
      }
      if (this.mode === "server") {
        const res = await fetch("/api/registrations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "ส่งข้อมูลการลงทะเบียนไม่สำเร็จ");
        return { db: await this.load(), entry, notifications: null };
      }

      const next = normalizeDb(db);
      if (entry.type === "Public" && entry.scheduleId) {
        const sch = next.schedules.find((s) => s.id === entry.scheduleId);
        if (sch) {
          const reqSeats = Math.max(1, Number(entry.seats || 1));
          const curLeft = Number(sch.seatsLeft || 0);
          if (reqSeats > curLeft) {
            throw new Error(`ที่นั่งคงเหลือไม่เพียงพอ (เหลือ ${curLeft} ที่นั่ง)`);
          }
          sch.seatsLeft = Math.max(0, curLeft - reqSeats);
          if (sch.seatsLeft === 0) sch.status = "full";
          else if (sch.seatsLeft <= 5) sch.status = "almost_full";
        }
      }
      next.registrations.unshift(entry);
      await this.save(next);
      return { db: next, entry, notifications: null };
    },

    async addRosterEntry(db, entry) {
      if (this.mode === "gas") {
        await gasPost("add_roster_entry", entry);
        return await this.load();
      }
      if (this.mode === "server") {
        const res = await fetch("/api/roster", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "บันทึกรายชื่อผู้เข้าอบรมไม่สำเร็จ");
        return await this.load();
      }
      const next = normalizeDb(db);
      next.roster.unshift(entry);
      await this.save(next);
      return next;
    },

    async addContactMessage(db, entry) {
      if (this.mode === "gas") {
        const res = await gasPost("submit_contact", entry);
        return { db: await this.load(), entry: res.entry || entry };
      }
      if (this.mode === "server") {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || "ส่งข้อความติดต่อไม่สำเร็จ");
        return { db: await this.load(), entry };
      }
      const next = normalizeDb(db);
      next.contactMessages = next.contactMessages || [];
      next.contactMessages.unshift(entry);
      await this.save(next);
      return { db: next, entry };
    },

    async updateMemberProfile(db, userId, payload) {
      const fullName = String(payload.fullName || "").trim();
      const company = String(payload.company || "").trim();
      const phone = String(payload.phone || "").trim();
      if (this.mode === "gas") {
        const res = await gasPost("update_member_profile", { fullName, company, phone });
        this.setSession(res.user, sessionStorage.getItem(TOKEN_KEY));
        return { user: res.user, db: await this.load() };
      }
      if (this.mode === "server") {
        const res = await fetch("/api/members/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, fullName, company, phone })
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.ok) throw new Error(json.error || "อัปเดตข้อมูลสมาชิกไม่สำเร็จ");
        this.setSession(json.user, sessionStorage.getItem(TOKEN_KEY) || "local-session");
        return { user: json.user, db: await this.load() };
      }
      const next = normalizeDb(db);
      const member = next.members.find((m) => m.id === userId);
      if (!member) throw new Error("ไม่พบบัญชีสมาชิก");
      member.fullName = fullName;
      member.company = company;
      member.phone = phone;
      await this.save(next);
      const safeUser = { id: member.id, email: member.email, phone, fullName, company, role: member.role || "member", createdAt: member.createdAt };
      this.setSession(safeUser, "local-session");
      return { user: safeUser, db: next };
    },

    async changeMemberPassword(db, userId, currentPassword, newPassword) {
      if (this.mode === "gas") {
        await gasPost("change_member_password", { currentPassword, newPassword });
        return db;
      }
      const currentHash = await sha256Hex(currentPassword);
      const newHash = await sha256Hex(newPassword);
      if (this.mode === "server") {
        const res = await fetch("/api/members/change-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, currentHash, newHash })
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.ok) throw new Error(json.error || "เปลี่ยนรหัสผ่านไม่สำเร็จ");
        return await this.load();
      }
      const next = normalizeDb(db);
      const member = next.members.find((m) => m.id === userId);
      if (!member || member.passwordHash !== currentHash) {
        throw new Error("รหัสผ่านปัจจุบันไม่ถูกต้อง");
      }
      member.passwordHash = newHash;
      return await this.save(next);
    },

    async requestPasswordReset(email) {
      if (this.mode !== "gas") {
        throw new Error("โหมดในเครื่องใช้การยืนยันด้วยอีเมลและเบอร์โทรศัพท์ที่สมัครไว้โดยตรง");
      }
      return await gasPost("request_password_reset", { email });
    },

    async confirmPasswordReset(db, payload) {
      if (this.mode === "gas") {
        await gasPost("confirm_password_reset", {
          email: payload.email,
          code: payload.code,
          newPassword: payload.newPassword
        });
        return db;
      }
      const email = String(payload.email || "").trim().toLowerCase();
      const phoneNorm = String(payload.phone || "").replace(/[^0-9]/g, "");
      const newHash = await sha256Hex(String(payload.newPassword || ""));
      if (this.mode === "server") {
        const res = await fetch("/api/members/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, phone: phoneNorm, newHash })
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.ok) throw new Error(json.error || "ตั้งรหัสผ่านใหม่ไม่สำเร็จ");
        return await this.load();
      }
      const next = normalizeDb(db);
      const member = next.members.find(
        (m) =>
          String(m.email || "").toLowerCase() === email &&
          String(m.phone || "").replace(/[^0-9]/g, "") === phoneNorm
      );
      if (!member) throw new Error("ไม่พบบัญชีที่อีเมลและเบอร์โทรศัพท์ตรงกัน");
      member.passwordHash = newHash;
      return await this.save(next);
    },

    resizeImageFile(file, maxDim, quality) {
      const limitDim = Number(maxDim || 1200);
      const q = Number(quality || 0.84);
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("อ่านไฟล์รูปภาพไม่สำเร็จ"));
        reader.onload = () => {
          const dataUrl = String(reader.result || "");
          if (!/^data:image\/(jpeg|jpg|png|webp)/i.test(dataUrl) || file.type === "image/gif" || file.type === "image/svg+xml") {
            resolve({ dataUrl, mimeType: file.type || "image/png" });
            return;
          }
          const img = new Image();
          img.onerror = () => resolve({ dataUrl, mimeType: file.type || "image/jpeg" });
          img.onload = () => {
            const w = img.naturalWidth || img.width;
            const h = img.naturalHeight || img.height;
            if (!w || !h || (w <= limitDim && h <= limitDim && file.size <= 350 * 1024)) {
              resolve({ dataUrl, mimeType: file.type || "image/jpeg" });
              return;
            }
            const scale = Math.min(1, limitDim / Math.max(w, h));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(w * scale));
            canvas.height = Math.max(1, Math.round(h * scale));
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              resolve({ dataUrl, mimeType: file.type || "image/jpeg" });
              return;
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const outMime = file.type === "image/png" ? "image/png" : "image/jpeg";
            const outUrl = outMime === "image/png" ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", q);
            resolve({ dataUrl: outUrl, mimeType: outMime });
          };
          img.src = dataUrl;
        };
        reader.readAsDataURL(file);
      });
    },

    async uploadCourseImage(fileName, mimeType, base64Data) {
      if (this.mode !== "gas") {
        throw new Error("ฟังก์ชันอัปโหลดขึ้น Google Drive ใช้ได้เฉพาะโหมด Google Sheets");
      }
      const res = await gasPost("upload_image", { fileName, mimeType, base64Data });
      return res.url;
    },

    async getGasSchemaStatus() {
      const res = await gasGet("schema_status");
      if (!res || !res.ok) throw new Error((res && res.error) || "ตรวจสอบสถานะชีทไม่สำเร็จ");
      return res;
    },

    async testGasNotification() {
      return await gasPost("test_notification", {});
    },

    async resetToDefault() {
      if (this.mode === "server") {
        const res = await fetch("/api/reset", { method: "POST" });
        if (!res.ok) throw new Error("รีเซ็ตข้อมูลไม่สำเร็จ");
        return normalizeDb(await res.json());
      }
      const fresh = normalizeDb(window.TheOneSafetySeed);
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

    async changeAdminPassword(db, currentPassword, newPassword) {
      if (this.mode === "gas") {
        await gasPost("admin_change_password", { currentPassword, newPassword });
        return db;
      }
      const ok = await this.verifyPassword(currentPassword, db.adminAuth);
      if (!ok) throw new Error("รหัสผ่านปัจจุบันไม่ถูกต้อง");
      const nextDb = clone(db);
      nextDb.adminAuth.passwordHash = await sha256Hex(newPassword);
      delete nextDb.adminAuth.plainFallback;
      return await this.save(nextDb);
    },

    generateId(prefix) {
      return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    }
  };
})();
