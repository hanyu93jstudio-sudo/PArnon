/**
 * THE ONE SAFETY Course & Factory Compliance Assessment
 * Google Apps Script Backend API (Google Sheets Database)
 *
 * วิธีใช้งาน:
 * 1. สร้าง Google Sheet ใหม่ -> เปิด Extensions > Apps Script
 * 2. วางโค้ดนี้ลงใน Code.gs แล้วกด Save
 * 3. เลือกฟังก์ชัน setupDatabase ด้านบนแล้วกด Run (ครั้งแรกจะขออนุญาตสิทธิ์)
 * 4. กด Deploy > New deployment > Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. คัดลอก Web App URL ไปใส่ใน public/js/config.js (ค่า GAS_WEB_APP_URL)
 */

var SHEET_NAMES = {
  USERS: "Users",
  SESSIONS: "Sessions",
  COURSES: "Courses",
  SCHEDULES: "Schedules",
  CATEGORIES: "Categories",
  LAWS: "SafetyLaws",
  FACTORS: "ComplianceFactors",
  ASSESSMENTS: "Assessments",
  REGISTRATIONS: "Registrations",
  GALLERY: "TrainingGallery",
  SETTINGS: "SiteSettings"
};

var SESSION_TTL_HOURS = 72;

function getSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function jsonOutput_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function sha256Hex_(text) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text), Utilities.Charset.UTF_8);
  var out = "";
  for (var i = 0; i < bytes.length; i++) {
    var v = (bytes[i] < 0) ? bytes[i] + 256 : bytes[i];
    var h = v.toString(16);
    out += (h.length === 1 ? "0" + h : h);
  }
  return out;
}

function makeId_(prefix) {
  return prefix + "-" + new Date().getTime().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#0F2942").setFontColor("#FFFFFF");
  } else if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readSheetObjects_(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var rows = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (row.join("") === "") continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var key = String(headers[c]).trim();
      var val = row[c];
      if (key.endsWith("_json") || key === "formats" || key === "deliverables" || key === "syllabus" || key === "actions" || key === "inspections" || key === "courseIds" || key === "lawIds" || key === "stats") {
        try {
          val = val ? JSON.parse(String(val)) : [];
        } catch (_e) {
          val = [];
        }
      } else if (val === "TRUE" || val === true) {
        val = true;
      } else if (val === "FALSE" || val === false) {
        val = false;
      }
      obj[key] = val;
    }
    rows.push(obj);
  }
  return rows;
}

function writeSheetObjects_(ss, name, headers, items) {
  var sheet = ensureSheet_(ss, name, headers);
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, sheet.getMaxColumns()).clearContent();
  }
  if (!items || !items.length) return;
  var matrix = items.map(function (item) {
    return headers.map(function (h) {
      var val = item[h];
      if (val === undefined || val === null) return "";
      if (typeof val === "object") return JSON.stringify(val);
      return val;
    });
  });
  sheet.getRange(2, 1, matrix.length, headers.length).setValues(matrix);
}

var HEADERS = {
  Users: ["id", "username", "email", "phone", "password_hash", "salt", "fullName", "company", "role", "createdAt"],
  Sessions: ["token", "userId", "role", "expiresAt"],
  Categories: ["id", "name", "slug", "color", "description", "order"],
  Courses: ["id", "code", "title", "categoryId", "formats", "duration", "pricePublic", "priceInhouseNote", "featured", "active", "imageUrl", "summary", "legalRef", "targetAudience", "deliverables", "syllabus"],
  Schedules: ["id", "courseId", "startDate", "endDate", "timeRange", "location", "province", "format", "capacity", "seatsLeft", "status"],
  SafetyLaws: ["id", "code", "title", "yearBE", "category", "summary", "actions", "inspections", "courseIds", "keywords"],
  ComplianceFactors: ["id", "label", "description", "defaultChecked", "lawIds", "actions", "courseIds", "inspections"],
  Assessments: ["id", "userId", "fullName", "company", "phone", "businessType", "headcount", "selectedFactorIds_json", "lawsSummary", "coursesSummary", "createdAt"],
  Registrations: ["id", "userId", "createdAt", "type", "courseId", "courseTitle", "scheduleId", "scheduleLabel", "fullName", "company", "phone", "email", "seats", "notes", "status"],
  TrainingGallery: ["id", "title", "caption", "dateLabel", "location", "courseId", "imageUrl", "order", "active"],
  SiteSettings: ["key", "value"]
};

