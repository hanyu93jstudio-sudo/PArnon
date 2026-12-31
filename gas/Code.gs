/**
 * THE ONE SAFETY — Safety Course & Factory Compliance Assessment
 * Google Apps Script Backend API (Google Sheets Database)
 *
 * วิธีใช้งาน:
 * 1. สร้างหรือเปิด Google Sheet -> เปิด Extensions > Apps Script
 * 2. วางโค้ดนี้ลงใน Code.gs แล้วกด Save
 * 3. เลือกฟังก์ชัน setupDatabase ด้านบนแล้วกด Run (ครั้งแรกจะขออนุญาตสิทธิ์)
 * 4. กด Deploy > Manage deployments / New deployment > Type: Web app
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
  ROSTER: "TrainingRoster",
  INSTRUCTORS: "Instructors",
  GALLERY: "TrainingGallery",
  PROJECTS: "Projects",
  CLIENTS: "Clients",
  TESTIMONIALS: "Testimonials",
  CONTACT_MESSAGES: "ContactMessages",
  SETTINGS: "SiteSettings"
};

var SESSION_TTL_HOURS = 72;
var DATE_ONLY_FIELDS = { startDate: true, endDate: true, trainingDate: true, issuedDate: true, expiryDate: true };
var JSON_ARRAY_FIELDS = {
  formats: true, deliverables: true, syllabus: true, actions: true,
  inspections: true, courseIds: true, lawIds: true, stats: true, certifications: true, customSections: true
};
var IMAGE_FOLDER_NAME = "The One safety Course Images";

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
    return sheet;
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#0F2942").setFontColor("#FFFFFF");
    return sheet;
  }
  // Auto-migrate existing sheet headers without losing existing row data
  var existingHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function (h) {
    return String(h || "").trim();
  });
  var same = existingHeaders.length === headers.length && headers.every(function (h, idx) {
    return existingHeaders[idx] === h;
  });
  if (!same) {
    var existingRows = readSheetObjects_(ss, name);
    sheet.clearContents();
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#0F2942").setFontColor("#FFFFFF");
    if (existingRows.length > 0) {
      var migratedMatrix = existingRows.map(function (item) {
        return headers.map(function (h) {
          var v = item[h];
          if (v === undefined || v === null) return "";
          if (typeof v === "object") return JSON.stringify(v);
          return v;
        });
      });
      sheet.getRange(2, 1, migratedMatrix.length, headers.length).setValues(migratedMatrix);
    }
  }
  return sheet;
}

function readSheetObjects_(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var tz = ss.getSpreadsheetTimeZone() || Session.getScriptTimeZone() || "Asia/Bangkok";
  var rows = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (row.join("") === "") continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var key = String(headers[c]).trim();
      if (!key) continue;
      var val = row[c];
      if (val instanceof Date) {
        val = DATE_ONLY_FIELDS[key]
          ? Utilities.formatDate(val, tz, "yyyy-MM-dd")
          : val.toISOString();
      } else if (key.endsWith("_json") || JSON_ARRAY_FIELDS[key]) {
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
  var matrix = items.map(function (item, rowIdx) {
    return headers.map(function (h) {
      var val = item[h];
      if (val === undefined || val === null) return "";
      if (typeof val === "object") val = JSON.stringify(val);
      if (typeof val === "string" && val.length > 49500) {
        throw new Error("ข้อมูลในแท็บ " + name + " คอลัมน์ " + h + " แถวที่ " + (rowIdx + 1) + " ยาวเกินขีดจำกัด 50,000 ตัวอักษรของ Google Sheets (หากเป็นรูปภาพกรุณาอัปโหลดผ่าน Google Drive หรือใช้ลิงก์ URL)");
      }
      return val;
    });
  });
  var dataRange = sheet.getRange(2, 1, matrix.length, headers.length);
  // Format date-only & dateLabel columns as plain text so Google Sheets preserves exact strings
  headers.forEach(function (h, colIdx) {
    if (DATE_ONLY_FIELDS[h] || h === "dateLabel") {
      sheet.getRange(2, colIdx + 1, matrix.length, 1).setNumberFormat("@");
    }
  });
  dataRange.setValues(matrix);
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
  Registrations: ["id", "bookingRef", "userId", "createdAt", "type", "courseId", "courseTitle", "scheduleId", "scheduleLabel", "fullName", "company", "phone", "email", "seats", "notes", "status"],
  TrainingRoster: ["id", "registrationId", "userId", "company", "employeeCode", "fullName", "phone", "email", "courseId", "courseTitle", "scheduleId", "trainingDate", "attendance", "certificateNo", "issuedDate", "expiryDate", "notes"],
  Instructors: ["id", "name", "title", "specialty", "licenseNo", "experienceYears", "bio", "certifications", "courseIds", "customSections", "photoUrl", "active", "order"],
  TrainingGallery: ["id", "title", "caption", "dateLabel", "location", "courseId", "imageUrl", "order", "active"],
  Projects: ["id", "title", "category", "location", "dateLabel", "courseId", "imageUrl", "order", "active"],
  Clients: ["id", "name", "sector", "logoUrl", "order", "active"],
  Testimonials: ["id", "quote", "authorRole", "companyType", "rating", "imageUrl", "order", "active"],
  ContactMessages: ["id", "createdAt", "fullName", "phone", "email", "company", "courseId", "courseTitle", "message", "status"],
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
      fullName: "Admin THE ONE SAFETY",
      company: "",
      role: "admin",
      createdAt: new Date().toISOString()
    }]);
  } else {
    var migratedAdmin = false;
    users.forEach(function (u) {
      if (u.role === "admin" && (u.fullName === "ผู้ดูแลระบบ SAFESIRI" || u.company === "SAFESIRI")) {
        u.fullName = "Admin THE ONE SAFETY";
        if (u.company === "SAFESIRI") u.company = "";
        migratedAdmin = true;
      }
    });
    if (migratedAdmin) {
      writeSheetObjects_(ss, SHEET_NAMES.USERS, HEADERS.Users, users);
    }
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
      heroEyebrow: "ศูนย์ฝึกอบรมความปลอดภัยในการทำงาน • ใบอนุญาต จป.หัวหน้างาน 1301-03-2569-0154 • จป.บริหาร 1302-03-2569-0148 • ISO 9001:2015",
      heroTitle: "หลักสูตรอบรมความปลอดภัยในการทำงาน ครบวงจรตามกฎหมายและมาตรฐานสากล",
      heroDescription: "บริการจัดอบรมทั้งรูปแบบ Public Training ณ ศูนย์ฝึกอบรมมาตรฐาน และ In-House Training ณ สถานประกอบการของท่าน",
      primaryPhone: "091-887-5136",
      inhousePhone: "083-939-9514",
      irataPhone: "082-838-9541",
      email: "contact@theonesafety.com",
      lineId: "@theonesafety",
      lineUrl: "https://lin.ee/yveIJSZ",
      lineQrUrl: "assets/line-qr.jpg",
      facebookUrl: "https://www.facebook.com/share/19xTabPrc2/?mibextid=wwXIf",
      facebookLabel: "ติดตามเพจ Facebook",
      floatingLogoEnabled: true,
      address: "อาคาร A ชั้น 3 ศูนย์การค้า ทียู โดม พลาซ่า (ม.ธรรมศาสตร์ ศูนย์รังสิต) จ.ปทุมธานี 12120",
      taxBenefitNote: "สถานประกอบการสามารถนำค่าใช้จ่ายในการฝึกอบรมไปลดหย่อนภาษีได้ 200% ตามกฎหมาย",
      notifyEmail: "contact@theonesafety.com",
      sendCustomerEmail: true,
      notifyTelegramToken: "",
      notifyTelegramChatId: "",
      notifyLineToken: "",
      notifyLineTargetId: "",
      licenses: [
        { id: "lic-1", label: "ใบอนุญาต จป.หัวหน้างาน", number: "1301-03-2569-0154", issuer: "กรมสวัสดิการและคุ้มครองแรงงาน" },
        { id: "lic-2", label: "ใบอนุญาต จป.บริหาร", number: "1302-03-2569-0148", issuer: "กรมสวัสดิการและคุ้มครองแรงงาน" },
        { id: "lic-3", label: "ระบบบริหารคุณภาพมาตรฐานสากล", number: "ISO 9001:2015", issuer: "มาตรฐานรับรองคุณภาพ" }
      ],
      stats: [
        { label: "ใบอนุญาตกรมสวัสดิการฯ", value: "1301-03-2569-0154 / 1302-03-2569-0148" },
        { label: "ระบบคุณภาพสากล", value: "ISO 9001:2015" },
        { label: "หลักสูตรมาตรฐาน", value: "30+ หลักสูตร" }
      ],
      visibleMenus: {
        gallery: true,
        galleryPopup: false,
        coursePopup: false,
        about: true,
        courses: true,
        schedule: true,
        assessment: true,
        laws: true,
        instructors: true,
        inhouse: true,
        contact: true,
        headerRegister: true,
        memberAuth: true,
        heroLicenses: true,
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
        id: "gal-4",
        title: "อบรมหลักสูตร จป.หัวหน้างาน (In-House Training)",
        caption: "ภาพบรรยากาศการอบรมเจ้าหน้าที่ความปลอดภัยในการทำงาน ระดับหัวหน้างาน พร้อมผู้เข้าอบรมเต็มรุ่น",
        dateLabel: "ธ.ค. 2569",
        location: "อบรมภายในองค์กร (In-House)",
        courseId: "crs-jorpor-sup",
        imageUrl: "assets/training-real-jorpor-sup-group.jpg",
        order: 1,
        active: true
      },
      {
        id: "gal-5",
        title: "อบรมคณะกรรมการความปลอดภัย (คปอ.) ภาคองค์กร",
        caption: "อบรมคณะกรรมการความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน พร้อมคู่มือประกอบการอบรม",
        dateLabel: "ธ.ค. 2569",
        location: "อบรมภายในองค์กร (In-House)",
        courseId: "crs-kpo",
        imageUrl: "assets/training-real-kpo-group-th.jpg",
        order: 2,
        active: true
      },
      {
        id: "gal-6",
        title: "บรรยายกฎหมายตรวจสุขภาพตามปัจจัยเสี่ยง พ.ศ. 2563 (ไทย–จีน)",
        caption: "การอบรมกฎหมายความปลอดภัยและอาชีวอนามัยแบบสองภาษา ไทย–จีน สำหรับผู้บริหารและทีมงานโรงงาน",
        dateLabel: "ธ.ค. 2569",
        location: "อบรมภายในองค์กร (In-House)",
        courseId: "crs-chem-firstaid",
        imageUrl: "assets/training-real-health-law-bilingual.jpg",
        order: 3,
        active: true
      },
      {
        id: "gal-7",
        title: "อบรมความปลอดภัยในการทำงานเกี่ยวกับปั้นจั่นและงานยก",
        caption: "ถ่ายทอดมาตรฐานการตรวจสอบสลิง อุปกรณ์ช่วยยก และการปฏิบัติงานปั้นจั่นอย่างปลอดภัย",
        dateLabel: "ธ.ค. 2569",
        location: "อบรมภายในองค์กร (In-House)",
        courseId: "crs-crane",
        imageUrl: "assets/training-real-crane-safety-class.jpg",
        order: 4,
        active: true
      },
      {
        id: "gal-8",
        title: "บรรยายบทบาทหน้าที่บุคลากรด้านความปลอดภัย (ไทย–จีน)",
        caption: "อธิบายโครงสร้างความรับผิดชอบด้านความปลอดภัยของฝ่ายบริหาร หัวหน้างาน และพนักงานในสถานประกอบการ",
        dateLabel: "ธ.ค. 2569",
        location: "อบรมภายในองค์กร (In-House)",
        courseId: "crs-jorpor-sup",
        imageUrl: "assets/training-real-safety-personnel-bilingual.jpg",
        order: 5,
        active: true
      },
      {
        id: "gal-9",
        title: "อบรม คปอ. ฉบับสองภาษา ไทย–จีน พร้อมรับคู่มืออบรม",
        caption: "ส่งมอบองค์ความรู้และคู่มือคณะกรรมการความปลอดภัยฯ เพื่อขับเคลื่อนมาตรฐานโรงงานร่วมกัน",
        dateLabel: "ธ.ค. 2569",
        location: "อบรมภายในองค์กร (In-House)",
        courseId: "crs-kpo",
        imageUrl: "assets/training-real-kpo-group-bilingual.jpg",
        order: 6,
        active: true
      },
      {
        id: "gal-10",
        title: "บรรยากาศห้องอบรมเชิงปฏิบัติการ คปอ. (ไทย–จีน)",
        caption: "ทีมวิทยากรบรรยายและให้คำปรึกษาการปฏิบัติตามกฎหมายความปลอดภัยในห้องฝึกอบรมของลูกค้า",
        dateLabel: "ธ.ค. 2569",
        location: "อบรมภายในองค์กร (In-House)",
        courseId: "crs-kpo",
        imageUrl: "assets/training-real-kpo-classroom-bilingual.jpg",
        order: 7,
        active: true
      },
      {
        id: "gal-1",
        title: "การฝึกปฏิบัติงานบนที่สูงและระบบกันตก (Working at Height)",
        caption: "ฝึกสวมใส่ Full Body Harness การตรวจเช็กอุปกรณ์และจุดยึด Anchor Point บนโครงสร้างจำลองมาตรฐานสากล",
        dateLabel: "ธ.ค. 2569",
        location: "ศูนย์ฝึกอบรม จ.ปทุมธานี",
        courseId: "crs-wah-basic",
        imageUrl: "assets/training-height.jpg",
        order: 8,
        active: true
      },
      {
        id: "gal-2",
        title: "การฝึกดับเพลิงขั้นต้นและระงับเหตุฉุกเฉินภาคสนาม (In-House)",
        caption: "ฝึกใช้อุปกรณ์ดับเพลิงชนิด CO2 และผงเคมีแห้งควบคุมเพลิงจริง ณ สถานประกอบการลูกค้าอย่างปลอดภัย",
        dateLabel: "พ.ย. 2569",
        location: "นิคมฯ จ.ชลบุรี",
        courseId: "crs-fire",
        imageUrl: "assets/training-fire.jpg",
        order: 9,
        active: true
      },
      {
        id: "gal-3",
        title: "การอบรม จป.หัวหน้างาน และการช่วยฟื้นคืนชีพ (CPR & First Aid)",
        caption: "บรรยายกฎหมายความปลอดภัย พร้อมฝึกปฏิบัติปั๊มหัวใจ CPR และการใช้เครื่อง AED ร่วมกับทีมวิทยากร",
        dateLabel: "พ.ย. 2569",
        location: "ศูนย์ฝึกอบรม ทียู โดม รังสิต",
        courseId: "crs-chem-firstaid",
        imageUrl: "assets/training-classroom.jpg",
        order: 10,
        active: true
      }
    ]);
  }
}

function readSiteSettings_(ss) {
  var rows = readSheetObjects_(ss, SHEET_NAMES.SETTINGS);
  var out = {};
  var jsonArrayKeys = {
    stats: true, licenses: true, aboutMission: true, aboutExpertise: true,
    aboutCertifications: true, aboutWhyChooseUs: true, serviceFormats: true,
    additionalServices: true, serviceAdvantages: true, serviceProcess: true, projectStats: true,
    homeProjectsHighlights: true
  };
  var jsonObjectKeys = { visibleMenus: true, pageBanners: true };
  rows.forEach(function (r) {
    if (!r.key) return;
    var val = r.value;
    if (jsonArrayKeys[r.key]) {
      try { val = JSON.parse(String(val)); } catch (_e) { val = []; }
    } else if (jsonObjectKeys[r.key]) {
      try { val = JSON.parse(String(val)); } catch (_e) { val = {}; }
    } else if (r.key === "announcementEnabled" || r.key === "sendCustomerEmail" || r.key === "floatingLogoEnabled") {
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
  var isLegacyAdmin = u.role === "admin" && (u.fullName === "ผู้ดูแลระบบ SAFESIRI" || u.company === "SAFESIRI");
  return {
    id: u.id,
    username: u.username,
    email: u.email,
    phone: u.phone,
    fullName: isLegacyAdmin ? "Admin THE ONE SAFETY" : u.fullName,
    company: isLegacyAdmin ? "" : u.company,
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
    instructors: readSheetObjects_(ss, SHEET_NAMES.INSTRUCTORS),
    trainingGallery: readSheetObjects_(ss, SHEET_NAMES.GALLERY),
    projects: readSheetObjects_(ss, SHEET_NAMES.PROJECTS),
    clients: readSheetObjects_(ss, SHEET_NAMES.CLIENTS),
    testimonials: readSheetObjects_(ss, SHEET_NAMES.TESTIMONIALS)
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
      var roster = readSheetObjects_(ss, SHEET_NAMES.ROSTER);
      if (currentUser.role === "admin") {
        payload.registrations = regs;
        payload.assessments = assessments;
        payload.roster = roster;
        payload.contactMessages = readSheetObjects_(ss, SHEET_NAMES.CONTACT_MESSAGES);
        payload.members = readSheetObjects_(ss, SHEET_NAMES.USERS).map(sanitizeUser_);
      } else {
        payload.registrations = regs.filter(function (r) { return r.userId === currentUser.id; });
        payload.assessments = assessments.filter(function (a) { return a.userId === currentUser.id; });
        var userCompany = String(currentUser.company || "").trim().toLowerCase();
        payload.roster = roster.filter(function (item) {
          if (item.userId && item.userId === currentUser.id) return true;
          return userCompany && String(item.company || "").trim().toLowerCase() === userCompany;
        });
      }
    } else {
      payload.registrations = [];
      payload.assessments = [];
      payload.roster = [];
    }
    return jsonOutput_({ ok: true, data: payload });
  }

  if (action === "schema_status") {
    var tok = (e && e.parameter && e.parameter.token) ? String(e.parameter.token) : "";
    var usr = getSessionUser_(ss, tok);
    if (!usr || usr.role !== "admin") {
      return jsonOutput_({ ok: false, error: "Admin Required" });
    }
    var counts = {};
    var missing = [];
    Object.keys(HEADERS).forEach(function (name) {
      var sh = ss.getSheetByName(name);
      if (!sh) {
        missing.push(name);
        counts[name] = 0;
      } else {
        counts[name] = Math.max(0, sh.getLastRow() - 1);
      }
    });
    return jsonOutput_({
      ok: true,
      mode: "gas",
      spreadsheetName: ss.getName(),
      spreadsheetUrl: ss.getUrl(),
      counts: counts,
      missingSheets: missing
    });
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
      var reqSeats = Math.max(1, Number(payload.seats || 1));
      var regType = String(payload.type || "Public");
      var reqScheduleId = String(payload.scheduleId || "");

      if (regType === "Public" && reqScheduleId) {
        var schedules = readSheetObjects_(ss, SHEET_NAMES.SCHEDULES);
        for (var k = 0; k < schedules.length; k++) {
          if (schedules[k].id === reqScheduleId) {
            var curLeft = Number(schedules[k].seatsLeft || 0);
            if (reqSeats > curLeft) {
              return jsonOutput_({ ok: false, error: "ที่นั่งคงเหลือไม่เพียงพอ (เหลือ " + curLeft + " ที่นั่ง)" });
            }
            var left = Math.max(0, curLeft - reqSeats);
            schedules[k].seatsLeft = left;
            if (left === 0) schedules[k].status = "full";
            else if (left <= 5) schedules[k].status = "almost_full";
            break;
          }
        }
        writeSheetObjects_(ss, SHEET_NAMES.SCHEDULES, HEADERS.Schedules, schedules);
      }

      var nowDate = new Date();
      var ym = nowDate.getFullYear().toString() + ("0" + (nowDate.getMonth() + 1)).slice(-2);
      var regEntry = {
        id: makeId_("reg"),
        bookingRef: String(payload.bookingRef || ("ONE-" + ym + "-" + Math.floor(1000 + Math.random() * 9000))),
        userId: currentUser ? currentUser.id : "",
        createdAt: nowDate.toISOString(),
        type: regType,
        courseId: String(payload.courseId || ""),
        courseTitle: String(payload.courseTitle || ""),
        scheduleId: reqScheduleId,
        scheduleLabel: String(payload.scheduleLabel || ""),
        fullName: reqFullName,
        company: String(payload.company || (currentUser ? currentUser.company : "") || ""),
        phone: reqPhone,
        email: String(payload.email || (currentUser ? currentUser.email : "") || ""),
        seats: reqSeats,
        notes: String(payload.notes || ""),
        status: "pending"
      };
      regs.unshift(regEntry);
      writeSheetObjects_(ss, SHEET_NAMES.REGISTRATIONS, HEADERS.Registrations, regs);

      var notifyResults = sendRegistrationNotifications_(ss, regEntry);
      return jsonOutput_({ ok: true, entry: regEntry, notifications: notifyResults });
    }

    if (action === "submit_contact") {
      var cName = String(payload.fullName || "").trim();
      var cPhone = String(payload.phone || "").trim();
      if (!cName || !cPhone) {
        return jsonOutput_({ ok: false, error: "กรุณากรอกชื่อ-นามสกุล และเบอร์โทรศัพท์ติดต่อ" });
      }
      var msgs = readSheetObjects_(ss, SHEET_NAMES.CONTACT_MESSAGES);
      var msgEntry = {
        id: String(payload.id || makeId_("msg")),
        createdAt: String(payload.createdAt || new Date().toISOString()),
        fullName: cName,
        phone: cPhone,
        email: String(payload.email || "").trim(),
        company: String(payload.company || "").trim(),
        courseId: String(payload.courseId || "").trim(),
        courseTitle: String(payload.courseTitle || "").trim(),
        message: String(payload.message || "").trim(),
        status: "new"
      };
      msgs.unshift(msgEntry);
      writeSheetObjects_(ss, SHEET_NAMES.CONTACT_MESSAGES, HEADERS.ContactMessages, msgs);
      var cSettings = readSiteSettings_(ss);
      if (cSettings.notifyEmail) {
        try {
          MailApp.sendEmail({
            to: cSettings.notifyEmail,
            subject: "[" + (cSettings.brandName || "THE ONE") + "] ข้อความติดต่อใหม่จาก " + msgEntry.fullName,
            body: "ผู้ติดต่อ: " + msgEntry.fullName + " (" + (msgEntry.company || "-") + ")\nโทร: " + msgEntry.phone + "\nอีเมล: " + (msgEntry.email || "-") + "\nหลักสูตรที่สนใจ: " + (msgEntry.courseTitle || "-") + "\nข้อความ:\n" + (msgEntry.message || "-")
          });
        } catch (_e) {}
      }
      return jsonOutput_({ ok: true, entry: msgEntry });
    }

    if (action === "request_password_reset") {
      var resetEmail = String(payload.email || "").trim().toLowerCase();
      if (!resetEmail) return jsonOutput_({ ok: false, error: "กรุณาระบุอีเมลที่สมัครสมาชิกไว้" });
      var uList = readSheetObjects_(ss, SHEET_NAMES.USERS);
      var targetUser = null;
      for (var ui = 0; ui < uList.length; ui++) {
        if (String(uList[ui].email || "").toLowerCase() === resetEmail) {
          targetUser = uList[ui];
          break;
        }
      }
      if (!targetUser) {
        return jsonOutput_({ ok: false, error: "ไม่พบบัญชีสมาชิกที่ใช้อีเมลนี้" });
      }
      var otp = String(Math.floor(100000 + Math.random() * 900000));
      var cachePayload = JSON.stringify({ userId: targetUser.id, codeHash: sha256Hex_(otp) });
      CacheService.getScriptCache().put("reset_" + resetEmail, cachePayload, 900);
      var settings = readSiteSettings_(ss);
      try {
        MailApp.sendEmail({
          to: resetEmail,
          subject: "[" + (settings.brandName || "THE ONE") + "] รหัส OTP สำหรับตั้งรหัสผ่านใหม่",
          body: "เรียน คุณ" + targetUser.fullName + "\n\nรหัส OTP สำหรับตั้งรหัสผ่านใหม่ของคุณคือ: " + otp + "\n(รหัสมีอายุ 15 นาที)\n\nหากไม่ได้เป็นผู้ทำรายการ กรุณาเพิกเฉยอีเมลฉบับนี้"
        });
      } catch (mailErr) {
        return jsonOutput_({ ok: false, error: "ไม่สามารถส่งอีเมล OTP ได้: " + mailErr.message });
      }
      return jsonOutput_({ ok: true, message: "ส่งรหัส OTP ไปยังอีเมลของท่านแล้ว (มีอายุ 15 นาที)" });
    }

    if (action === "confirm_password_reset") {
      var cEmail = String(payload.email || "").trim().toLowerCase();
      var otpCode = String(payload.code || "").trim();
      var newResetPw = String(payload.newPassword || "");
      if (!cEmail || !otpCode || newResetPw.length < 6) {
        return jsonOutput_({ ok: false, error: "กรุณากรอกอีเมล รหัส OTP และรหัสผ่านใหม่อย่างน้อย 6 ตัวอักษร" });
      }
      var cachedRaw = CacheService.getScriptCache().get("reset_" + cEmail);
      if (!cachedRaw) {
        return jsonOutput_({ ok: false, error: "รหัส OTP หมดอายุหรือไม่ถูกต้อง กรุณาขอรหัสใหม่" });
      }
      var cachedObj = JSON.parse(cachedRaw);
      if (sha256Hex_(otpCode) !== cachedObj.codeHash) {
        return jsonOutput_({ ok: false, error: "รหัส OTP ไม่ถูกต้อง" });
      }
      var allUsersReset = readSheetObjects_(ss, SHEET_NAMES.USERS);
      for (var ri = 0; ri < allUsersReset.length; ri++) {
        if (allUsersReset[ri].id === cachedObj.userId) {
          allUsersReset[ri].salt = makeId_("salt");
          allUsersReset[ri].password_hash = sha256Hex_(allUsersReset[ri].salt + ":" + newResetPw);
          break;
        }
      }
      writeSheetObjects_(ss, SHEET_NAMES.USERS, HEADERS.Users, allUsersReset);
      CacheService.getScriptCache().remove("reset_" + cEmail);
      return jsonOutput_({ ok: true });
    }

    if (action === "update_member_profile") {
      if (!currentUser) return jsonOutput_({ ok: false, error: "กรุณาเข้าสู่ระบบก่อน" });
      var pName = String(payload.fullName || "").trim();
      var pCompany = String(payload.company || "").trim();
      var pPhone = String(payload.phone || "").trim();
      if (!pName || !pPhone) return jsonOutput_({ ok: false, error: "กรุณากรอกชื่อ-นามสกุลและเบอร์โทรศัพท์" });
      var profUsers = readSheetObjects_(ss, SHEET_NAMES.USERS);
      var updatedUser = null;
      for (var pi = 0; pi < profUsers.length; pi++) {
        if (profUsers[pi].id === currentUser.id) {
          profUsers[pi].fullName = pName;
          profUsers[pi].company = pCompany;
          profUsers[pi].phone = pPhone;
          updatedUser = sanitizeUser_(profUsers[pi]);
          break;
        }
      }
      writeSheetObjects_(ss, SHEET_NAMES.USERS, HEADERS.Users, profUsers);
      return jsonOutput_({ ok: true, user: updatedUser });
    }

    if (action === "change_member_password") {
      if (!currentUser) return jsonOutput_({ ok: false, error: "กรุณาเข้าสู่ระบบก่อน" });
      var mCur = String(payload.currentPassword || "");
      var mNew = String(payload.newPassword || "");
      if (mNew.length < 6) return jsonOutput_({ ok: false, error: "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร" });
      var pwUsers = readSheetObjects_(ss, SHEET_NAMES.USERS);
      for (var wi = 0; wi < pwUsers.length; wi++) {
        if (pwUsers[wi].id === currentUser.id) {
          if (sha256Hex_(pwUsers[wi].salt + ":" + mCur) !== pwUsers[wi].password_hash) {
            return jsonOutput_({ ok: false, error: "รหัสผ่านปัจจุบันไม่ถูกต้อง" });
          }
          pwUsers[wi].salt = makeId_("salt");
          pwUsers[wi].password_hash = sha256Hex_(pwUsers[wi].salt + ":" + mNew);
          break;
        }
      }
      writeSheetObjects_(ss, SHEET_NAMES.USERS, HEADERS.Users, pwUsers);
      return jsonOutput_({ ok: true });
    }

    if (action === "add_roster_entry") {
      if (!currentUser) return jsonOutput_({ ok: false, error: "กรุณาเข้าสู่ระบบก่อนเพิ่มรายชื่อผู้เข้าอบรม" });
      var rosterList = readSheetObjects_(ss, SHEET_NAMES.ROSTER);
      var newRst = {
        id: makeId_("rst"),
        registrationId: String(payload.registrationId || ""),
        userId: currentUser.role === "admin" ? String(payload.userId || "") : currentUser.id,
        company: String(payload.company || currentUser.company || "").trim(),
        employeeCode: String(payload.employeeCode || "").trim(),
        fullName: String(payload.fullName || "").trim(),
        phone: String(payload.phone || "").trim(),
        email: String(payload.email || "").trim(),
        courseId: String(payload.courseId || ""),
        courseTitle: String(payload.courseTitle || ""),
        scheduleId: String(payload.scheduleId || ""),
        trainingDate: String(payload.trainingDate || ""),
        attendance: String(payload.attendance || "registered"),
        certificateNo: String(payload.certificateNo || ""),
        issuedDate: String(payload.issuedDate || ""),
        expiryDate: String(payload.expiryDate || ""),
        notes: String(payload.notes || "")
      };
      if (!newRst.fullName) return jsonOutput_({ ok: false, error: "กรุณาระบุชื่อ-นามสกุลผู้เข้าอบรม" });
      rosterList.unshift(newRst);
      writeSheetObjects_(ss, SHEET_NAMES.ROSTER, HEADERS.TrainingRoster, rosterList);
      return jsonOutput_({ ok: true, entry: newRst });
    }

    // Admin-only actions
    if (!currentUser || currentUser.role !== "admin") {
      return jsonOutput_({ ok: false, error: "ไม่มีสิทธิ์ผู้ดูแลระบบ (Admin Required)" });
    }

    if (action === "upload_image") {
      var rawB64 = String(payload.base64Data || "");
      var commaIdx = rawB64.indexOf(",");
      if (commaIdx >= 0) rawB64 = rawB64.slice(commaIdx + 1);
      if (!rawB64) return jsonOutput_({ ok: false, error: "ไม่พบข้อมูลรูปภาพ" });
      var mimeType = String(payload.mimeType || "image/jpeg");
      var fileName = String(payload.fileName || ("course-" + new Date().getTime() + ".jpg")).replace(/[^a-zA-Z0-9._-]/g, "_");
      var bytes = Utilities.base64Decode(rawB64);
      if (bytes.length > 5 * 1024 * 1024) {
        return jsonOutput_({ ok: false, error: "ขนาดไฟล์รูปภาพต้องไม่เกิน 5MB" });
      }
      var folders = DriveApp.getFoldersByName(IMAGE_FOLDER_NAME);
      var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(IMAGE_FOLDER_NAME);
      var blob = Utilities.newBlob(bytes, mimeType, fileName);
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      var url = "https://drive.google.com/thumbnail?id=" + file.getId() + "&sz=w1200";
      return jsonOutput_({ ok: true, fileId: file.getId(), url: url });
    }

    if (action === "test_notification") {
      var testEntry = {
        bookingRef: "ONE-TEST-" + Math.floor(1000 + Math.random() * 9000),
        type: "Public",
        seats: 2,
        courseTitle: "ทดสอบระบบแจ้งเตือน THE ONE SAFETY",
        scheduleLabel: "ทดสอบการเชื่อมต่อ Google Sheets Backend",
        fullName: currentUser.fullName || "Admin THE ONE SAFETY",
        company: currentUser.company || "THE ONE SAFETY TRAINING",
        phone: currentUser.phone || "-",
        email: "",
        notes: "ข้อความทดสอบจากหน้า Admin Console"
      };
      var testResults = sendRegistrationNotifications_(ss, testEntry);
      return jsonOutput_({ ok: true, results: testResults });
    }

    if (action === "admin_save_all") {
      if (payload.siteSettings) saveSiteSettings_(ss, payload.siteSettings);
      if (Array.isArray(payload.categories)) writeSheetObjects_(ss, SHEET_NAMES.CATEGORIES, HEADERS.Categories, payload.categories);
      if (Array.isArray(payload.courses)) writeSheetObjects_(ss, SHEET_NAMES.COURSES, HEADERS.Courses, payload.courses);
      if (Array.isArray(payload.schedules)) writeSheetObjects_(ss, SHEET_NAMES.SCHEDULES, HEADERS.Schedules, payload.schedules);
      if (Array.isArray(payload.safetyLaws)) writeSheetObjects_(ss, SHEET_NAMES.LAWS, HEADERS.SafetyLaws, payload.safetyLaws);
      if (Array.isArray(payload.complianceFactors)) writeSheetObjects_(ss, SHEET_NAMES.FACTORS, HEADERS.ComplianceFactors, payload.complianceFactors);
      if (Array.isArray(payload.registrations)) writeSheetObjects_(ss, SHEET_NAMES.REGISTRATIONS, HEADERS.Registrations, payload.registrations);
      if (Array.isArray(payload.roster)) writeSheetObjects_(ss, SHEET_NAMES.ROSTER, HEADERS.TrainingRoster, payload.roster);
      if (Array.isArray(payload.instructors)) writeSheetObjects_(ss, SHEET_NAMES.INSTRUCTORS, HEADERS.Instructors, payload.instructors);
      if (Array.isArray(payload.trainingGallery)) writeSheetObjects_(ss, SHEET_NAMES.GALLERY, HEADERS.TrainingGallery, payload.trainingGallery);
      if (Array.isArray(payload.projects)) writeSheetObjects_(ss, SHEET_NAMES.PROJECTS, HEADERS.Projects, payload.projects);
      if (Array.isArray(payload.clients)) writeSheetObjects_(ss, SHEET_NAMES.CLIENTS, HEADERS.Clients, payload.clients);
      if (Array.isArray(payload.testimonials)) writeSheetObjects_(ss, SHEET_NAMES.TESTIMONIALS, HEADERS.Testimonials, payload.testimonials);
      if (Array.isArray(payload.contactMessages)) writeSheetObjects_(ss, SHEET_NAMES.CONTACT_MESSAGES, HEADERS.ContactMessages, payload.contactMessages);

      if (Array.isArray(payload.assessments)) {
        var mappedAssessments = payload.assessments.map(function (a) {
          var factors = Array.isArray(a.selectedFactorIds_json)
            ? a.selectedFactorIds_json
            : (Array.isArray(a.selectedFactorIds) ? a.selectedFactorIds : []);
          return {
            id: a.id || makeId_("asm"),
            userId: a.userId || "",
            fullName: a.fullName || "",
            company: a.company || "",
            phone: a.phone || "",
            businessType: String(a.businessType || "2"),
            headcount: Number(a.headcount || 0),
            selectedFactorIds_json: factors,
            lawsSummary: a.lawsSummary || "",
            coursesSummary: a.coursesSummary || "",
            createdAt: a.createdAt || new Date().toISOString()
          };
        });
        writeSheetObjects_(ss, SHEET_NAMES.ASSESSMENTS, HEADERS.Assessments, mappedAssessments);
      }

      if (Array.isArray(payload.members)) {
        var existingAllUsers = readSheetObjects_(ss, SHEET_NAMES.USERS);
        var adminUsers = existingAllUsers.filter(function (u) { return u.role === "admin"; });
        var existingById = {};
        existingAllUsers.forEach(function (u) { existingById[u.id] = u; });

        var nextMembers = payload.members.map(function (m) {
          var prev = existingById[m.id];
          var pwdHash = prev ? prev.password_hash : "";
          var saltVal = prev ? prev.salt : "";
          var rawNewPw = m.newPassword ? String(m.newPassword) : "";
          if (rawNewPw.length >= 6) {
            saltVal = makeId_("salt");
            pwdHash = sha256Hex_(saltVal + ":" + rawNewPw);
          } else if (!prev) {
            saltVal = makeId_("salt");
            pwdHash = sha256Hex_(saltVal + ":123456");
          }
          return {
            id: m.id || makeId_("usr"),
            username: m.username || "",
            email: String(m.email || "").trim().toLowerCase(),
            phone: String(m.phone || "").trim(),
            password_hash: pwdHash,
            salt: saltVal,
            fullName: String(m.fullName || "").trim(),
            company: String(m.company || "").trim(),
            role: "member",
            createdAt: m.createdAt || (prev ? prev.createdAt : new Date().toISOString())
          };
        });

        var nextUsers = adminUsers.concat(nextMembers);
        writeSheetObjects_(ss, SHEET_NAMES.USERS, HEADERS.Users, nextUsers);

        // Revoke sessions for deleted members
        var validUserIds = {};
        nextUsers.forEach(function (u) { validUserIds[u.id] = true; });
        var curSessions = readSheetObjects_(ss, SHEET_NAMES.SESSIONS).filter(function (s) {
          return Boolean(validUserIds[s.userId]);
        });
        writeSheetObjects_(ss, SHEET_NAMES.SESSIONS, HEADERS.Sessions, curSessions);
      }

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

function sendRegistrationNotifications_(ss, regEntry) {
  var results = { customerEmail: false, adminEmail: false, telegram: false, line: false };
  var settings = readSiteSettings_(ss);
  var brand = settings.brandName || "THE ONE SAFETY TRAINING";
  var summaryText = [
    "[" + brand + "] คำขอสมัครอบรม / ใบเสนอราคาใหม่",
    "รหัสอ้างอิง: " + regEntry.bookingRef,
    "รูปแบบ: " + regEntry.type + " (" + regEntry.seats + " ท่าน)",
    "หลักสูตร: " + regEntry.courseTitle,
    "รอบอบรม: " + (regEntry.scheduleLabel || "-"),
    "ผู้ติดต่อ: " + regEntry.fullName + " (" + (regEntry.company || "-") + ")",
    "โทร: " + regEntry.phone + (regEntry.email ? " | อีเมล: " + regEntry.email : ""),
    "หมายเหตุ: " + (regEntry.notes || "-")
  ].join("\n");

  if (settings.notifyEmail) {
    try {
      MailApp.sendEmail({
        to: settings.notifyEmail,
        subject: "[" + regEntry.bookingRef + "] แจ้งเตือนคำขออบรมใหม่: " + regEntry.courseTitle,
        body: summaryText
      });
      results.adminEmail = true;
    } catch (_e) {}
  }

  if (settings.sendCustomerEmail && regEntry.email) {
    try {
      MailApp.sendEmail({
        to: regEntry.email,
        subject: "[" + brand + "] ยืนยันการรับคำขออบรม (" + regEntry.bookingRef + ")",
        body: "เรียน คุณ" + regEntry.fullName + "\n\nระบบได้รับข้อมูลการลงทะเบียน/ขอใบเสนอราคาของท่านเรียบร้อยแล้ว\n\n" + summaryText + "\n\nเจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุด\nโทร: " + (settings.primaryPhone || "") + " | LINE: " + (settings.lineId || "@theonesafety") + (settings.lineUrl ? " (" + settings.lineUrl + ")" : "")
      });
      results.customerEmail = true;
    } catch (_e) {}
  }

  if (settings.notifyTelegramToken && settings.notifyTelegramChatId) {
    try {
      UrlFetchApp.fetch("https://api.telegram.org/bot" + settings.notifyTelegramToken + "/sendMessage", {
        method: "post",
        contentType: "application/json",
        payload: JSON.stringify({ chat_id: settings.notifyTelegramChatId, text: summaryText }),
        muteHttpExceptions: true
      });
      results.telegram = true;
    } catch (_e) {}
  }

  if (settings.notifyLineToken && settings.notifyLineTargetId) {
    try {
      UrlFetchApp.fetch("https://api.line.me/v2/bot/message/push", {
        method: "post",
        contentType: "application/json",
        headers: { Authorization: "Bearer " + settings.notifyLineToken },
        payload: JSON.stringify({
          to: settings.notifyLineTargetId,
          messages: [{ type: "text", text: summaryText }]
        }),
        muteHttpExceptions: true
      });
      results.line = true;
    } catch (_e) {}
  }

  return results;
}