function setupDatabase() {
  var ss = getSpreadsheet_();
  Object.keys(HEADERS).forEach(function (name) {
    ensureSheet_(ss, name, HEADERS[name]);
  });

  // Seed default admin account (admin / admin123) if Users sheet is empty
  var users = readSheetObjects_(ss, SHEET_NAMES.USERS);
  if (users.length === 0) {
    var salt = makeId_("salt");
    var hash = sha256Hex_(salt + ":admin123");
    writeSheetObjects_(ss, SHEET_NAMES.USERS, HEADERS.Users, [{
      id: "usr-admin-1",
      username: "admin",
      email: "contact@theonesafety.com",
      phone: "091-887-5136",
      password_hash: hash,
      salt: salt,
      fullName: "ผู้ดูแลระบบ THE ONE SAFETY",
      company: "THE ONE SAFETY",
      role: "admin",
      createdAt: new Date().toISOString()
    }]);
  }

  // Seed default SiteSettings if empty
  var settingsRows = readSheetObjects_(ss, SHEET_NAMES.SETTINGS);
  if (settingsRows.length === 0) {
    var defaultSettings = {
      brandName: "THE ONE",
      brandSubtitle: "SAFETY TRAINING",
      logoUrl: "assets/the-one-logo.jpg",
      announcementEnabled: true,
      announcementText: "เปิดรับสมัครรอบอบรม จป. คปอ. และทำงานบนที่สูง ประจำเดือนนี้ — ออกใบกำกับภาษีและลดหย่อนภาษีได้ 200% ตามกฎหมาย",
      heroEyebrow: "ศูนย์ฝึกอบรมความปลอดภัยในการทำงาน • มาตรฐานกรมสวัสดิการฯ & สากล",
      heroTitle: "หลักสูตรอบรมความปลอดภัยในการทำงาน ครบวงจรตามกฎหมายและมาตรฐานสากล",
      heroDescription: "บริการจัดอบรมทั้งรูปแบบ Public Training ณ ศูนย์ฝึกอบรมมาตรฐาน และ In-House Training ณ สถานประกอบการของท่าน",
      primaryPhone: "091-887-5136",
      inhousePhone: "083-939-9514",
      irataPhone: "082-838-9541",
      email: "contact@theonesafety.com",
      lineId: "@theonesafety",
      facebookUrl: "",
      facebookLabel: "ติดตามเพจ Facebook",
      address: "อาคาร A ชั้น 3 ศูนย์การค้า ทียู โดม พลาซ่า (ม.ธรรมศาสตร์ ศูนย์รังสิต) จ.ปทุมธานี 12120",
      taxBenefitNote: "สถานประกอบการสามารถนำค่าใช้จ่ายในการฝึกอบรมไปลดหย่อนภาษีได้ 200% ตามกฎหมาย",
      licenses: [
        { id: "lic-1", label: "ใบอนุญาตศูนย์ฝึกอบรม จป.", number: "จป. 13-66-043", issuer: "กรมสวัสดิการและคุ้มครองแรงงาน" },
        { id: "lic-2", label: "ระบบบริหารคุณภาพมาตรฐานสากล", number: "ISO 9001:2015", issuer: "มาตรฐานรับรองคุณภาพ" }
      ],
      stats: [
        { label: "ใบอนุญาตกรมสวัสดิการฯ", value: "จป. 13-66-043" },
        { label: "ระบบคุณภาพสากล", value: "ISO 9001:2015" },
        { label: "หลักสูตรมาตรฐาน", value: "30+ หลักสูตร" }
      ],
      visibleMenus: {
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
      }
    };
    saveSiteSettings_(ss, defaultSettings);
  }

  // Seed default TrainingGallery showcase slides if empty
  var galleryRows = readSheetObjects_(ss, SHEET_NAMES.GALLERY);
  if (galleryRows.length === 0) {
    writeSheetObjects_(ss, SHEET_NAMES.GALLERY, HEADERS.TrainingGallery, [
      {
        id: "gal-1",
        title: "การฝึกปฏิบัติงานบนที่สูงและระบบกันตก (Working at Height)",
        caption: "ฝึกสวมใส่ Full Body Harness การตรวจเช็กอุปกรณ์และจุดยึด Anchor Point บนโครงสร้างจำลองมาตรฐานสากล",
        dateLabel: "ธ.ค. 2569",
        location: "ศูนย์ฝึกอบรม จ.ปทุมธานี",
        courseId: "crs-wah-basic",
        imageUrl: "assets/training-height.png",
        order: 1,
        active: true
      },
      {
        id: "gal-2",
        title: "การฝึกดับเพลิงขั้นต้นและระงับเหตุฉุกเฉินภาคสนาม (In-House)",
        caption: "ฝึกใช้อุปกรณ์ดับเพลิงชนิด CO2 และผงเคมีแห้งควบคุมเพลิงจริง ณ สถานประกอบการลูกค้าอย่างปลอดภัย",
        dateLabel: "พ.ย. 2569",
        location: "นิคมฯ จ.ชลบุรี",
        courseId: "crs-fire",
        imageUrl: "assets/training-fire.png",
        order: 2,
        active: true
      },
      {
        id: "gal-3",
        title: "การอบรม จป.หัวหน้างาน และการช่วยฟื้นคืนชีพ (CPR & First Aid)",
        caption: "บรรยายกฎหมายความปลอดภัย พร้อมฝึกปฏิบัติปั๊มหัวใจ CPR และการใช้เครื่อง AED ร่วมกับทีมวิทยากร",
        dateLabel: "พ.ย. 2569",
        location: "ศูนย์ฝึกอบรม ทียู โดม รังสิต",
        courseId: "crs-chem-firstaid",
        imageUrl: "assets/training-classroom.png",
        order: 3,
        active: true
      }
    ]);
  }
}

function readSiteSettings_(ss) {
  var rows = readSheetObjects_(ss, SHEET_NAMES.SETTINGS);
  var out = {};
  rows.forEach(function (r) {
    if (!r.key) return;
    var val = r.value;
    if (r.key === "stats") {
      try { val = JSON.parse(String(val)); } catch (_e) { val = []; }
    } else if (r.key === "licenses") {
      try { val = JSON.parse(String(val)); } catch (_e) { val = []; }
    } else if (r.key === "visibleMenus") {
      try { val = JSON.parse(String(val)); } catch (_e) { val = {}; }
    } else if (r.key === "announcementEnabled") {
      val = (val === true || val === "TRUE" || val === "true");
    }
    out[r.key] = val;
  });
  return out;
}

function saveSiteSettings_(ss, settingsObj) {
  var rows = Object.keys(settingsObj || {}).map(function (k) {
    var v = settingsObj[k];
    if (typeof v === "object") v = JSON.stringify(v);
    return { key: k, value: v };
  });
  writeSheetObjects_(ss, SHEET_NAMES.SETTINGS, HEADERS.SiteSettings, rows);
}

function getSessionUser_(ss, token) {
  if (!token) return null;
  var sessions = readSheetObjects_(ss, SHEET_NAMES.SESSIONS);
  var now = Date.now();
  var match = null;
  for (var i = 0; i < sessions.length; i++) {
    if (sessions[i].token === token) {
      if (new Date(sessions[i].expiresAt).getTime() > now) {
        match = sessions[i];
      }
      break;
    }
  }
  if (!match) return null;
  var users = readSheetObjects_(ss, SHEET_NAMES.USERS);
  for (var j = 0; j < users.length; j++) {
    if (users[j].id === match.userId) {
      return sanitizeUser_(users[j]);
    }
  }
  return null;
}

function sanitizeUser_(u) {
  return {
    id: u.id,
    username: u.username,
    email: u.email,
    phone: u.phone,
    fullName: u.fullName,
    company: u.company,
    role: u.role,
    createdAt: u.createdAt
  };
}

function createSession_(ss, user) {
  var token = "tok_" + Utilities.getUuid().replace(/-/g, "");
  var expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1000).toISOString();
  var sessions = readSheetObjects_(ss, SHEET_NAMES.SESSIONS);
  var now = Date.now();
  sessions = sessions.filter(function (s) {
    return new Date(s.expiresAt).getTime() > now;
  });
  sessions.push({
    token: token,
    userId: user.id,
    role: user.role,
    expiresAt: expiresAt
  });
  writeSheetObjects_(ss, SHEET_NAMES.SESSIONS, HEADERS.Sessions, sessions);
  return token;
}

function buildPublicPayload_(ss) {
  return {
    siteSettings: readSiteSettings_(ss),
    categories: readSheetObjects_(ss, SHEET_NAMES.CATEGORIES),
    courses: readSheetObjects_(ss, SHEET_NAMES.COURSES),
    schedules: readSheetObjects_(ss, SHEET_NAMES.SCHEDULES),
    safetyLaws: readSheetObjects_(ss, SHEET_NAMES.LAWS),
    complianceFactors: readSheetObjects_(ss, SHEET_NAMES.FACTORS),
    trainingGallery: readSheetObjects_(ss, SHEET_NAMES.GALLERY)
  };
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : "health";
  var ss = getSpreadsheet_();

  if (action === "health") {
    return jsonOutput_({ ok: true, mode: "gas", service: "THE ONE SAFETY Google Sheets API" });
  }

  if (action === "public_data") {
    var payload = buildPublicPayload_(ss);
    var token = (e && e.parameter && e.parameter.token) ? String(e.parameter.token) : "";
    var currentUser = getSessionUser_(ss, token);
    payload.currentUser = currentUser;
    if (currentUser) {
      var regs = readSheetObjects_(ss, SHEET_NAMES.REGISTRATIONS);
      var assessments = readSheetObjects_(ss, SHEET_NAMES.ASSESSMENTS);
      if (currentUser.role === "admin") {
        payload.registrations = regs;
        payload.assessments = assessments;
        payload.members = readSheetObjects_(ss, SHEET_NAMES.USERS).map(sanitizeUser_);
      } else {
        payload.registrations = regs.filter(function (r) { return r.userId === currentUser.id; });
        payload.assessments = assessments.filter(function (a) { return a.userId === currentUser.id; });
      }
    } else {
      payload.registrations = [];
      payload.assessments = [];
    }
    return jsonOutput_({ ok: true, data: payload });
  }

  return jsonOutput_({ ok: false, error: "Unknown GET action" });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) ? e.postData.contents : "{}");
    var action = body.action || "";
    var token = body.token || "";
    var payload = body.payload || {};
    var ss = getSpreadsheet_();

    if (action === "register_member") {
      var email = String(payload.email || "").trim().toLowerCase();
      var phone = String(payload.phone || "").trim();
      var password = String(payload.password || "");
      var fullName = String(payload.fullName || "").trim();
      var company = String(payload.company || "").trim();

      if (!email || !phone || password.length < 6 || !fullName) {
        return jsonOutput_({ ok: false, error: "กรุณากรอกข้อมูลให้ครบถ้วน (รหัสผ่านอย่างน้อย 6 ตัวอักษร)" });
      }

      var users = readSheetObjects_(ss, SHEET_NAMES.USERS);
      var exists = users.some(function (u) {
        return String(u.email || "").toLowerCase() === email || String(u.username || "").toLowerCase() === email;
      });
      if (exists) {
        return jsonOutput_({ ok: false, error: "อีเมลนี้ถูกสมัครสมาชิกไว้แล้ว" });
      }

      var salt = makeId_("salt");
      var newUser = {
        id: makeId_("usr"),
        username: email,
        email: email,
        phone: phone,
        password_hash: sha256Hex_(salt + ":" + password),
        salt: salt,
        fullName: fullName,
        company: company,
        role: "member",
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      writeSheetObjects_(ss, SHEET_NAMES.USERS, HEADERS.Users, users);

      var newToken = createSession_(ss, newUser);
      return jsonOutput_({ ok: true, token: newToken, user: sanitizeUser_(newUser) });
    }

    if (action === "login") {
      var identifier = String(payload.identifier || "").trim().toLowerCase();
      var loginPw = String(payload.password || "");
      var allUsers = readSheetObjects_(ss, SHEET_NAMES.USERS);
      var found = null;
      for (var i = 0; i < allUsers.length; i++) {
        var u = allUsers[i];
        if (String(u.username || "").toLowerCase() === identifier || String(u.email || "").toLowerCase() === identifier || String(u.phone || "") === identifier) {
          found = u;
          break;
        }
      }
      if (!found || sha256Hex_(found.salt + ":" + loginPw) !== found.password_hash) {
        return jsonOutput_({ ok: false, error: "อีเมล/ชื่อผู้ใช้ หรือรหัสผ่านไม่ถูกต้อง" });
      }
      var tok = createSession_(ss, found);
      return jsonOutput_({ ok: true, token: tok, user: sanitizeUser_(found) });
    }

    if (action === "logout") {
      if (token) {
        var sessions = readSheetObjects_(ss, SHEET_NAMES.SESSIONS).filter(function (s) { return s.token !== token; });
        writeSheetObjects_(ss, SHEET_NAMES.SESSIONS, HEADERS.Sessions, sessions);
      }
      return jsonOutput_({ ok: true });
    }

    var currentUser = getSessionUser_(ss, token);

    if (action === "save_assessment") {
      if (!currentUser) return jsonOutput_({ ok: false, error: "กรุณาเข้าสู่ระบบก่อนบันทึกแบบประเมิน" });
      var assessments = readSheetObjects_(ss, SHEET_NAMES.ASSESSMENTS);
      var entry = {
        id: makeId_("asm"),
        userId: currentUser.id,
        fullName: currentUser.fullName,
        company: currentUser.company || "-",
        phone: currentUser.phone,
        businessType: String(payload.businessType || "2"),
        headcount: Number(payload.headcount || 30),
        selectedFactorIds_json: payload.selectedFactorIds || [],
        lawsSummary: String(payload.lawsSummary || ""),
        coursesSummary: String(payload.coursesSummary || ""),
        createdAt: new Date().toISOString()
      };
      assessments.unshift(entry);
      writeSheetObjects_(ss, SHEET_NAMES.ASSESSMENTS, HEADERS.Assessments, assessments);
      return jsonOutput_({ ok: true, entry: entry });
    }

    if (action === "submit_registration") {
      var reqFullName = String(payload.fullName || (currentUser ? currentUser.fullName : "")).trim();
      var reqPhone = String(payload.phone || (currentUser ? currentUser.phone : "")).trim();
      if (!reqFullName || !reqPhone) {
        return jsonOutput_({ ok: false, error: "กรุณากรอกชื่อ-นามสกุล และเบอร์โทรศัพท์ติดต่อ" });
      }
      var regs = readSheetObjects_(ss, SHEET_NAMES.REGISTRATIONS);
      var regEntry = {
        id: makeId_("reg"),
        userId: currentUser ? currentUser.id : "",
        createdAt: new Date().toISOString(),
        type: String(payload.type || "Public"),
        courseId: String(payload.courseId || ""),
        courseTitle: String(payload.courseTitle || ""),
        scheduleId: String(payload.scheduleId || ""),
        scheduleLabel: String(payload.scheduleLabel || ""),
        fullName: reqFullName,
        company: String(payload.company || (currentUser ? currentUser.company : "") || ""),
        phone: reqPhone,
        email: String(payload.email || (currentUser ? currentUser.email : "") || ""),
        seats: Math.max(1, Number(payload.seats || 1)),
        notes: String(payload.notes || ""),
        status: "pending"
      };
      regs.unshift(regEntry);
      writeSheetObjects_(ss, SHEET_NAMES.REGISTRATIONS, HEADERS.Registrations, regs);

      if (regEntry.type === "Public" && regEntry.scheduleId) {
        var schedules = readSheetObjects_(ss, SHEET_NAMES.SCHEDULES);
        for (var k = 0; k < schedules.length; k++) {
          if (schedules[k].id === regEntry.scheduleId) {
            var left = Math.max(0, Number(schedules[k].seatsLeft || 0) - regEntry.seats);
            schedules[k].seatsLeft = left;
            if (left === 0) schedules[k].status = "full";
            else if (left <= 5) schedules[k].status = "almost_full";
            break;
          }
        }
        writeSheetObjects_(ss, SHEET_NAMES.SCHEDULES, HEADERS.Schedules, schedules);
      }

      return jsonOutput_({ ok: true, entry: regEntry });
    }

    // Admin-only actions
    if (!currentUser || currentUser.role !== "admin") {
      return jsonOutput_({ ok: false, error: "ไม่มีสิทธิ์ผู้ดูแลระบบ (Admin Required)" });
    }

    if (action === "admin_save_all") {
      if (payload.siteSettings) saveSiteSettings_(ss, payload.siteSettings);
      if (Array.isArray(payload.categories)) writeSheetObjects_(ss, SHEET_NAMES.CATEGORIES, HEADERS.Categories, payload.categories);
      if (Array.isArray(payload.courses)) writeSheetObjects_(ss, SHEET_NAMES.COURSES, HEADERS.Courses, payload.courses);
      if (Array.isArray(payload.schedules)) writeSheetObjects_(ss, SHEET_NAMES.SCHEDULES, HEADERS.Schedules, payload.schedules);
      if (Array.isArray(payload.safetyLaws)) writeSheetObjects_(ss, SHEET_NAMES.LAWS, HEADERS.SafetyLaws, payload.safetyLaws);
      if (Array.isArray(payload.complianceFactors)) writeSheetObjects_(ss, SHEET_NAMES.FACTORS, HEADERS.ComplianceFactors, payload.complianceFactors);
      if (Array.isArray(payload.registrations)) writeSheetObjects_(ss, SHEET_NAMES.REGISTRATIONS, HEADERS.Registrations, payload.registrations);
      if (Array.isArray(payload.assessments)) writeSheetObjects_(ss, SHEET_NAMES.ASSESSMENTS, HEADERS.Assessments, payload.assessments);
      if (Array.isArray(payload.trainingGallery)) writeSheetObjects_(ss, SHEET_NAMES.GALLERY, HEADERS.TrainingGallery, payload.trainingGallery);
      return jsonOutput_({ ok: true });
    }

    if (action === "admin_delete_member") {
      var targetId = String(payload.memberId || "");
      if (!targetId) return jsonOutput_({ ok: false, error: "ไม่พบรหัสสมาชิก" });
      var currentMembers = readSheetObjects_(ss, SHEET_NAMES.USERS);
      var filteredMembers = currentMembers.filter(function (u) {
        return u.id !== targetId || u.role === "admin";
      });
      writeSheetObjects_(ss, SHEET_NAMES.USERS, HEADERS.Users, filteredMembers);
      return jsonOutput_({ ok: true });
    }

    if (action === "admin_change_password") {
      var curPw = String(payload.currentPassword || "");
      var nextPw = String(payload.newPassword || "");
      if (nextPw.length < 6) return jsonOutput_({ ok: false, error: "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร" });
      var usersList = readSheetObjects_(ss, SHEET_NAMES.USERS);
      for (var m = 0; m < usersList.length; m++) {
        if (usersList[m].id === currentUser.id) {
          if (sha256Hex_(usersList[m].salt + ":" + curPw) !== usersList[m].password_hash) {
            return jsonOutput_({ ok: false, error: "รหัสผ่านปัจจุบันไม่ถูกต้อง" });
          }
          usersList[m].salt = makeId_("salt");
          usersList[m].password_hash = sha256Hex_(usersList[m].salt + ":" + nextPw);
          break;
        }
      }
      writeSheetObjects_(ss, SHEET_NAMES.USERS, HEADERS.Users, usersList);
      return jsonOutput_({ ok: true });
    }

    return jsonOutput_({ ok: false, error: "Unknown POST action: " + action });
  } catch (err) {
    return jsonOutput_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}
