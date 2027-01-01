(function () {
  const LANG_STORAGE_KEY = "the_one_safety_lang_v1";
  const SUPPORTED_LANGS = ["th", "en", "zh"];

  let currentLang = "th";
  try {
    const urlLang = new URLSearchParams(window.location.search || "").get("lang");
    if (urlLang && SUPPORTED_LANGS.includes(urlLang)) {
      currentLang = urlLang;
      localStorage.setItem(LANG_STORAGE_KEY, urlLang);
    } else {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.includes(saved)) currentLang = saved;
    }
  } catch (_e) {}

  const UI_STRINGS = {
    th: {
      "nav.home": "หน้าแรก",
      "nav.about": "เกี่ยวกับเรา",
      "nav.aboutCompany": "ข้อมูลบริษัท / เกี่ยวกับเรา",
      "nav.gallery": "ภาพการอบรม",
      "nav.courses": "หลักสูตรอบรม",
      "nav.courseCategories": "หมวดหมู่หลักสูตรอบรม",
      "nav.allCourses": "ดูหลักสูตรทั้งหมด",
      "nav.courseDirectory": "รวมหลักสูตรทั้งหมด (สารบัญ)",
      "nav.schedule": "ตารางอบรม",
      "nav.services": "บริการองค์กร",
      "nav.servicesFull": "บริการฝึกอบรมสำหรับองค์กร",
      "nav.knowledge": "คลังความรู้",
      "nav.assessment": "ประเมินกฎหมายโรงงาน",
      "nav.laws": "ค้นหากฎหมาย",
      "nav.lawsFull": "ค้นหากฎหมายความปลอดภัย",
      "nav.instructors": "ประวัติผู้สอน",
      "nav.instructorsFull": "ทีมวิทยากรผู้ทรงคุณวุฒิ",
      "nav.projects": "ผลงานและลูกค้า",
      "nav.projectsFull": "ผลงานและลูกค้าของเรา",
      "nav.contact": "ติดต่อเรา",
      "nav.registerCta": "สมัครอบรม",
      "nav.skipToContent": "ข้ามไปยังเนื้อหาหลัก",

      "utility.telPrefix": "โทร",
      "utility.register": "สมัครสมาชิก",
      "utility.memberLogin": "เข้าสู่ระบบสมาชิก",
      "utility.myHistory": "ประวัติของฉัน",
      "utility.logout": "ออกจากระบบ",
      "utility.hello": "สวัสดี,",
      "utility.adminLogin": "เข้าสู่ระบบ Admin The One safety",
      "utility.adminOpen": "เปิด Admin The One safety",

      "storage.gas": "Google Sheets DB",
      "storage.server": "Server Sync (db.json)",
      "storage.local": "Local Browser Mode",

      "adminBar.title": "โหมดผู้ดูแลระบบ (Admin Mode)",
      "adminBar.hint": "สามารถแก้ไขหลักสูตร ตารางอบรม ผลงาน ลูกค้า และข้อมูลหน้าเว็บได้ทันที",
      "adminBar.openConsole": "จัดการข้อมูลทั้งหมด (Admin Console)",
      "adminBar.addCourse": "+ เพิ่มหลักสูตร",
      "adminBar.addGallery": "+ เพิ่มภาพสไลด์",
      "adminBar.logout": "ออกจากระบบ",
      "ann.tag": "ประกาศ",

      "hero.searchPlaceholder": "ค้นหาหลักสูตร เช่น จป.หัวหน้างาน, คปอ., ที่สูง, IRATA, ที่อับอากาศ...",
      "hero.searchBtn": "ค้นหาหลักสูตร",
      "hero.assessBtn": "ประเมินกฎหมายโรงงาน",
      "hero.viewCourses": "ดูหลักสูตรอบรม",
      "hero.requestQuote": "ขอใบเสนอราคา",
      "hero.viewLaws": "คลังกฎหมายความปลอดภัย",
      "hero.upcomingTitle": "รอบอบรมใกล้เปิดรับสมัคร",
      "hero.viewAll": "ดูทั้งหมด",
      "hero.noRounds": "ยังไม่มีรอบเปิดรับสมัครในขณะนี้",
      "hero.seatsLeft": "คงเหลือ {n} ที่นั่ง",
      "hero.bookBtn": "จอง",
      "hero.licensesTitle": "มาตรฐานและการรับรอง",
      "hero.licensesKicker": "ใบอนุญาตและการรับรองมาตรฐาน",
      "hero.licensesCount": "{n} รายการรับรอง",

      "home.popularTitle": "หลักสูตรอบรมยอดนิยม",
      "home.viewDetailsArrow": "ดูรายละเอียด ›",
      "home.serviceFormatsTitle": "รูปแบบการให้บริการ",
      "home.scheduleCardTitle": "ตารางอบรม (Public Training)",
      "home.viewAllSchedule": "ดูตารางอบรมทั้งหมด ›",
      "home.projectsTitle": "ผลงานและประสบการณ์",
      "home.viewAllProjects": "ดูผลงานและลูกค้าทั้งหมด ›",

      "cta.title": "สนใจอบรม / ขอใบเสนอราคา",
      "cta.subtitle": "ยินดีให้คำปรึกษาและออกแบบหลักสูตรสำหรับองค์กร",
      "cta.callLabel": "โทรสอบถาม",
      "cta.lineLabel": "LINE Official",
      "cta.quoteBtn": "ขอใบเสนอราคา",

      "about.breadcrumb": "เกี่ยวกับเรา",
      "about.whoHeading": "เราเป็นใคร",
      "about.whoSub": "Who We Are",
      "about.visionTitle": "วิสัยทัศน์ (Vision)",
      "about.missionTitle": "พันธกิจ (Mission)",
      "about.expertiseHeading": "ความเชี่ยวชาญของเรา",
      "about.expertiseSub": "(Our Expertise)",
      "about.certsTitle": "มาตรฐานและการรับรอง",
      "about.certsSub": "Certifications & Standards",
      "about.whyTitle": "ทำไมต้องเลือกเรา",
      "about.whySub": "Why Choose Us",

      "services.breadcrumb": "บริการองค์กร",
      "services.heading": "รูปแบบบริการของเรา",
      "services.headingSub": "(Our Services)",
      "services.additionalTitle": "บริการเพิ่มเติม",
      "services.additionalSub": "Additional Services",
      "services.advantagesTitle": "จุดเด่นของบริการเรา",
      "services.advantagesSub": "Our Advantages",
      "services.processTitle": "ขั้นตอนการให้บริการ",
      "services.processSub": "Service Process",

      "projects.breadcrumb": "ผลงานและลูกค้าของเรา",
      "projects.samplesHeading": "ตัวอย่างผลงานการฝึกอบรม",
      "projects.viewAllPhotos": "ดูภาพบรรยากาศทั้งหมด ›",
      "projects.clientsHeading": "กลุ่มอุตสาหกรรมและองค์กรที่ไว้วางใจ",
      "projects.testimonialsHeading": "เสียงจากลูกค้า",

      "contact.breadcrumb": "ติดต่อเรา",
      "contact.infoHeading": "ข้อมูลการติดต่อ",
      "contact.phoneHeading": "โทรศัพท์",
      "contact.emailHeading": "อีเมล",
      "contact.taxTitle": "สิทธิประโยชน์สถานประกอบการ",
      "contact.formTitle": "ส่งข้อความถึงเรา",
      "contact.formSubtitle": "กรอกข้อมูลเพื่อสอบถามหลักสูตร ขอใบเสนอราคา หรือขอข้อมูลเพิ่มเติม",
      "contact.fullName": "ชื่อ – นามสกุล",
      "contact.fullNamePlaceholder": "เช่น คุณสมชาย ใจดี",
      "contact.phone": "เบอร์โทรศัพท์",
      "contact.phonePlaceholder": "08X-XXX-XXXX",
      "contact.email": "อีเมล",
      "contact.emailPlaceholder": "name@company.co.th",
      "contact.company": "หน่วยงาน / บริษัท",
      "contact.companyPlaceholder": "เช่น บริษัท ตัวอย่าง จำกัด",
      "contact.course": "หลักสูตรที่สนใจ",
      "contact.coursePlaceholder": "กรุณาเลือกหลักสูตร",
      "contact.message": "ข้อความ / รายละเอียดเพิ่มเติม",
      "contact.messagePlaceholder": "โปรดระบุความต้องการ (เช่น จำนวนผู้เข้าอบรม, วันที่ต้องการ, รูปแบบการอบรม ฯลฯ)",
      "contact.submit": "ส่งข้อความ",
      "contact.quickHeading": "ช่องทางด่วน",
      "contact.quickScheduleTitle": "ดูตารางอบรม",
      "contact.quickScheduleSub": "พร้อมสมัครออนไลน์ ›",
      "contact.quickQuoteTitle": "ขอใบเสนอราคา",
      "contact.quickQuoteSub": "สำหรับองค์กร ›",
      "contact.quickConsultTitle": "ปรึกษาการจัดอบรม",
      "contact.quickConsultSub": "In-House Training ›",
      "contact.quickLineTitle": "สอบถามข้อมูล",
      "contact.quickLineSub": "ผ่าน LINE @theonesafety ›",
      "contact.lineAddBtn": "เพิ่มเพื่อน LINE ›",
      "contact.lineScanQr": "สแกน QR Code เพื่อเพิ่มเพื่อน LINE",
      "contact.mapHeading": "ที่ตั้งบริษัท",
      "contact.mapBtn": "ดูแผนที่ / เส้นทาง ›",
      "contact.hoursHeading": "เวลาทำการ",
      "contact.hoursNormal": "เวลาทำการปกติ",
      "contact.hoursHoliday": "วันหยุด",

      "courses.breadcrumb": "หลักสูตรอบรม",
      "courses.categoriesHeading": "หมวดหมู่หลักสูตรอบรม",
      "courses.popularHeading": "หลักสูตรอบรมที่ได้รับความนิยม",
      "courses.viewAllBannerTitle": "ดูหลักสูตรทั้งหมด",
      "courses.viewAllBannerSub": "พร้อมรายละเอียดเนื้อหา ระยะเวลา กฎหมายอ้างอิง และใบรับรอง",
      "courses.viewAllBannerBtn": "ดูหลักสูตรทั้งหมด →",
      "courses.popupPromoBtn": "🎬 สไลด์แนะนำคอร์ส",
      "courses.certificateReceived": "🏅 ได้รับวุฒิบัตร",
      "courses.viewDetailArrow": "ดูรายละเอียด →",
      "courses.openCoursePage": "เปิดหน้าหลักสูตร ({code}) ↗",
      "courses.courseCountUnit": "{n} หลักสูตร",
      "courses.title": "หลักสูตรอบรมความปลอดภัยในการทำงานทั้งหมด",
      "courses.subtitle": "เลือกดูตามหมวดหมู่ รูปแบบการจัดอบรม หรือค้นหาตามกฎหมายที่เกี่ยวข้อง",
      "courses.searchPlaceholder": "กรองชื่อหลักสูตร รหัส หรือกฎหมาย...",
      "courses.all": "ทั้งหมด",
      "courses.formatAll": "ทุกรูปแบบ",
      "courses.formatPublic": "Public Training",
      "courses.formatInhouse": "In-House",
      "courses.formatOnline": "Online / Zoom",
      "courses.foundCount": "พบ {n} หลักสูตร",
      "courses.empty": "ไม่พบหลักสูตรที่ตรงกับเงื่อนไขการค้นหา",
      "courses.resetFilter": "ล้างตัวกรองทั้งหมด",
      "courses.featured": "แนะนำ",
      "courses.hidden": "ซ่อนอยู่",
      "courses.nextRound": "รอบถัดไป: {date} ({province})",
      "courses.durationLabel": "ระยะเวลา",
      "courses.publicFeeLabel": "ค่าอบรม Public",
      "courses.contactPrice": "ติดต่อสอบถามราคา",
      "courses.bahtPerPerson": "{price} บาท/ท่าน",
      "courses.bahtShort": "บ.",
      "courses.detailBtn": "รายละเอียด",
      "courses.registerBtn": "สมัครอบรม",
      "courses.adminEdit": "แก้ไขหลักสูตร",
      "courses.adminShow": "เปิดแสดง",
      "courses.adminHide": "ซ่อน",

      "schedule.breadcrumb": "ตารางอบรม",
      "schedule.title": "ตารางอบรมประจำเดือน (Public & Online)",
      "schedule.titleAll": "ตารางอบรม (ทั้งหมด)",
      "schedule.titlePublic": "ตารางอบรม (Public Training)",
      "schedule.titleInhouse": "ตารางอบรม (In-House Training)",
      "schedule.titleOnline": "ตารางอบรม (Online Training)",
      "schedule.subtitle": "ตรวจสอบวันที่เปิดอบรม ศูนย์ฝึกอบรม และจำนวนที่นั่งคงเหลือแบบเรียลไทม์",
      "schedule.searchTitle": "ค้นหาหลักสูตรอบรม",
      "schedule.filterCourseLabel": "เลือกหลักสูตร",
      "schedule.filterMonthLabel": "เลือกเดือน",
      "schedule.filterLocationLabel": "เลือกสถานที่",
      "schedule.searchBtn": "ค้นหา",
      "schedule.allCourses": "ทั้งหมด",
      "schedule.allMonths": "ทุกเดือน",
      "schedule.allLocations": "ทุกจังหวัด / รูปแบบ",
      "schedule.tabAll": "ทั้งหมด",
      "schedule.tabPublic": "อบรมทั่วไป (Public)",
      "schedule.tabInhouse": "อบรมในองค์กร (In-House)",
      "schedule.tabOnline": "อบรมออนไลน์ (Online)",
      "schedule.colNo": "ลำดับ",
      "schedule.colDate": "วันที่อบรม",
      "schedule.colCourse": "หลักสูตรอบรม",
      "schedule.colDuration": "ระยะเวลา",
      "schedule.colFormat": "รูปแบบ",
      "schedule.colLocation": "สถานที่ / จังหวัด",
      "schedule.colPrice": "ราคา/ท่าน",
      "schedule.colSeats": "ที่นั่งคงเหลือ",
      "schedule.colStatus": "สถานะ",
      "schedule.colAction": "ดำเนินการ",
      "schedule.empty": "ไม่พบรอบอบรมตามตัวกรองที่เลือก",
      "schedule.showAll": "แสดงรอบอบรมทั้งหมด",
      "schedule.seatsUnit": "{left} / {cap} ที่นั่ง",
      "schedule.seatsLeftShort": "เหลือ {left}/{cap}",
      "schedule.bookRound": "จองรอบนี้",
      "schedule.closedBtn": "ปิดรับ",
      "schedule.statusOpen": "เปิดรับสมัคร",
      "schedule.statusAlmostFull": "ใกล้เต็ม",
      "schedule.statusFull": "เต็มแล้ว",
      "schedule.statusClosed": "ปิดรับสมัคร",
      "schedule.showingRange": "แสดง {start} – {end} จาก {total} รายการ",
      "schedule.showingZero": "แสดง 0 รายการ",
      "schedule.printPdf": "พิมพ์ / ดาวน์โหลดตารางอบรม (PDF)",
      "schedule.formatsBandTitle": "รูปแบบการอบรมของเรา",
      "schedule.formatPublicDesc": "อบรมตามตาราง เปิดรับสมัครทั่วไป",
      "schedule.formatInhouseDesc": "จัดอบรมภายในองค์กร ตามความต้องการ",
      "schedule.formatOnlineDesc": "อบรมผ่านระบบออนไลน์ ได้ทุกที่",

      "knowledge.breadcrumb": "คลังความรู้",
      "quiz.eyebrow": "เครื่องมือประเมินความสอดคล้องกฎหมายเบื้องต้น",
      "quiz.title": "แบบทดสอบประเมินโรงงาน: เข้าข่ายกฎหมายใด? ต้องทำและอบรมอะไรบ้าง?",
      "quiz.subtitle": "ระบุประเภทกิจการ จำนวนพนักงาน และเครื่องจักร/หน้างานที่มีในโรงงาน เพื่อดูสรุปกฎหมาย สิ่งที่ต้องดำเนินการ หลักสูตรอบรม และการตรวจรับรองความปลอดภัย",
      "quiz.step1": "1. ข้อมูลพื้นฐานสถานประกอบการ (สำหรับคำนวณ จป. และ คปอ. ตามกฎกระทรวง 2565)",
      "quiz.bizLabel": "ประเภทกิจการ (บัญชีตามกฎหมาย จป.)",
      "quiz.biz1": "บัญชี 1 — เหมืองแร่ ปิโตรเลียม กลั่นน้ำมัน ผลิตสารเคมีอันตราย (เสี่ยงสูง)",
      "quiz.biz2": "บัญชี 2 — โรงงานผลิต ก่อสร้าง ขนส่ง คลังสินค้า โรงพยาบาล (เสี่ยงปานกลาง)",
      "quiz.biz3": "บัญชี 3 — สำนักงาน ค้าส่ง ค้าปลีก โรงแรม บริการทั่วไป",
      "quiz.hcLabel": "จำนวนลูกจ้างทั้งหมดในสถานประกอบการ",
      "quiz.hc1": "1 คน",
      "quiz.hc10": "2 – 19 คน",
      "quiz.hc30": "20 – 49 คน",
      "quiz.hc70": "50 – 99 คน",
      "quiz.hc200": "100 – 499 คน",
      "quiz.hc600": "500 คนขึ้นไป",
      "quiz.step2": "2. หน้างาน เครื่องจักร และสภาพแวดล้อมที่มีในโรงงานของท่าน (เลือกได้หลายข้อ)",
      "quiz.analyzeBtn": "วิเคราะห์ผลกฎหมายและการอบรม",
      "quiz.resetBtn": "รีเซ็ตตัวเลือก",
      "quiz.gateBadge": "กรุณาสมัครสมาชิกก่อนดูผลประเมินฉบับเต็ม",
      "quiz.gateTitle": "ระบบวิเคราะห์เบื้องต้นสำหรับ {biz} ({hc}) เสร็จเรียบร้อยแล้ว",
      "quiz.gateDesc": "สมัครสมาชิกฟรีเพียง 30 วินาที เพื่อปลดล็อกรายชื่อกฎหมายที่เข้าข่าย สิ่งที่ต้องทำ หลักสูตรอบรม รายการตรวจความปลอดภัย และบันทึกประวัติให้บริษัทของท่าน",
      "quiz.gateLaws": "กฎหมายที่เข้าข่าย",
      "quiz.gateActions": "สิ่งที่ต้องดำเนินการ",
      "quiz.gateCourses": "หลักสูตรที่ต้องอบรม",
      "quiz.gateInspections": "การตรวจสอบความปลอดภัย",
      "quiz.unlockBtn": "สมัครสมาชิกฟรีเพื่อดูผลฉบับเต็มทันที",
      "quiz.loginUnlockBtn": "มีบัญชีแล้ว? เข้าสู่ระบบ",
      "quiz.resTitle": "ผลการวิเคราะห์ความสอดคล้องกฎหมายความปลอดภัยของโรงงาน",
      "quiz.resSubtitle": "สำหรับ {biz} • จำนวนลูกจ้าง {hc} • ปัจจัยหน้างานที่เลือก {n} ข้อ",
      "quiz.printBtn": "พิมพ์ / บันทึก PDF",
      "quiz.quoteBtn": "ขอใบเสนอราคาตามผลนี้",
      "quiz.p1Title": "1. เข้าข่ายกฎหมายอะไรบ้าง",
      "quiz.p2Title": "2. ต้องดำเนินการอะไรบ้าง",
      "quiz.p3Title": "3. ต้องอบรมหลักสูตรอะไรบ้าง",
      "quiz.p4Title": "4. ต้องตรวจสอบความปลอดภัยอะไรบ้าง",
      "quiz.unitLaws": "{n} ฉบับ",
      "quiz.unitItems": "{n} รายการ",
      "quiz.unitCourses": "{n} หลักสูตร",
      "quiz.viewCourse": "ดูรายละเอียด",
      "quiz.viewLaw": "ดูข้อกฎหมาย",
      "quiz.specialRoleNote": "ตำแหน่งเฉพาะตามกฎกระทรวง จป. พ.ศ. 2565",
      "quiz.actPositional": "แต่งตั้ง จป.ระดับหัวหน้างาน (ทุกคน) และ จป.ระดับบริหาร (ทุกคน) และส่งอบรมภายใน 120 วันนับแต่วันแต่งตั้ง",
      "quiz.inspPositional": "ตรวจติดตามรายงานการขึ้นทะเบียน จป. และหลักฐานการแต่งตั้งให้พร้อมแสดงต่อพนักงานตรวจแรงงาน",
      "quiz.actSched3Low": "กิจการบัญชี 3 ที่มีลูกจ้างต่ำกว่า 20 คน ยังไม่เข้าเกณฑ์ต้องแต่งตั้ง จป. แต่ต้องดูแลความปลอดภัยตาม พ.ร.บ. 2554",
      "quiz.actSched1Pro": "บัญชี 1 (เสี่ยงสูง): ต้องจัดให้มี จป.ระดับวิชาชีพ ประจำสถานประกอบการอย่างน้อย 1 คน (แต่งตั้งภายใน 180 วัน)",
      "quiz.extraSched1Pro": "จัดจ้าง/แต่งตั้ง จป.ระดับวิชาชีพ (วุฒิอาชีวอนามัยและความปลอดภัยตามกฎหมาย)",
      "quiz.actSched2Tech": "บัญชี 2 (20–49 คน): ต้องจัดให้มี จป.ระดับเทคนิค อย่างน้อย 1 คน และส่งอบรมภายใน 180 วัน",
      "quiz.extraSched2Tech": "หลักสูตร จป.ระดับเทคนิค (สำหรับกิจการบัญชี 2 ลูกจ้าง 20–49 คน)",
      "quiz.actSched2TechAdv": "บัญชี 2 (50–99 คน): ต้องจัดให้มี จป.ระดับเทคนิคขั้นสูง อย่างน้อย 1 คน และส่งอบรมภายใน 180 วัน",
      "quiz.extraSched2TechAdv": "หลักสูตร จป.ระดับเทคนิคขั้นสูง (สำหรับกิจการบัญชี 2 ลูกจ้าง 50–99 คน)",
      "quiz.actSched2Pro": "บัญชี 2 (100 คนขึ้นไป): ต้องจัดให้มี จป.ระดับวิชาชีพ อย่างน้อย 1 คน",
      "quiz.extraSched2Pro": "จัดจ้าง/แต่งตั้ง จป.ระดับวิชาชีพ (สำหรับกิจการบัญชี 2 ลูกจ้าง 100 คนขึ้นไป)",
      "quiz.actKpo": "จัดตั้งคณะกรรมการ คปอ. ไม่น้อยกว่า {n} คน (อบรมภายใน 60 วัน) และจัดประชุมอย่างน้อยเดือนละ 1 ครั้ง",
      "quiz.inspKpo": "จัดเก็บรายงานการประชุม คปอ. ประจำเดือน และติดตามการแก้ไขข้อบกพร่องด้านความปลอดภัย",

      "laws.title": "คลังค้นหากฎหมายความปลอดภัยในการทำงาน",
      "laws.subtitle": "สืบค้น พ.ร.บ. และกฎกระทรวงความปลอดภัยฯ พร้อมสรุปข้อกำหนด รายการตรวจรับรอง และหลักสูตรที่เกี่ยวข้อง",
      "laws.searchPlaceholder": "ค้นหาชื่อกฎหมาย ปี พ.ศ. หรือคำสำคัญ เช่น ปจ.1, คปอ., ที่อับอากาศ, แสง เสียง...",
      "laws.catAll": "ทั้งหมด",
      "laws.catJorpor": "บุคลากร จป./คปอ.",
      "laws.catHazard": "งานอันตรายเฉพาะทาง",
      "laws.catMachinery": "เครื่องจักร/ไฟฟ้า/อัคคีภัย",
      "laws.catEnv": "สภาพแวดล้อม/สารเคมี",
      "laws.foundCount": "พบ {n} ฉบับ",
      "laws.empty": "ไม่พบกฎหมายที่ตรงกับคำค้นหา",
      "laws.showAll": "แสดงกฎหมายทั้งหมด",
      "laws.actionsHeading": "สิ่งที่สถานประกอบการต้องดำเนินการ:",
      "laws.inspectionsHeading": "การตรวจสอบความปลอดภัย / ตรวจวัดที่เกี่ยวข้อง:",
      "laws.courseChipPrefix": "อบรม: ",

      "inhouse.eyebrow": "บริการจัดอบรมภายในองค์กร (In-House Training)",
      "inhouse.title": "จัดอบรมเฉพาะองค์กรของท่าน ประหยัดงบและปรับเนื้อหาให้ตรงหน้างาน",
      "inhouse.li1": "วิทยากรผู้เชี่ยวชาญขึ้นทะเบียนถูกต้อง เดินทางไปจัดอบรมทั่วประเทศ",
      "inhouse.li2": "จัดเตรียมอุปกรณ์ฝึกภาคปฏิบัติครบชุด (ที่สูง, ที่อับอากาศ, ดับเพลิง, CPR)",
      "inhouse.li3": "ออกเอกสารวุฒิบัตรและรายงานส่งตรวจแรงงานครบถ้วน",
      "inhouse.boxLabel": "ต้องการใบเสนอราคาภายใน 24 ชั่วโมง?",
      "inhouse.boxPhonePrefix": "ฝ่ายอบรมองค์กร:",
      "inhouse.quoteBtn": "ขอใบเสนอราคา In-House",

      "footer.aboutHeading": "เกี่ยวกับเรา",
      "footer.aboutCompany": "ข้อมูลบริษัท",
      "footer.aboutVision": "วิสัยทัศน์และพันธกิจ",
      "footer.aboutStandards": "มาตรฐานและการรับรอง",
      "footer.aboutServices": "บริการสำหรับองค์กร",
      "footer.aboutProjects": "ผลงานและลูกค้าของเรา",
      "footer.coursesHeading": "หลักสูตรอบรม",
      "footer.courseSup": "จป. หัวหน้างาน",
      "footer.courseMgmt": "จป. บริหาร",
      "footer.courseKpo": "คปอ.",
      "footer.courseHeight": "ทำงานบนที่สูง / IRATA",
      "footer.courseAll": "หลักสูตรอื่น ๆ (ทั้งหมด)",
      "footer.knowledgeHeading": "คลังความรู้",
      "footer.knowledgeQuiz": "ประเมินกฎหมายโรงงาน",
      "footer.knowledgeLaws": "กฎหมายและมาตรฐาน",
      "footer.knowledgeInstructors": "ทีมวิทยากรผู้ทรงคุณวุฒิ",
      "footer.knowledgeSchedule": "ตารางอบรมประจำเดือน",
      "footer.contactHeading": "ติดต่อเรา",
      "footer.onlineHeading": "ช่องทางออนไลน์",
      "footer.emailLabel": "อีเมล:",
      "footer.lineLabel": "LINE Official:",
      "footer.irataLabel": "IRATA / ที่สูง:",
      "footer.copyrightSuffix": "ระบบจัดการหลักสูตรอบรมความปลอดภัยในการทำงาน",
      "footer.adminLink": "Admin The One safety",

      "modal.close": "ปิด",
      "modal.cancel": "ยกเลิก",
      "modal.registerCourse": "สมัครอบรม / ขอใบเสนอราคา",

      "detail.badge": "รายละเอียดหลักสูตร",
      "detail.aboutCourse": "เกี่ยวกับหลักสูตร",
      "detail.duration": "ระยะเวลาอบรม",
      "detail.format": "รูปแบบการอบรม",
      "detail.document": "เอกสารที่ได้รับ",
      "detail.certificate": "วุฒิบัตรรับรอง",
      "detail.publicPrice": "ราคา Public",
      "detail.inhouseFormat": "รูปแบบ In-House",
      "detail.legalRef": "กฎหมายและมาตรฐานที่เกี่ยวข้อง",
      "detail.audience": "คุณสมบัติผู้เข้าอบรม",
      "detail.syllabus": "หัวข้อการอบรม (เนื้อหาหลัก)",
      "detail.deliverables": "สิ่งที่ผู้เข้าอบรมจะได้รับ / วัตถุประสงค์",
      "detail.openRounds": "กำหนดการอบรม (Public Training)",
      "detail.noOpenRounds": "ยังไม่มีรอบ Public ที่เปิดรับสมัครขณะนี้ สามารถสอบถามเพื่อขอจัดอบรม In-House ได้ทันที",
      "detail.bookRound": "จองรอบนี้",
      "detail.quoteTitle": "สอบถามค่าลงทะเบียน / ขอใบเสนอราคา",
      "detail.contactStaff": "ติดต่อเจ้าหน้าที่",
      "detail.inhouseEstimate": "In-House: ประเมินราคาตามจำนวนผู้เข้าอบรม",
      "detail.requestQuote": "ขอใบเสนอราคา",
      "detail.registerBtn": "สมัครอบรม",
      "detail.relatedCourses": "หลักสูตรที่เกี่ยวข้อง",
      "detail.openCourseLink": "เปิดลิงก์หน้าเฉพาะหลักสูตรนี้ ↗",

      "reg.title": "สมัครอบรม / ขอใบเสนอราคา",
      "reg.type": "รูปแบบที่สนใจ",
      "reg.typePublic": "Public Training (ส่งพนักงานเข้าอบรม)",
      "reg.typeInhouse": "In-House Training (จัดอบรมภายในองค์กร)",
      "reg.typeOnline": "Online / Zoom Training",
      "reg.seats": "จำนวนผู้เข้าอบรม (ท่าน)",
      "reg.course": "หลักสูตร",
      "reg.schedule": "เลือกรอบอบรมที่ต้องการ (ถ้ามี)",
      "reg.scheduleNone": "-- ยังไม่ระบุรอบ / ให้เจ้าหน้าที่แนะนำ --",
      "reg.fullname": "ชื่อ-นามสกุล ผู้ติดต่อ",
      "reg.fullnamePlaceholder": "เช่น คุณสมชาย ใจดี",
      "reg.company": "ชื่อบริษัท / หน่วยงาน",
      "reg.companyPlaceholder": "เช่น บริษัท ตัวอย่าง จำกัด",
      "reg.phone": "เบอร์โทรศัพท์ติดต่อ",
      "reg.email": "อีเมล",
      "reg.notes": "หมายเหตุเพิ่มเติม (เช่น วันที่สะดวก สถานที่ หรือข้อมูลออกใบกำกับภาษี)",
      "reg.notesPlaceholder": "ระบุรายละเอียดเพิ่มเติม...",
      "reg.submit": "ส่งข้อมูลการลงทะเบียน",

      "receipt.title": "สรุปใบยืนยันคำขอ & ประมาณการค่าใช้จ่าย",
      "receipt.subtitle": "โปรดบันทึกรหัสอ้างอิงหรือสั่งพิมพ์เป็นเอกสารประกอบการขออนุมัติ",
      "receipt.copyRef": "คัดลอกรหัสอ้างอิง",
      "receipt.printBtn": "พิมพ์ใบยืนยัน / ใบเสนอราคาเบื้องต้น",
      "receipt.bookingRefLabel": "รหัสอ้างอิง (Booking Ref)",
      "receipt.dateLabel": "วันที่:",
      "receipt.format": "รูปแบบการอบรม",
      "receipt.seats": "จำนวนผู้เข้าอบรม",
      "receipt.seatsUnit": "{n} ท่าน",
      "receipt.course": "หลักสูตร",
      "receipt.schedule": "รอบอบรม / กำหนดการ",
      "receipt.contactName": "ชื่อผู้ติดต่อ",
      "receipt.company": "บริษัท / หน่วยงาน",
      "receipt.phoneEmail": "เบอร์โทร / อีเมล",
      "receipt.estTotal": "ประมาณการค่าใช้จ่ายเบื้องต้น",
      "receipt.inhouseNote": "เจ้าหน้าที่ประเมินราคาตามจำนวนผู้เข้าอบรมและสถานที่",
      "receipt.defaultRate": "ตามอัตราที่กำหนด",
      "receipt.notes": "หมายเหตุ:",
      "receipt.footnoteDefault": "เจ้าหน้าที่จะติดต่อกลับเพื่อยืนยันที่นั่ง/ออกใบเสนอราคาทางการภายใน 24 ชั่วโมง",
      "receipt.notifyCustomer": "ส่งอีเมลยืนยันไปยังผู้ติดต่อแล้ว",
      "receipt.notifyStaff": "แจ้งเตือนทีมงานฝ่ายอบรมเรียบร้อยแล้ว",

      "auth.title": "บัญชีสมาชิกสถานประกอบการ",
      "auth.subtitle": "สมัครสมาชิกฟรีเพื่อดูผลประเมินกฎหมายฉบับเต็มและบันทึกประวัติของบริษัท",
      "auth.tabRegister": "สมัครสมาชิกใหม่",
      "auth.tabLogin": "เข้าสู่ระบบ",
      "auth.tabForgot": "ลืมรหัสผ่าน",
      "auth.fullname": "ชื่อ-นามสกุล ผู้ติดต่อ",
      "auth.company": "ชื่อบริษัท / โรงงาน / สถานประกอบการ",
      "auth.companyPlaceholder": "เช่น บริษัท ตัวอย่างอุตสาหกรรม จำกัด",
      "auth.phone": "เบอร์โทรศัพท์",
      "auth.emailLogin": "อีเมล (ใช้เข้าสู่ระบบ)",
      "auth.passwordMin": "รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)",
      "auth.passwordPlaceholder": "ตั้งรหัสผ่าน",
      "auth.submitRegister": "สมัครสมาชิกและใช้งานทันที",
      "auth.identifier": "อีเมล หรือ เบอร์โทรศัพท์",
      "auth.password": "รหัสผ่าน",
      "auth.loginPwPlaceholder": "กรอกรหัสผ่าน",
      "auth.submitLogin": "เข้าสู่ระบบ",
      "auth.forgotEmail": "อีเมลที่ใช้สมัครสมาชิก",
      "auth.forgotOtp": "รหัส OTP 6 หลัก (ส่งไปยังอีเมล)",
      "auth.requestOtp": "ขอรหัส OTP",
      "auth.forgotPhone": "เบอร์โทรศัพท์ที่ลงทะเบียนไว้",
      "auth.newPassword": "รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)",
      "auth.newPwPlaceholder": "ตั้งรหัสผ่านใหม่",
      "auth.submitForgot": "ยืนยันตั้งรหัสผ่านใหม่",
      "auth.forgotHintGas": "กรอกอีเมลแล้วกด 'ขอรหัส OTP' ระบบจะส่งรหัส 6 หลักไปยังอีเมลของท่าน",
      "auth.forgotHintLocal": "กรอกอีเมลและเบอร์โทรศัพท์ที่ลงทะเบียนไว้เพื่อยืนยันตัวตนและตั้งรหัสผ่านใหม่",

      "portal.title": "ศูนย์สมาชิกสถานประกอบการ",
      "portal.tabOverview": "ประวัติประเมิน & ลงทะเบียน",
      "portal.tabRoster": "รายชื่อผู้เข้าอบรม & วุฒิบัตร",
      "portal.tabProfile": "ข้อมูลบริษัท & เปลี่ยนรหัสผ่าน",
      "portal.savedAssessments": "ประวัติการประเมินกฎหมายโรงงาน ({n})",
      "portal.noAssessments": "ยังไม่มีประวัติการทำแบบทดสอบโรงงานที่บันทึกไว้",
      "portal.savedRegs": "ประวัติการสมัครอบรม / ขอใบเสนอราคา ({n})",
      "portal.noRegs": "ยังไม่มีประวัติการสมัครอบรมหรือขอใบเสนอราคา",
      "portal.viewFullPrint": "ดูผลเต็ม / พิมพ์",
      "portal.requestQuote": "ขอราคา",
      "portal.viewReceipt": "ดูใบยืนยัน / พิมพ์",
      "portal.totalRoster": "รายชื่อทั้งหมด",
      "portal.passedRoster": "ผ่านอบรม/มีวุฒิบัตร",
      "portal.expiringRoster": "ใกล้หมดอายุ (≤ 60 วัน)",
      "portal.expiredRoster": "หมดอายุ/ต้องทบทวน",
      "portal.peopleUnit": "{n} คน",
      "portal.itemsUnit": "{n} รายการ",
      "portal.addRosterTitle": "ส่งรายชื่อพนักงานเข้าอบรม / บันทึกประวัติ",
      "portal.traineeName": "ชื่อ-นามสกุลผู้เข้าอบรม",
      "portal.empCode": "รหัสพนักงาน / แผนก",
      "portal.trainingDate": "วันที่อบรม",
      "portal.addRosterBtn": "+ เพิ่มรายชื่อผู้เข้าอบรม",
      "portal.noRoster": "ยังไม่มีรายชื่อผู้เข้าอบรมของบริษัท",
      "portal.colTrainee": "ชื่อ-นามสกุล / รหัส",
      "portal.colCourseDate": "หลักสูตร & วันที่อบรม",
      "portal.colAtt": "สถานะอบรม",
      "portal.colCertNo": "เลขที่วุฒิบัตร",
      "portal.colExpiry": "กำหนดทบทวน/หมดอายุ",
      "portal.editProfileTitle": "แก้ไขข้อมูลสถานประกอบการ / ผู้ติดต่อ",
      "portal.emailAccount": "อีเมล (บัญชีเข้าสู่ระบบ)",
      "portal.saveProfileBtn": "บันทึกข้อมูลส่วนตัว",
      "portal.changePwTitle": "เปลี่ยนรหัสผ่านสมาชิก",
      "portal.curPw": "รหัสผ่านปัจจุบัน",
      "portal.newPw": "รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)",
      "portal.updatePwBtn": "อัปเดตรหัสผ่าน",
      "portal.attRegistered": "ลงทะเบียนแล้ว",
      "portal.attAttended": "เข้าอบรมแล้ว",
      "portal.attPassed": "สอบผ่าน / ออกวุฒิบัตร",
      "portal.attFailed": "ไม่ผ่านเกณฑ์",
      "portal.attAbsent": "ขาดอบรม",
      "portal.expNone": "ไม่มีกำหนดหมดอายุ",
      "portal.expExpired": "หมดอายุแล้ว ({n} วัน)",
      "portal.expExpiring": "ใกล้หมดอายุ ({n} วัน)",
      "portal.expValid": "ปกติ (เหลือ {n} วัน)",

      "adminLogin.title": "เข้าสู่ระบบผู้ดูแล (Admin)",
      "adminLogin.hint": "ค่าเริ่มต้นสำหรับทดสอบ: ชื่อผู้ใช้ admin / รหัสผ่าน admin123",
      "adminLogin.username": "ชื่อผู้ใช้",
      "adminLogin.password": "รหัสผ่าน",
      "adminLogin.submit": "เข้าสู่ระบบ",

      "toast.langChanged": "เปลี่ยนภาษาเป็นภาษาไทยแล้ว",
      "toast.loggedOut": "ออกจากระบบเรียบร้อยแล้ว",
      "toast.regSubmitted": "ส่งข้อมูลการลงทะเบียนเรียบร้อยแล้ว เจ้าหน้าที่จะติดต่อกลับโดยเร็ว",
      "toast.regFailed": "ส่งข้อมูลการลงทะเบียนไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
      "toast.contactSent": "ส่งข้อความเรียบร้อยแล้ว เจ้าหน้าที่จะติดต่อกลับโดยเร็วที่สุด",
      "toast.contactFailed": "ส่งข้อความไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
      "toast.quizReset": "รีเซ็ตตัวเลือกแบบทดสอบแล้ว",
      "toast.quizNeedAuth": "กรุณาสมัครสมาชิกหรือเข้าสู่ระบบเพื่อดูผลประเมินฉบับเต็ม",
      "toast.quizSaved": "วิเคราะห์ผลและบันทึกประวัติให้บริษัทของท่านเรียบร้อยแล้ว",
      "toast.quizSaveFailed": "บันทึกผลประเมินไม่สำเร็จ",
      "toast.lineCopied": "คัดลอก LINE ID: {lineId} เรียบร้อยแล้ว",
      "toast.refCopied": "คัดลอกรหัสอ้างอิง {ref} แล้ว",
      "toast.authRegSuccess": "สมัครสมาชิกสำเร็จ! ปลดล็อกผลการประเมินเรียบร้อยแล้ว",
      "toast.authLoginSuccess": "เข้าสู่ระบบเรียบร้อยแล้ว",
      "toast.fbSoon": "กำลังอัปเดตลิงก์เพจ Facebook เร็วๆ นี้",

      "gallery.eyebrow": "ภาพบรรยากาศจริงจากหน้างาน",
      "gallery.title": "ภาพกิจกรรมการอบรมที่ผ่านมา",
      "gallery.subtitle": "ประมวลภาพการฝึกอบรมทั้งภาคทฤษฎีและภาคปฏิบัติ ณ ศูนย์ฝึกอบรมและสถานประกอบการ",
      "gallery.empty": "ยังไม่มีภาพกิจกรรมการอบรมที่จะแสดงในขณะนี้",
      "gallery.play": "▶ เล่นสไลด์",
      "gallery.pause": "⏸ หยุดชั่วคราว",
      "gallery.expand": "⤢ ขยายภาพ",
      "gallery.manage": "⚙ จัดการสไลด์",
      "gallery.photoN": "ภาพที่ {n} จาก {total}",
      "gallery.coursePrefix": "หลักสูตร",
      "gallery.viewCourse": "ดูรายละเอียดหลักสูตร",
      "gallery.enterSite": "เข้าสู่หน้าเว็บไซต์ →",

      "coursePopup.badge": "แนะนำหลักสูตรยอดนิยม",
      "coursePopup.heading": "เลือกหลักสูตรอบรมความปลอดภัยที่ต้องการ",
      "coursePopup.pickerLabel": "กดเลือกคอร์สเรียนที่สนใจ",
      "coursePopup.filterFeatured": "หลักสูตรแนะนำ",
      "coursePopup.filterAll": "ทั้งหมด",
      "coursePopup.registerNow": "สมัครเรียน / ขอใบเสนอราคาคอร์สนี้ →",
      "coursePopup.viewDetail": "ดูรายละเอียด",
      "coursePopup.viewAllSite": "เข้าสู่หน้าเว็บไซต์หลัก →",
      "coursePopup.adminBtn": "⚙ จัดการคอร์ส",
      "floating.fbDefault": "ติดตามเพจ Facebook",
      "toast.assessmentLoaded": "โหลดผลประเมินย้อนหลังเรียบร้อยแล้ว",
      "toast.authRegFailed": "สมัครสมาชิกไม่สำเร็จ",
      "toast.authLoginFailed": "เข้าสู่ระบบไม่สำเร็จ",
      "toast.otpEmailRequired": "กรุณากรอกอีเมลก่อนขอรหัส OTP",
      "toast.otpSent": "ส่งรหัส OTP ไปยังอีเมลของท่านแล้ว",
      "toast.otpSendFailed": "ไม่สามารถส่งรหัส OTP ได้",
      "toast.resetPwSuccess": "ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว สามารถเข้าสู่ระบบได้ทันที",
      "toast.resetPwFailed": "ตั้งรหัสผ่านใหม่ไม่สำเร็จ",
      "toast.rosterAdded": "เพิ่มรายชื่อผู้เข้าอบรมเรียบร้อยแล้ว",
      "toast.rosterFailed": "บันทึกรายชื่อไม่สำเร็จ",
      "toast.profileUpdated": "อัปเดตข้อมูลสมาชิกเรียบร้อยแล้ว",
      "toast.profileFailed": "อัปเดตข้อมูลไม่สำเร็จ",
      "toast.pwChanged": "เปลี่ยนรหัสผ่านเรียบร้อยแล้ว",
      "toast.pwChangeFailed": "เปลี่ยนรหัสผ่านไม่สำเร็จ",
      "gallery.selectSlideAria": "เลือกดูภาพสไลด์",
      "coursePopup.prevAria": "หลักสูตรก่อนหน้า",
      "coursePopup.nextAria": "หลักสูตรถัดไป",

      "instructors.eyebrow": "ทีมวิทยากรผู้เชี่ยวชาญขึ้นทะเบียนถูกต้องตามกฎหมาย",
      "instructors.title": "ประวัติผู้สอนและวิทยากรผู้ทรงคุณวุฒิ",
      "instructors.subtitle": "ทำความรู้จักทีมวิทยากรผู้มีประสบการณ์ตรงในภาคอุตสาหกรรมและขึ้นทะเบียนตามประกาศกรมสวัสดิการฯ",
      "instructors.searchPlaceholder": "ค้นหาชื่อวิทยากร ความเชี่ยวชาญ หรือหลักสูตรที่สอน...",
      "instructors.foundCount": "พบ {n} ท่าน",
      "instructors.noData": "กำลังอัปเดตข้อมูลทีมวิทยากรผู้ทรงคุณวุฒิ",
      "instructors.empty": "ไม่พบข้อมูลผู้สอนที่ตรงกับคำค้นหา",
      "instructors.resetFilter": "แสดงผู้สอนทั้งหมด",
      "instructors.expYears": "ประสบการณ์ {n}+ ปี",
      "instructors.coursesTaught": "หลักสูตรที่สอน",
      "instructors.detailBtn": "ดูประวัติวิทยากร",
      "instructors.bioHeading": "ประวัติและประสบการณ์การทำงาน",
      "instructors.certHeading": "วุฒิบัตร / ใบรับรอง / ทะเบียนวิทยากร",
      "instructors.coursesHeading": "หลักสูตรที่รับผิดชอบสอน",
      "instructors.licenseLabel": "เลขทะเบียน / คุณวุฒิ",
      "instructors.expLabel": "ประสบการณ์",
      "instructors.hidden": "ซ่อนอยู่",
      "instructors.adminEdit": "แก้ไขผู้สอน",

      "seoDir.title": "หลักสูตรอบรมความปลอดภัยในการทำงานทั้งหมด",
      "seoDir.subtitle": "รวมหลักสูตรมาตรฐานกรมสวัสดิการและคุ้มครองแรงงาน (ใบอนุญาต 1301-03-2569-0154, 1302-03-2569-0148) และมาตรฐาน ISO 9001:2015",
      "seoDir.backHome": "กลับหน้าแรกเว็บไซต์",
      "seoDir.allCourses": "หน้ารวมหลักสูตรทั้งหมด"
    },
    en: {
      "nav.home": "Home",
      "nav.about": "About Us",
      "nav.aboutCompany": "Company Profile / About Us",
      "nav.gallery": "Gallery",
      "nav.courses": "Courses",
      "nav.courseCategories": "Course Categories",
      "nav.allCourses": "View All Courses",
      "nav.courseDirectory": "Full Course Directory",
      "nav.schedule": "Schedule",
      "nav.services": "Services",
      "nav.servicesFull": "Corporate Training Services",
      "nav.knowledge": "Knowledge Hub",
      "nav.assessment": "Compliance Quiz",
      "nav.laws": "Safety Laws",
      "nav.lawsFull": "Safety Law Directory",
      "nav.instructors": "Instructors",
      "nav.instructorsFull": "Registered Instructors",
      "nav.projects": "Projects & Clients",
      "nav.projectsFull": "Projects & Clients",
      "nav.contact": "Contact",
      "nav.registerCta": "Register",
      "nav.skipToContent": "Skip to main content",

      "utility.telPrefix": "Tel",
      "utility.register": "Register",
      "utility.memberLogin": "Member Login",
      "utility.myHistory": "My Portal",
      "utility.logout": "Log Out",
      "utility.hello": "Hello,",
      "utility.adminLogin": "Admin The One safety",
      "utility.adminOpen": "Open Admin The One safety",

      "storage.gas": "Google Sheets DB",
      "storage.server": "Server Sync (db.json)",
      "storage.local": "Local Browser Mode",

      "adminBar.title": "Admin Mode",
      "adminBar.hint": "Edit courses, schedules, projects, clients, and website content live.",
      "adminBar.openConsole": "Open Admin Console",
      "adminBar.addCourse": "+ Add Course",
      "adminBar.addGallery": "+ Add Slide",
      "adminBar.logout": "Log Out",
      "ann.tag": "Notice",

      "hero.searchPlaceholder": "Search courses e.g. Safety Officer, Committee, Working at Height, IRATA...",
      "hero.searchBtn": "Search Courses",
      "hero.assessBtn": "Factory Compliance Quiz",
      "hero.viewCourses": "Browse All Courses",
      "hero.requestQuote": "Request Quotation",
      "hero.viewLaws": "Safety Law Directory",
      "hero.upcomingTitle": "Upcoming Training Sessions",
      "hero.viewAll": "View All",
      "hero.noRounds": "No upcoming open sessions at the moment.",
      "hero.seatsLeft": "{n} seats left",
      "hero.bookBtn": "Book",
      "hero.licensesTitle": "Standards & Accreditations",
      "hero.licensesKicker": "Accreditations & Licenses",
      "hero.licensesCount": "{n} Certifications",

      "home.popularTitle": "Popular Training Courses",
      "home.viewDetailsArrow": "View Details ›",
      "home.serviceFormatsTitle": "Training Service Formats",
      "home.scheduleCardTitle": "Public Training Schedule",
      "home.viewAllSchedule": "View Full Schedule ›",
      "home.projectsTitle": "Projects & Experience",
      "home.viewAllProjects": "View All Projects & Clients ›",

      "cta.title": "Interested in Training / Request a Quote",
      "cta.subtitle": "Ready to advise and tailor safety training courses for your organization",
      "cta.callLabel": "Call Us",
      "cta.lineLabel": "LINE Official",
      "cta.quoteBtn": "Request a Quote",

      "about.breadcrumb": "About Us",
      "about.whoHeading": "Who We Are",
      "about.whoSub": "About THE ONE Safety Training",
      "about.visionTitle": "Vision",
      "about.missionTitle": "Mission",
      "about.expertiseHeading": "Our Expertise",
      "about.expertiseSub": "Core Capabilities",
      "about.certsTitle": "Certifications & Standards",
      "about.certsSub": "Official Accreditations",
      "about.whyTitle": "Why Choose Us",
      "about.whySub": "Key Advantages",

      "services.breadcrumb": "Corporate Services",
      "services.heading": "Our Training Services",
      "services.headingSub": "Public • In-House • Online",
      "services.additionalTitle": "Additional Services",
      "services.additionalSub": "Safety Consulting & Support",
      "services.advantagesTitle": "Our Advantages",
      "services.advantagesSub": "Why Organizations Trust Us",
      "services.processTitle": "Service Process",
      "services.processSub": "6-Step Delivery",

      "projects.breadcrumb": "Projects & Clients",
      "projects.samplesHeading": "Training Project Highlights",
      "projects.viewAllPhotos": "View All Photos ›",
      "projects.clientsHeading": "Trusted Industries & Organizations",
      "projects.testimonialsHeading": "Client Testimonials",

      "contact.breadcrumb": "Contact Us",
      "contact.infoHeading": "Contact Information",
      "contact.phoneHeading": "Telephone",
      "contact.emailHeading": "Email",
      "contact.taxTitle": "Corporate Tax Benefit",
      "contact.formTitle": "Send Us a Message",
      "contact.formSubtitle": "Fill in your details for course inquiries, quotations, or corporate training advice",
      "contact.fullName": "Full Name",
      "contact.fullNamePlaceholder": "e.g. Somchai Jaidee",
      "contact.phone": "Phone Number",
      "contact.phonePlaceholder": "08X-XXX-XXXX",
      "contact.email": "Email",
      "contact.emailPlaceholder": "name@company.co.th",
      "contact.company": "Company / Organization",
      "contact.companyPlaceholder": "e.g. Example Industrial Co., Ltd.",
      "contact.course": "Course of Interest",
      "contact.coursePlaceholder": "Select a course",
      "contact.message": "Message / Additional Details",
      "contact.messagePlaceholder": "Specify number of trainees, preferred dates, format, etc.",
      "contact.submit": "Send Message",
      "contact.quickHeading": "Quick Channels",
      "contact.quickScheduleTitle": "View Schedule",
      "contact.quickScheduleSub": "Online registration ›",
      "contact.quickQuoteTitle": "Request a Quote",
      "contact.quickQuoteSub": "For organizations ›",
      "contact.quickConsultTitle": "Training Consultation",
      "contact.quickConsultSub": "In-House Training ›",
      "contact.quickLineTitle": "Ask via LINE",
      "contact.quickLineSub": "LINE @theonesafety ›",
      "contact.lineAddBtn": "Add Friend on LINE ›",
      "contact.lineScanQr": "Scan QR Code to add LINE Official",
      "contact.mapHeading": "Office Location",
      "contact.mapBtn": "Open Map / Directions ›",
      "contact.hoursHeading": "Office Hours",
      "contact.hoursNormal": "Regular Hours",
      "contact.hoursHoliday": "Closed On",

      "courses.breadcrumb": "Courses",
      "courses.categoriesHeading": "Training Course Categories",
      "courses.popularHeading": "Popular Training Courses",
      "courses.viewAllBannerTitle": "Browse All Courses",
      "courses.viewAllBannerSub": "Complete syllabus, duration, statutory references, and official certifications",
      "courses.viewAllBannerBtn": "View All Courses →",
      "courses.popupPromoBtn": "🎬 Course Highlights",
      "courses.certificateReceived": "🏅 Certificate Included",
      "courses.viewDetailArrow": "View Details →",
      "courses.openCoursePage": "Open Course Page ({code}) ↗",
      "courses.courseCountUnit": "{n} courses",
      "courses.title": "Occupational Safety Training Courses",
      "courses.subtitle": "Filter by category, training format, or search by applicable Thai safety regulations.",
      "courses.searchPlaceholder": "Filter course name, code, or regulation...",
      "courses.all": "All",
      "courses.formatAll": "All Formats",
      "courses.formatPublic": "Public Training",
      "courses.formatInhouse": "In-House",
      "courses.formatOnline": "Online / Zoom",
      "courses.foundCount": "{n} courses found",
      "courses.empty": "No courses match your search criteria.",
      "courses.resetFilter": "Reset Filters",
      "courses.featured": "Featured",
      "courses.hidden": "Hidden",
      "courses.nextRound": "Next session: {date} ({province})",
      "courses.durationLabel": "Duration",
      "courses.publicFeeLabel": "Public Fee",
      "courses.contactPrice": "Contact for Pricing",
      "courses.bahtPerPerson": "{price} THB/person",
      "courses.bahtShort": "THB",
      "courses.detailBtn": "Details",
      "courses.registerBtn": "Register",
      "courses.adminEdit": "Edit Course",
      "courses.adminShow": "Show",
      "courses.adminHide": "Hide",

      "schedule.breadcrumb": "Schedule",
      "schedule.title": "Monthly Training Schedule (Public & Online)",
      "schedule.titleAll": "Training Schedule (All Formats)",
      "schedule.titlePublic": "Training Schedule (Public Training)",
      "schedule.titleInhouse": "Training Schedule (In-House Training)",
      "schedule.titleOnline": "Training Schedule (Online Training)",
      "schedule.subtitle": "Check upcoming training dates, venues, and real-time seat availability.",
      "schedule.searchTitle": "Find Training Sessions",
      "schedule.filterCourseLabel": "Course",
      "schedule.filterMonthLabel": "Month",
      "schedule.filterLocationLabel": "Location",
      "schedule.searchBtn": "Search",
      "schedule.allCourses": "All Courses",
      "schedule.allMonths": "All Months",
      "schedule.allLocations": "All Locations / Formats",
      "schedule.tabAll": "All",
      "schedule.tabPublic": "Public Training",
      "schedule.tabInhouse": "In-House Training",
      "schedule.tabOnline": "Online Training",
      "schedule.colNo": "No.",
      "schedule.colDate": "Training Date",
      "schedule.colCourse": "Course",
      "schedule.colDuration": "Duration",
      "schedule.colFormat": "Format",
      "schedule.colLocation": "Venue / Province",
      "schedule.colPrice": "Fee / Person",
      "schedule.colSeats": "Seats Left",
      "schedule.colStatus": "Status",
      "schedule.colAction": "Action",
      "schedule.empty": "No sessions match the selected filters.",
      "schedule.showAll": "Show All Sessions",
      "schedule.seatsUnit": "{left} / {cap} seats",
      "schedule.seatsLeftShort": "{left}/{cap} left",
      "schedule.bookRound": "Book Session",
      "schedule.closedBtn": "Closed",
      "schedule.statusOpen": "Open",
      "schedule.statusAlmostFull": "Almost Full",
      "schedule.statusFull": "Full",
      "schedule.statusClosed": "Closed",
      "schedule.showingRange": "Showing {start} – {end} of {total} sessions",
      "schedule.showingZero": "Showing 0 sessions",
      "schedule.printPdf": "Print / Download Schedule (PDF)",
      "schedule.formatsBandTitle": "Our Training Formats",
      "schedule.formatPublicDesc": "Scheduled open-enrollment classes",
      "schedule.formatInhouseDesc": "Tailored on-site corporate training",
      "schedule.formatOnlineDesc": "Interactive live online sessions",

      "knowledge.breadcrumb": "Knowledge Hub",
      "quiz.eyebrow": "Preliminary Safety Law Compliance Tool",
      "quiz.title": "Factory Compliance Assessment: Applicable Laws, Duties & Training",
      "quiz.subtitle": "Select your business category, workforce size, and workplace hazards to view applicable Thai laws, required actions, inspections, and recommended courses.",
      "quiz.step1": "1. Establishment Profile (for Safety Officer & Committee Calculation per B.E. 2565 Regulation)",
      "quiz.bizLabel": "Business Category (Safety Officer Schedule)",
      "quiz.biz1": "Schedule 1 — Mining, Petroleum, Oil Refining, Hazardous Chemicals (High Risk)",
      "quiz.biz2": "Schedule 2 — Manufacturing, Construction, Transport, Warehouse, Hospital (Medium Risk)",
      "quiz.biz3": "Schedule 3 — Office, Wholesale/Retail, Hotel, General Services",
      "quiz.hcLabel": "Total Number of Employees",
      "quiz.hc1": "1 employee",
      "quiz.hc10": "2 – 19 employees",
      "quiz.hc30": "20 – 49 employees",
      "quiz.hc70": "50 – 99 employees",
      "quiz.hc200": "100 – 499 employees",
      "quiz.hc600": "500+ employees",
      "quiz.step2": "2. Workplace Operations, Machinery & Environment (Select all that apply)",
      "quiz.analyzeBtn": "Analyze Legal Requirements",
      "quiz.resetBtn": "Reset Selection",
      "quiz.gateBadge": "Register to unlock the full compliance report",
      "quiz.gateTitle": "Preliminary analysis ready for {biz} ({hc})",
      "quiz.gateDesc": "Register free in 30 seconds to unlock applicable laws, required actions, training courses, mandatory inspections, and save your company assessment history.",
      "quiz.gateLaws": "Applicable Laws",
      "quiz.gateActions": "Required Actions",
      "quiz.gateCourses": "Recommended Courses",
      "quiz.gateInspections": "Mandatory Inspections",
      "quiz.unlockBtn": "Register Free to View Full Report",
      "quiz.loginUnlockBtn": "Already have an account? Log In",
      "quiz.resTitle": "Factory Safety Compliance Analysis Result",
      "quiz.resSubtitle": "{biz} • Workforce: {hc} • {n} workplace factors selected",
      "quiz.printBtn": "Print / Save PDF",
      "quiz.quoteBtn": "Request Quote from Result",
      "quiz.p1Title": "1. Applicable Safety Laws",
      "quiz.p2Title": "2. Required Compliance Actions",
      "quiz.p3Title": "3. Recommended Training Courses",
      "quiz.p4Title": "4. Mandatory Safety Inspections",
      "quiz.unitLaws": "{n} laws",
      "quiz.unitItems": "{n} items",
      "quiz.unitCourses": "{n} courses",
      "quiz.viewCourse": "View Details",
      "quiz.viewLaw": "View Law",
      "quiz.specialRoleNote": "Statutory position per B.E. 2565 Safety Officer Regulation",
      "quiz.actPositional": "Appoint all supervisors as Supervisor Safety Officers and executives as Management Safety Officers, and train within 120 days of appointment.",
      "quiz.inspPositional": "Maintain Safety Officer registration records and appointment documents for labor inspection.",
      "quiz.actSched3Low": "Schedule 3 establishments with fewer than 20 employees do not require a statutory Safety Officer, but must comply with the OSH Act B.E. 2554.",
      "quiz.actSched1Pro": "Schedule 1 (High Risk): Must appoint at least 1 Professional Safety Officer within 180 days.",
      "quiz.extraSched1Pro": "Appoint a Professional Safety Officer (accredited OSH degree)",
      "quiz.actSched2Tech": "Schedule 2 (20–49 employees): Must appoint at least 1 Technical Safety Officer and complete training within 180 days.",
      "quiz.extraSched2Tech": "Technical Safety Officer Course (Schedule 2, 20–49 employees)",
      "quiz.actSched2TechAdv": "Schedule 2 (50–99 employees): Must appoint at least 1 Advanced Technical Safety Officer and complete training within 180 days.",
      "quiz.extraSched2TechAdv": "Advanced Technical Safety Officer Course (Schedule 2, 50–99 employees)",
      "quiz.actSched2Pro": "Schedule 2 (100+ employees): Must appoint at least 1 Professional Safety Officer.",
      "quiz.extraSched2Pro": "Appoint a Professional Safety Officer (Schedule 2, 100+ employees)",
      "quiz.actKpo": "Establish a Safety Committee (KPO) of at least {n} members (train within 60 days) and hold monthly meetings.",
      "quiz.inspKpo": "Keep monthly Safety Committee meeting minutes and track corrective safety actions.",

      "laws.title": "Occupational Safety Law Directory",
      "laws.subtitle": "Search Thai Safety Acts and Ministerial Regulations with compliance duties, inspections, and linked courses.",
      "laws.searchPlaceholder": "Search law name, year, or keyword e.g. Crane, Committee, Confined Space...",
      "laws.catAll": "All",
      "laws.catJorpor": "Safety Officer / Committee",
      "laws.catHazard": "High-Risk Work",
      "laws.catMachinery": "Machinery / Electrical / Fire",
      "laws.catEnv": "Environment / Chemicals",
      "laws.foundCount": "{n} laws found",
      "laws.empty": "No laws match your search.",
      "laws.showAll": "Show All Laws",
      "laws.actionsHeading": "Employer Compliance Duties:",
      "laws.inspectionsHeading": "Mandatory Inspections & Measurements:",
      "laws.courseChipPrefix": "Course: ",

      "inhouse.eyebrow": "In-House Corporate Training",
      "inhouse.title": "Tailored On-Site Training to Fit Your Operations & Budget",
      "inhouse.li1": "Registered expert instructors delivering training nationwide at your facility",
      "inhouse.li2": "Full practical gear provided (Working at Height, Confined Space, Fire, CPR)",
      "inhouse.li3": "Official certificates and labor-inspection documentation included",
      "inhouse.boxLabel": "Need a quotation within 24 hours?",
      "inhouse.boxPhonePrefix": "Corporate Training:",
      "inhouse.quoteBtn": "Request In-House Quote",

      "footer.aboutHeading": "About Us",
      "footer.aboutCompany": "Company Profile",
      "footer.aboutVision": "Vision & Mission",
      "footer.aboutStandards": "Certifications & Standards",
      "footer.aboutServices": "Corporate Services",
      "footer.aboutProjects": "Projects & Clients",
      "footer.coursesHeading": "Training Courses",
      "footer.courseSup": "Supervisor Safety Officer",
      "footer.courseMgmt": "Management Safety Officer",
      "footer.courseKpo": "Safety Committee (KPO)",
      "footer.courseHeight": "Working at Height / IRATA",
      "footer.courseAll": "All Courses",
      "footer.knowledgeHeading": "Knowledge Hub",
      "footer.knowledgeQuiz": "Compliance Assessment",
      "footer.knowledgeLaws": "Safety Laws & Standards",
      "footer.knowledgeInstructors": "Registered Instructors",
      "footer.knowledgeSchedule": "Monthly Schedule",
      "footer.contactHeading": "Contact Us",
      "footer.onlineHeading": "Online Channels",
      "footer.emailLabel": "Email:",
      "footer.lineLabel": "LINE Official:",
      "footer.irataLabel": "IRATA / Height:",
      "footer.copyrightSuffix": "Occupational Safety Training & Compliance Platform",
      "footer.adminLink": "Admin The One safety",

      "modal.close": "Close",
      "modal.cancel": "Cancel",
      "modal.registerCourse": "Register / Request Quote",

      "detail.badge": "Course Details",
      "detail.aboutCourse": "About This Course",
      "detail.duration": "Duration",
      "detail.format": "Training Format",
      "detail.document": "Credential Awarded",
      "detail.certificate": "Official Certificate",
      "detail.publicPrice": "Public Fee",
      "detail.inhouseFormat": "In-House Option",
      "detail.legalRef": "Legal & Standard Reference",
      "detail.audience": "Target Audience",
      "detail.syllabus": "Course Syllabus",
      "detail.deliverables": "What Trainees Receive & Objectives",
      "detail.openRounds": "Public Training Schedule",
      "detail.noOpenRounds": "No public sessions currently open. Contact us anytime for an In-House session.",
      "detail.bookRound": "Book This Session",
      "detail.quoteTitle": "Tuition & Quotation Inquiry",
      "detail.contactStaff": "Contact Staff",
      "detail.inhouseEstimate": "In-House: Quoted based on group size & venue",
      "detail.requestQuote": "Request Quote",
      "detail.registerBtn": "Register Now",
      "detail.relatedCourses": "Related Courses",
      "detail.openCourseLink": "Open Standalone Course Page ↗",

      "reg.title": "Course Registration / Quotation Request",
      "reg.type": "Training Format",
      "reg.typePublic": "Public Training (Individual / Group Seats)",
      "reg.typeInhouse": "In-House Training (On-site for Organization)",
      "reg.typeOnline": "Online / Zoom Training",
      "reg.seats": "Number of Trainees",
      "reg.course": "Course",
      "reg.schedule": "Preferred Session (Optional)",
      "reg.scheduleNone": "-- Undecided / Let coordinator recommend --",
      "reg.fullname": "Contact Full Name",
      "reg.fullnamePlaceholder": "e.g. Somchai Jaidee",
      "reg.company": "Company / Organization",
      "reg.companyPlaceholder": "e.g. Example Co., Ltd.",
      "reg.phone": "Phone Number",
      "reg.email": "Email",
      "reg.notes": "Additional Notes (preferred dates, venue, or tax invoice details)",
      "reg.notesPlaceholder": "Enter additional requirements...",
      "reg.submit": "Submit Registration",

      "receipt.title": "Booking Confirmation & Cost Estimate",
      "receipt.subtitle": "Save your booking reference or print this summary for internal approval",
      "receipt.copyRef": "Copy Booking Ref",
      "receipt.printBtn": "Print Confirmation / Estimate",
      "receipt.bookingRefLabel": "Booking Reference",
      "receipt.dateLabel": "Date:",
      "receipt.format": "Training Format",
      "receipt.seats": "Number of Trainees",
      "receipt.seatsUnit": "{n} person(s)",
      "receipt.course": "Course",
      "receipt.schedule": "Selected Session",
      "receipt.contactName": "Contact Person",
      "receipt.company": "Company / Organization",
      "receipt.phoneEmail": "Phone / Email",
      "receipt.estTotal": "Estimated Tuition",
      "receipt.inhouseNote": "Quoted by coordinator based on group size and location",
      "receipt.defaultRate": "As applicable",
      "receipt.notes": "Notes:",
      "receipt.footnoteDefault": "Our training coordinator will contact you within 24 hours to confirm seats or issue an official quotation.",
      "receipt.notifyCustomer": "Confirmation email sent to contact person",
      "receipt.notifyStaff": "Training team notified",

      "auth.title": "Company Member Account",
      "auth.subtitle": "Register free to unlock full compliance reports and save company training records.",
      "auth.tabRegister": "Register",
      "auth.tabLogin": "Log In",
      "auth.tabForgot": "Forgot Password",
      "auth.fullname": "Contact Full Name",
      "auth.company": "Company / Factory Name",
      "auth.companyPlaceholder": "e.g. Example Industrial Co., Ltd.",
      "auth.phone": "Phone Number",
      "auth.emailLogin": "Email (Login ID)",
      "auth.passwordMin": "Password (min. 6 characters)",
      "auth.passwordPlaceholder": "Create password",
      "auth.submitRegister": "Register & Continue",
      "auth.identifier": "Email or Phone Number",
      "auth.password": "Password",
      "auth.loginPwPlaceholder": "Enter password",
      "auth.submitLogin": "Log In",
      "auth.forgotEmail": "Registered Email",
      "auth.forgotOtp": "6-Digit OTP (Sent via Email)",
      "auth.requestOtp": "Request OTP",
      "auth.forgotPhone": "Registered Phone Number",
      "auth.newPassword": "New Password (min. 6 characters)",
      "auth.newPwPlaceholder": "Enter new password",
      "auth.submitForgot": "Confirm Password Reset",
      "auth.forgotHintGas": "Enter your email and click 'Request OTP' to receive a 6-digit verification code.",
      "auth.forgotHintLocal": "Enter your registered email and phone number to verify identity and reset your password.",

      "portal.title": "Company Member Portal",
      "portal.tabOverview": "Assessments & Bookings",
      "portal.tabRoster": "Trainee Roster & Certificates",
      "portal.tabProfile": "Company Profile & Password",
      "portal.savedAssessments": "Saved Compliance Assessments ({n})",
      "portal.noAssessments": "No saved factory compliance assessments yet.",
      "portal.savedRegs": "Training Registrations & Quotations ({n})",
      "portal.noRegs": "No training registrations or quote requests yet.",
      "portal.viewFullPrint": "View / Print",
      "portal.requestQuote": "Request Quote",
      "portal.viewReceipt": "View Receipt / Print",
      "portal.totalRoster": "Total Trainees",
      "portal.passedRoster": "Passed / Certified",
      "portal.expiringRoster": "Expiring Soon (≤ 60d)",
      "portal.expiredRoster": "Expired / Refresher Due",
      "portal.peopleUnit": "{n} trainees",
      "portal.itemsUnit": "{n} items",
      "portal.addRosterTitle": "Add Trainee / Record Training History",
      "portal.traineeName": "Trainee Full Name",
      "portal.empCode": "Employee ID / Dept",
      "portal.trainingDate": "Training Date",
      "portal.addRosterBtn": "+ Add Trainee",
      "portal.noRoster": "No trainee records for your company yet.",
      "portal.colTrainee": "Name / ID",
      "portal.colCourseDate": "Course & Date",
      "portal.colAtt": "Status",
      "portal.colCertNo": "Certificate No.",
      "portal.colExpiry": "Refresher / Expiry",
      "portal.editProfileTitle": "Edit Company / Contact Information",
      "portal.emailAccount": "Email (Login ID)",
      "portal.saveProfileBtn": "Save Profile",
      "portal.changePwTitle": "Change Member Password",
      "portal.curPw": "Current Password",
      "portal.newPw": "New Password (min. 6 chars)",
      "portal.updatePwBtn": "Update Password",
      "portal.attRegistered": "Registered",
      "portal.attAttended": "Attended",
      "portal.attPassed": "Passed / Certified",
      "portal.attFailed": "Did Not Pass",
      "portal.attAbsent": "Absent",
      "portal.expNone": "No expiry",
      "portal.expExpired": "Expired ({n} days ago)",
      "portal.expExpiring": "Expiring in {n} days",
      "portal.expValid": "Valid ({n} days left)",

      "adminLogin.title": "Admin The One safety Login",
      "adminLogin.hint": "Default demo credentials: username admin / password admin123",
      "adminLogin.username": "Username",
      "adminLogin.password": "Password",
      "adminLogin.submit": "Log In",

      "toast.langChanged": "Language switched to English",
      "toast.loggedOut": "Logged out successfully",
      "toast.regSubmitted": "Registration submitted successfully. Our team will contact you shortly.",
      "toast.regFailed": "Failed to submit registration. Please try again.",
      "toast.contactSent": "Message sent successfully. Our team will reply shortly.",
      "toast.contactFailed": "Failed to send message. Please try again.",
      "toast.quizReset": "Quiz selections reset",
      "toast.quizNeedAuth": "Please register or log in to view the full assessment report.",
      "toast.quizSaved": "Assessment analyzed and saved to your company portal.",
      "toast.quizSaveFailed": "Failed to save assessment",
      "toast.lineCopied": "Copied LINE ID: {lineId}",
      "toast.refCopied": "Copied booking reference {ref}",
      "toast.authRegSuccess": "Registration successful! Full compliance report unlocked.",
      "toast.authLoginSuccess": "Logged in successfully",
      "toast.fbSoon": "Facebook page link will be updated soon",

      "gallery.eyebrow": "On-Site & Center Highlights",
      "gallery.title": "Past Training Photo Gallery",
      "gallery.subtitle": "Highlights from both classroom theory and practical hands-on safety training sessions.",
      "gallery.empty": "No training photos available to display yet.",
      "gallery.play": "▶ Play",
      "gallery.pause": "⏸ Pause",
      "gallery.expand": "⤢ Expand",
      "gallery.manage": "⚙ Manage Slides",
      "gallery.photoN": "Photo {n} of {total}",
      "gallery.coursePrefix": "Course",
      "gallery.viewCourse": "View Course Details",
      "gallery.enterSite": "Enter Website →",

      "coursePopup.badge": "Featured Safety Courses",
      "coursePopup.heading": "Choose Your Safety Training Course",
      "coursePopup.pickerLabel": "Select a course below",
      "coursePopup.filterFeatured": "Featured",
      "coursePopup.filterAll": "All Courses",
      "coursePopup.registerNow": "Register / Quote This Course →",
      "coursePopup.viewDetail": "Course Details",
      "coursePopup.viewAllSite": "Enter Website →",
      "coursePopup.adminBtn": "⚙ Manage Courses",
      "floating.fbDefault": "Follow Facebook Page",
      "toast.assessmentLoaded": "Loaded saved assessment results",
      "toast.authRegFailed": "Registration failed",
      "toast.authLoginFailed": "Sign in failed",
      "toast.otpEmailRequired": "Please enter your email before requesting an OTP code",
      "toast.otpSent": "OTP code has been sent to your email",
      "toast.otpSendFailed": "Unable to send OTP code",
      "toast.resetPwSuccess": "Password updated. You can now sign in.",
      "toast.resetPwFailed": "Password reset failed",
      "toast.rosterAdded": "Trainee added to roster",
      "toast.rosterFailed": "Failed to save trainee entry",
      "toast.profileUpdated": "Member profile updated",
      "toast.profileFailed": "Failed to update profile",
      "toast.pwChanged": "Password changed successfully",
      "toast.pwChangeFailed": "Failed to change password",
      "gallery.selectSlideAria": "Select training slide",
      "coursePopup.prevAria": "Previous course",
      "coursePopup.nextAria": "Next course",

      "instructors.eyebrow": "Officially Registered & Industry-Certified Trainers",
      "instructors.title": "Instructor & Trainer Profiles",
      "instructors.subtitle": "Meet our registered safety instructors with real industrial experience and accredited certifications.",
      "instructors.searchPlaceholder": "Search instructor name, specialty, or license...",
      "instructors.foundCount": "{n} instructors",
      "instructors.noData": "Instructor profiles are currently being updated.",
      "instructors.empty": "No instructors match your search criteria.",
      "instructors.resetFilter": "Show All Instructors",
      "instructors.expYears": "{n}+ yrs experience",
      "instructors.coursesTaught": "Courses Taught",
      "instructors.detailBtn": "View Profile",
      "instructors.bioHeading": "Biography & Industrial Experience",
      "instructors.certHeading": "Certifications & Accreditations",
      "instructors.coursesHeading": "Assigned Training Courses",
      "instructors.licenseLabel": "Registration / License",
      "instructors.expLabel": "Experience",
      "instructors.hidden": "Hidden",
      "instructors.adminEdit": "Edit Instructor",

      "seoDir.title": "All Occupational Safety Training Courses",
      "seoDir.subtitle": "Licensed by the Thai Department of Labour Protection and Welfare (1301-03-2569-0154, 1302-03-2569-0148) & ISO 9001:2015 certified.",
      "seoDir.backHome": "Back to Home",
      "seoDir.allCourses": "All Courses Directory"
    },
    zh: {
      "nav.home": "首页",
      "nav.about": "关于我们",
      "nav.aboutCompany": "公司简介 / 关于我们",
      "nav.gallery": "培训相册",
      "nav.courses": "培训课程",
      "nav.courseCategories": "课程分类总览",
      "nav.allCourses": "查看全部课程",
      "nav.courseDirectory": "全部课程目录索引",
      "nav.schedule": "培训日程",
      "nav.services": "企业内训",
      "nav.servicesFull": "企业定制培训服务",
      "nav.knowledge": "安全知识库",
      "nav.assessment": "法规合规评估",
      "nav.laws": "安全法规库",
      "nav.lawsFull": "职业安全法规检索",
      "nav.instructors": "讲师团队",
      "nav.instructorsFull": "资深注册讲师团队",
      "nav.projects": "案例与客户",
      "nav.projectsFull": "培训案例与合作客户",
      "nav.contact": "联系我们",
      "nav.registerCta": "立即报名",
      "nav.skipToContent": "跳至正文内容",

      "utility.telPrefix": "电话",
      "utility.register": "会员注册",
      "utility.memberLogin": "会员登录",
      "utility.myHistory": "我的记录",
      "utility.logout": "退出登录",
      "utility.hello": "您好，",
      "utility.adminLogin": "管理员登录",
      "utility.adminOpen": "打开管理后台",

      "storage.gas": "Google Sheets 云端库",
      "storage.server": "本地服务器同步 (db.json)",
      "storage.local": "本地浏览器模式",

      "adminBar.title": "管理员模式 (Admin Mode)",
      "adminBar.hint": "可直接在线编辑课程、排期、案例、客户及网页内容",
      "adminBar.openConsole": "打开管理控制台 (Admin Console)",
      "adminBar.addCourse": "+ 新增课程",
      "adminBar.addGallery": "+ 新增轮播图",
      "adminBar.logout": "退出管理",
      "ann.tag": "公告",

      "hero.searchPlaceholder": "搜索课程，如：安全员、安全委员会、高空作业、IRATA、受限空间...",
      "hero.searchBtn": "搜索课程",
      "hero.assessBtn": "工厂法规合规评估",
      "hero.viewCourses": "查看培训课程",
      "hero.requestQuote": "索取报价单",
      "hero.viewLaws": "安全法规库",
      "hero.upcomingTitle": "近期开班日程",
      "hero.viewAll": "查看全部",
      "hero.noRounds": "暂无近期公开开班日程",
      "hero.seatsLeft": "剩余 {n} 个名额",
      "hero.bookBtn": "预约",
      "hero.licensesTitle": "资质许可与国际认证",
      "hero.licensesKicker": "培训资质与国际认证",
      "hero.licensesCount": "共 {n} 项认证",

      "home.popularTitle": "热门职业安全课程",
      "home.viewDetailsArrow": "查看详情 ›",
      "home.serviceFormatsTitle": "培训服务模式",
      "home.scheduleCardTitle": "近期开班日程（公开课）",
      "home.viewAllSchedule": "查看完整培训日程 ›",
      "home.projectsTitle": "培训实绩与经验",
      "home.viewAllProjects": "查看全部案例与客户 ›",

      "cta.title": "咨询培训 / 索取正式报价单",
      "cta.subtitle": "我们很乐意为贵司提供专业咨询与定制化企业安全培训方案",
      "cta.callLabel": "咨询热线",
      "cta.lineLabel": "LINE 官方账号",
      "cta.quoteBtn": "索取报价单",

      "about.breadcrumb": "关于我们",
      "about.whoHeading": "关于我们",
      "about.whoSub": "Who We Are",
      "about.visionTitle": "企业愿景 (Vision)",
      "about.missionTitle": "企业使命 (Mission)",
      "about.expertiseHeading": "我们的核心专长",
      "about.expertiseSub": "(Our Expertise)",
      "about.certsTitle": "资质许可与认证标准",
      "about.certsSub": "Certifications & Standards",
      "about.whyTitle": "为何选择我们",
      "about.whySub": "Why Choose Us",

      "services.breadcrumb": "企业内训",
      "services.heading": "我们的培训服务模式",
      "services.headingSub": "(Our Services)",
      "services.additionalTitle": "增值与配套服务",
      "services.additionalSub": "Additional Services",
      "services.advantagesTitle": "我们的服务优势",
      "services.advantagesSub": "Our Advantages",
      "services.processTitle": "企业培训服务流程",
      "services.processSub": "Service Process",

      "projects.breadcrumb": "案例与客户",
      "projects.samplesHeading": "培训项目案例精选",
      "projects.viewAllPhotos": "查看全部现场相册 ›",
      "projects.clientsHeading": "信赖我们的行业与企业客户",
      "projects.testimonialsHeading": "客户真实评价",

      "contact.breadcrumb": "联系我们",
      "contact.infoHeading": "联系方式",
      "contact.phoneHeading": "联系电话",
      "contact.emailHeading": "电子邮箱",
      "contact.taxTitle": "企业税务抵扣权益",
      "contact.formTitle": "在线留言咨询",
      "contact.formSubtitle": "填写您的需求，获取课程详情、正式报价或企业内训建议",
      "contact.fullName": "联系人姓名",
      "contact.fullNamePlaceholder": "例如：张先生 / Ms. Li",
      "contact.phone": "联系电话",
      "contact.phonePlaceholder": "08X-XXX-XXXX",
      "contact.email": "电子邮箱",
      "contact.emailPlaceholder": "name@company.co.th",
      "contact.company": "公司 / 单位名称",
      "contact.companyPlaceholder": "例如：示例工业有限公司",
      "contact.course": "意向培训课程",
      "contact.coursePlaceholder": "请选择培训课程",
      "contact.message": "咨询内容 / 补充说明",
      "contact.messagePlaceholder": "请说明您的需求（如参训人数、期望日期、培训方式等）",
      "contact.submit": "发送留言",
      "contact.quickHeading": "快捷联系通道",
      "contact.quickScheduleTitle": "查看开班日程",
      "contact.quickScheduleSub": "支持在线报名 ›",
      "contact.quickQuoteTitle": "索取报价单",
      "contact.quickQuoteSub": "企业专属方案 ›",
      "contact.quickConsultTitle": "内训方案咨询",
      "contact.quickConsultSub": "企业定制内训 ›",
      "contact.quickLineTitle": "在线咨询",
      "contact.quickLineSub": "LINE @theonesafety ›",
      "contact.lineAddBtn": "添加 LINE 好友 ›",
      "contact.lineScanQr": "扫码添加 LINE 官方账号",
      "contact.mapHeading": "公司地址与地图",
      "contact.mapBtn": "查看地图 / 导航路线 ›",
      "contact.hoursHeading": "营业时间",
      "contact.hoursNormal": "常规办公时间",
      "contact.hoursHoliday": "休息日",

      "courses.breadcrumb": "培训课程",
      "courses.categoriesHeading": "培训课程分类",
      "courses.popularHeading": "最受欢迎的培训课程",
      "courses.viewAllBannerTitle": "浏览全部培训课程",
      "courses.viewAllBannerSub": "包含完整课程大纲、学时安排、泰国法规依据与结业证书信息",
      "courses.viewAllBannerBtn": "查看全部课程 →",
      "courses.popupPromoBtn": "🎬 课程精选轮播",
      "courses.certificateReceived": "🏅 颁发官方证书",
      "courses.viewDetailArrow": "查看详情 →",
      "courses.openCoursePage": "打开课程独立页 ({code}) ↗",
      "courses.courseCountUnit": "{n} 门课程",
      "courses.title": "职业安全培训课程总览",
      "courses.subtitle": "按课程分类、培训方式筛选，或按相关泰国安全法规搜索",
      "courses.searchPlaceholder": "筛选课程名称、编号或法规...",
      "courses.all": "全部",
      "courses.formatAll": "全部形式",
      "courses.formatPublic": "Public 公开课",
      "courses.formatInhouse": "In-House 企业内训",
      "courses.formatOnline": "Online / Zoom",
      "courses.foundCount": "共找到 {n} 门课程",
      "courses.empty": "未找到符合条件的课程",
      "courses.resetFilter": "重置所有筛选",
      "courses.featured": "推荐",
      "courses.hidden": "已隐藏",
      "courses.nextRound": "最近开班：{date}（{province}）",
      "courses.durationLabel": "培训时长",
      "courses.publicFeeLabel": "公开课费用",
      "courses.contactPrice": "联系咨询报价",
      "courses.bahtPerPerson": "{price} 泰铢/人",
      "courses.bahtShort": "泰铢",
      "courses.detailBtn": "课程详情",
      "courses.registerBtn": "立即报名",
      "courses.adminEdit": "编辑课程",
      "courses.adminShow": "显示",
      "courses.adminHide": "隐藏",

      "schedule.breadcrumb": "培训日程",
      "schedule.title": "月度开班日程（公开课 & 线上课）",
      "schedule.titleAll": "培训开班日程（全部形式）",
      "schedule.titlePublic": "培训开班日程（Public 公开课）",
      "schedule.titleInhouse": "培训开班日程（In-House 企业内训）",
      "schedule.titleOnline": "培训开班日程（Online 线上课）",
      "schedule.subtitle": "实时查看开班日期、培训地点与剩余名额",
      "schedule.searchTitle": "筛选培训班期",
      "schedule.filterCourseLabel": "选择课程",
      "schedule.filterMonthLabel": "选择月份",
      "schedule.filterLocationLabel": "选择地点",
      "schedule.searchBtn": "查询",
      "schedule.allCourses": "全部课程",
      "schedule.allMonths": "全部月份",
      "schedule.allLocations": "全部地点 / 形式",
      "schedule.tabAll": "全部",
      "schedule.tabPublic": "公开课 (Public)",
      "schedule.tabInhouse": "企业内训 (In-House)",
      "schedule.tabOnline": "线上直播 (Online)",
      "schedule.colNo": "序号",
      "schedule.colDate": "培训日期",
      "schedule.colCourse": "课程名称",
      "schedule.colDuration": "时长",
      "schedule.colFormat": "形式",
      "schedule.colLocation": "地点 / 省份",
      "schedule.colPrice": "费用/人",
      "schedule.colSeats": "剩余名额",
      "schedule.colStatus": "状态",
      "schedule.colAction": "操作",
      "schedule.empty": "未找到符合条件的开班日程",
      "schedule.showAll": "显示全部日程",
      "schedule.seatsUnit": "{left} / {cap} 名额",
      "schedule.seatsLeftShort": "余 {left}/{cap}",
      "schedule.bookRound": "预约本班",
      "schedule.closedBtn": "已截止",
      "schedule.statusOpen": "开放报名",
      "schedule.statusAlmostFull": "即将满员",
      "schedule.statusFull": "已满员",
      "schedule.statusClosed": "已关闭",
      "schedule.showingRange": "显示第 {start} – {end} 条，共 {total} 条",
      "schedule.showingZero": "共 0 条日程",
      "schedule.printPdf": "打印 / 导出培训日程 (PDF)",
      "schedule.formatsBandTitle": "我们的培训模式",
      "schedule.formatPublicDesc": "按月度排期开班，个人及团队均可报名",
      "schedule.formatInhouseDesc": "讲师上门授课，按企业工况量身定制",
      "schedule.formatOnlineDesc": "Zoom 实时互动教学，随时随地参训",

      "knowledge.breadcrumb": "安全知识库",
      "quiz.eyebrow": "泰国安全法规初步合规评估工具",
      "quiz.title": "工厂安全合规自测：适用哪些法规？需要办理与培训什么？",
      "quiz.subtitle": "选择企业行业类别、员工人数及厂区作业风险，即时生成适用法规、合规事项、推荐课程及安全检测清单",
      "quiz.step1": "1. 企业基本信息（依据佛历2565年安全员及安全委员会部级法规计算）",
      "quiz.bizLabel": "行业类别（法定安全员分类表）",
      "quiz.biz1": "第一类 — 矿业、石油、炼油、危险化学品生产（高风险）",
      "quiz.biz2": "第二类 — 制造工厂、建筑、运输、仓储、医院（中等风险）",
      "quiz.biz3": "第三类 — 办公室、批发零售、酒店、一般服务业",
      "quiz.hcLabel": "企业员工总人数",
      "quiz.hc1": "1 人",
      "quiz.hc10": "2 – 19 人",
      "quiz.hc30": "20 – 49 人",
      "quiz.hc70": "50 – 99 人",
      "quiz.hc200": "100 – 499 人",
      "quiz.hc600": "500 人及以上",
      "quiz.step2": "2. 厂区作业、机械设备及作业环境（可多选）",
      "quiz.analyzeBtn": "分析适用法规与培训方案",
      "quiz.resetBtn": "重置选项",
      "quiz.gateBadge": "注册会员即可查看完整合规评估报告",
      "quiz.gateTitle": "已完成 {biz}（{hc}）的初步法规评估",
      "quiz.gateDesc": "30秒免费注册会员，即可解锁完整适用法规、合规整改清单、必修培训课程、法定安全检测项目并保存企业评估档案。",
      "quiz.gateLaws": "适用法规",
      "quiz.gateActions": "合规事项",
      "quiz.gateCourses": "必修/推荐课程",
      "quiz.gateInspections": "法定安全检测",
      "quiz.unlockBtn": "免费注册并立即查看完整报告",
      "quiz.loginUnlockBtn": "已有账号？立即登录",
      "quiz.resTitle": "工厂安全法规合规分析报告",
      "quiz.resSubtitle": "{biz} • 员工规模：{hc} • 已选作业因素：{n} 项",
      "quiz.printBtn": "打印 / 保存 PDF",
      "quiz.quoteBtn": "按此结果索取内训报价",
      "quiz.p1Title": "1. 适用的安全法律法规",
      "quiz.p2Title": "2. 企业须执行的合规事项",
      "quiz.p3Title": "3. 推荐参加的培训课程",
      "quiz.p4Title": "4. 法定安全检测与验收项目",
      "quiz.unitLaws": "{n} 项法规",
      "quiz.unitItems": "{n} 项",
      "quiz.unitCourses": "{n} 门课程",
      "quiz.viewCourse": "查看详情",
      "quiz.viewLaw": "查看法规",
      "quiz.specialRoleNote": "依据佛历2565年安全员部级法规规定的专职岗位",
      "quiz.actPositional": "须任命全部主管为“主管级安全员”、全部管理层为“管理层安全员”，并于任命之日起 120 日内完成法定培训。",
      "quiz.inspPositional": "妥善保存安全员注册备案与任命文件，以备泰国劳工部官员核查。",
      "quiz.actSched3Low": "第三类行业员工少于 20 人时暂无需任命法定安全员，但仍须依照佛历2554年《职业安全法》落实安全管理。",
      "quiz.actSched1Pro": "第一类（高风险）：须于 180 日内配备至少 1 名“专业级安全员（Professional Safety Officer）”。",
      "quiz.extraSched1Pro": "聘任/委派专业级安全员（须具备职业健康与安全法定学历资质）",
      "quiz.actSched2Tech": "第二类（20–49 人）：须配备至少 1 名“技术级安全员”，并于 180 日内完成法定培训。",
      "quiz.extraSched2Tech": "技术级安全员培训课程（适用于第二类 20–49 人企业）",
      "quiz.actSched2TechAdv": "第二类（50–99 人）：须配备至少 1 名“高级技术级安全员”，并于 180 日内完成法定培训。",
      "quiz.extraSched2TechAdv": "高级技术级安全员培训课程（适用于第二类 50–99 人企业）",
      "quiz.actSched2Pro": "第二类（100 人及以上）：须配备至少 1 名“专业级安全员”。",
      "quiz.extraSched2Pro": "聘任/委派专业级安全员（适用于第二类 100 人以上企业）",
      "quiz.actKpo": "须成立不少于 {n} 人的“职业安全卫生与环境委员会（KPO）”（60 日内完成培训），并每月至少召开 1 次会议。",
      "quiz.inspKpo": "留存 KPO 月度会议纪要并持续跟踪安全隐患整改落实情况。",

      "laws.title": "职业安全法规检索库",
      "laws.subtitle": "检索泰国《职业安全法》及相关部级法规、合规要求、检测项目与对应课程",
      "laws.searchPlaceholder": "搜索法规名称、年份或关键词，如：起重机、安全委员会、受限空间...",
      "laws.catAll": "全部",
      "laws.catJorpor": "安全员 / 委员会",
      "laws.catHazard": "高危特种作业",
      "laws.catMachinery": "机械 / 电气 / 消防",
      "laws.catEnv": "作业环境 / 化学品",
      "laws.foundCount": "共 {n} 项法规",
      "laws.empty": "未找到匹配的法规",
      "laws.showAll": "显示全部法规",
      "laws.actionsHeading": "企业必须执行的合规事项：",
      "laws.inspectionsHeading": "相关安全检查与环境检测：",
      "laws.courseChipPrefix": "课程：",

      "inhouse.eyebrow": "企业定制内训服务（In-House Training）",
      "inhouse.title": "为贵司量身定制厂内培训，节省预算并贴合现场工况",
      "inhouse.li1": "持证注册安全专家讲师全国上门授课",
      "inhouse.li2": "全套实操装备随行（高空作业、受限空间、消防灭火、CPR）",
      "inhouse.li3": "提供合规结业证书及劳工检查全套存档文件",
      "inhouse.boxLabel": "需要 24 小时内获取正式报价单？",
      "inhouse.boxPhonePrefix": "企业内训专线：",
      "inhouse.quoteBtn": "索取企业内训报价",

      "footer.aboutHeading": "关于我们",
      "footer.aboutCompany": "公司简介",
      "footer.aboutVision": "愿景与使命",
      "footer.aboutStandards": "资质与认证标准",
      "footer.aboutServices": "企业定制服务",
      "footer.aboutProjects": "项目案例与客户",
      "footer.coursesHeading": "培训课程",
      "footer.courseSup": "主管级安全员",
      "footer.courseMgmt": "管理层安全员",
      "footer.courseKpo": "安全委员会 (KPO)",
      "footer.courseHeight": "高空作业 / IRATA",
      "footer.courseAll": "其他全部课程",
      "footer.knowledgeHeading": "安全知识库",
      "footer.knowledgeQuiz": "工厂法规合规评估",
      "footer.knowledgeLaws": "法律法规与标准",
      "footer.knowledgeInstructors": "资深讲师团队",
      "footer.knowledgeSchedule": "月度培训日程",
      "footer.contactHeading": "联系我们",
      "footer.onlineHeading": "在线渠道",
      "footer.emailLabel": "电子邮箱：",
      "footer.lineLabel": "LINE 官方账号：",
      "footer.irataLabel": "IRATA / 高空专线：",
      "footer.copyrightSuffix": "职业安全培训与合规管理系统",
      "footer.adminLink": "管理员入口",

      "modal.close": "关闭",
      "modal.cancel": "取消",
      "modal.registerCourse": "报名培训 / 索取报价",

      "detail.badge": "课程详情",
      "detail.aboutCourse": "课程简介",
      "detail.duration": "培训时长",
      "detail.format": "培训形式",
      "detail.document": "颁发证书",
      "detail.certificate": "法定/权威结业证书",
      "detail.publicPrice": "公开课费用",
      "detail.inhouseFormat": "企业内训方案",
      "detail.legalRef": "法规 / 标准依据",
      "detail.audience": "培训对象 / 资质要求",
      "detail.syllabus": "课程大纲（核心内容）",
      "detail.deliverables": "学员获颁资料与培训目标",
      "detail.openRounds": "近期开放报名的班期（Public）",
      "detail.noOpenRounds": "暂无近期公开课班期，欢迎随时咨询企业定制内训（In-House）。",
      "detail.bookRound": "预约本班期",
      "detail.quoteTitle": "费用咨询 / 索取正式报价",
      "detail.contactStaff": "联系课程顾问",
      "detail.inhouseEstimate": "企业内训：根据参训人数与地点定制报价",
      "detail.requestQuote": "索取报价单",
      "detail.registerBtn": "立即报名",
      "detail.relatedCourses": "相关推荐课程",
      "detail.openCourseLink": "打开本课程独立页面 ↗",

      "reg.title": "课程报名 / 索取报价",
      "reg.type": "培训形式",
      "reg.typePublic": "Public Training（选派员工参加公开课）",
      "reg.typeInhouse": "In-House Training（企业定制内训）",
      "reg.typeOnline": "Online / Zoom 线上培训",
      "reg.seats": "参训人数",
      "reg.course": "培训课程",
      "reg.schedule": "选择期望班期（可选）",
      "reg.scheduleNone": "-- 暂未确定 / 由专员推荐 --",
      "reg.fullname": "联系人姓名",
      "reg.fullnamePlaceholder": "例如：张先生",
      "reg.company": "公司 / 单位名称",
      "reg.companyPlaceholder": "例如：示例有限公司",
      "reg.phone": "联系电话",
      "reg.email": "电子邮箱",
      "reg.notes": "备注说明（如期望日期、地点或税务发票抬头信息）",
      "reg.notesPlaceholder": "请填写补充说明...",
      "reg.submit": "提交报名信息",

      "receipt.title": "预约确认单 & 费用预估摘要",
      "receipt.subtitle": "请保存预约编号或打印此页面作为内部审批凭据",
      "receipt.copyRef": "复制预约编号",
      "receipt.printBtn": "打印确认单 / 预估报价",
      "receipt.bookingRefLabel": "预约编号 (Booking Ref)",
      "receipt.dateLabel": "提交日期：",
      "receipt.format": "培训形式",
      "receipt.seats": "参训人数",
      "receipt.seatsUnit": "{n} 人",
      "receipt.course": "培训课程",
      "receipt.schedule": "预约班期",
      "receipt.contactName": "联系人",
      "receipt.company": "公司 / 单位",
      "receipt.phoneEmail": "电话 / 邮箱",
      "receipt.estTotal": "初步费用预估",
      "receipt.inhouseNote": "顾问将依据参训人数及地点出具正式报价",
      "receipt.defaultRate": "按标准费率",
      "receipt.notes": "备注：",
      "receipt.footnoteDefault": "培训顾问将在 24 小时内与您联系，确认名额或出具正式报价单。",
      "receipt.notifyCustomer": "已向联系人发送确认邮件",
      "receipt.notifyStaff": "已通知培训顾问团队",

      "auth.title": "企业会员账号",
      "auth.subtitle": "免费注册即可解锁完整法规评估报告并保存企业培训记录",
      "auth.tabRegister": "注册新会员",
      "auth.tabLogin": "会员登录",
      "auth.tabForgot": "忘记密码",
      "auth.fullname": "联系人姓名",
      "auth.company": "公司 / 工厂名称",
      "auth.companyPlaceholder": "例如：示例工业有限公司",
      "auth.phone": "手机号码",
      "auth.emailLogin": "电子邮箱（登录账号）",
      "auth.passwordMin": "密码（至少 6 位字符）",
      "auth.passwordPlaceholder": "设置登录密码",
      "auth.submitRegister": "立即注册并使用",
      "auth.identifier": "邮箱或手机号",
      "auth.password": "登录密码",
      "auth.loginPwPlaceholder": "请输入密码",
      "auth.submitLogin": "登录",
      "auth.forgotEmail": "注册时使用的邮箱",
      "auth.forgotOtp": "6 位邮箱验证码",
      "auth.requestOtp": "获取验证码",
      "auth.forgotPhone": "注册时预留的手机号",
      "auth.newPassword": "新密码（至少 6 位字符）",
      "auth.newPwPlaceholder": "输入新密码",
      "auth.submitForgot": "确认重置密码",
      "auth.forgotHintGas": "请输入注册邮箱并点击“获取验证码”，系统将发送 6 位验证码至您的邮箱。",
      "auth.forgotHintLocal": "请输入注册邮箱与预留手机号以验证身份并重置密码。",

      "portal.title": "企业会员服务中心",
      "portal.tabOverview": "评估与报名记录",
      "portal.tabRoster": "参训人员名单与证书",
      "portal.tabProfile": "公司信息与修改密码",
      "portal.savedAssessments": "工厂合规评估历史记录 ({n})",
      "portal.noAssessments": "暂无已保存的工厂合规评估记录",
      "portal.savedRegs": "培训报名 / 报价申请记录 ({n})",
      "portal.noRegs": "暂无培训报名或报价申请记录",
      "portal.viewFullPrint": "查看完整报告 / 打印",
      "portal.requestQuote": "索取报价",
      "portal.viewReceipt": "查看确认单 / 打印",
      "portal.totalRoster": "参训总人数",
      "portal.passedRoster": "已通过 / 获证",
      "portal.expiringRoster": "即将到期 (≤ 60天)",
      "portal.expiredRoster": "已过期 / 需复训",
      "portal.peopleUnit": "{n} 人",
      "portal.itemsUnit": "{n} 项",
      "portal.addRosterTitle": "报送参训员工名单 / 录入培训档案",
      "portal.traineeName": "参训人员姓名",
      "portal.empCode": "工号 / 部门",
      "portal.trainingDate": "培训日期",
      "portal.addRosterBtn": "+ 添加参训人员",
      "portal.noRoster": "暂无贵司参训人员记录",
      "portal.colTrainee": "姓名 / 工号",
      "portal.colCourseDate": "课程与培训日期",
      "portal.colAtt": "培训状态",
      "portal.colCertNo": "证书编号",
      "portal.colExpiry": "复训 / 到期时间",
      "portal.editProfileTitle": "修改企业与联系人信息",
      "portal.emailAccount": "电子邮箱（登录账号）",
      "portal.saveProfileBtn": "保存个人信息",
      "portal.changePwTitle": "修改会员密码",
      "portal.curPw": "当前密码",
      "portal.newPw": "新密码（至少 6 位）",
      "portal.updatePwBtn": "更新密码",
      "portal.attRegistered": "已报名",
      "portal.attAttended": "已参训",
      "portal.attPassed": "考核通过 / 已发证",
      "portal.attFailed": "未通过",
      "portal.attAbsent": "缺席",
      "portal.expNone": "长期有效",
      "portal.expExpired": "已过期 ({n} 天)",
      "portal.expExpiring": "即将到期 (余 {n} 天)",
      "portal.expValid": "有效 (余 {n} 天)",

      "adminLogin.title": "管理员登录",
      "adminLogin.hint": "默认测试账号：用户名 admin / 密码 admin123",
      "adminLogin.username": "用户名",
      "adminLogin.password": "密码",
      "adminLogin.submit": "登录",

      "toast.langChanged": "已切换为简体中文",
      "toast.loggedOut": "已安全退出登录",
      "toast.regSubmitted": "报名信息已成功提交，顾问将尽快与您联系",
      "toast.regFailed": "报名提交失败，请重试",
      "toast.contactSent": "留言已成功发送，顾问团队将尽快回复",
      "toast.contactFailed": "留言发送失败，请重试",
      "toast.quizReset": "已重置评估选项",
      "toast.quizNeedAuth": "请先注册或登录会员以查看完整评估报告",
      "toast.quizSaved": "已完成合规分析并保存至企业档案",
      "toast.quizSaveFailed": "保存评估结果失败",
      "toast.lineCopied": "已复制 LINE ID：{lineId}",
      "toast.refCopied": "已复制预约编号：{ref}",
      "toast.authRegSuccess": "注册成功！已为您解锁完整法规评估报告",
      "toast.authLoginSuccess": "登录成功",
      "toast.fbSoon": "Facebook 主页链接即将更新",

      "gallery.eyebrow": "现场与实操纪实",
      "gallery.title": "往期培训实景风采",
      "gallery.subtitle": "汇聚理论课堂与高空作业、消防灭火、受限空间等一线实操培训精彩瞬间",
      "gallery.empty": "暂无可展示的往期培训照片",
      "gallery.play": "▶ 播放",
      "gallery.pause": "⏸ 暂停",
      "gallery.expand": "⤢ 放大查看",
      "gallery.manage": "⚙ 管理轮播图",
      "gallery.photoN": "第 {n} / {total} 张",
      "gallery.coursePrefix": "课程",
      "gallery.viewCourse": "查看课程详情",
      "gallery.enterSite": "进入网站首页 →",

      "coursePopup.badge": "热门安全培训课程推荐",
      "coursePopup.heading": "点击选择您需要的职业安全培训课程",
      "coursePopup.pickerLabel": "点击下方选择课程",
      "coursePopup.filterFeatured": "推荐课程",
      "coursePopup.filterAll": "全部课程",
      "coursePopup.registerNow": "立即报名 / 索取报价 →",
      "coursePopup.viewDetail": "查看详情",
      "coursePopup.viewAllSite": "进入网站首页 →",
      "coursePopup.adminBtn": "⚙ 管理课程",
      "floating.fbDefault": "关注 Facebook 主页",
      "toast.assessmentLoaded": "已载入历史合规评估结果",
      "toast.authRegFailed": "注册失败",
      "toast.authLoginFailed": "登录失败",
      "toast.otpEmailRequired": "请先输入邮箱再获取 OTP 验证码",
      "toast.otpSent": "OTP 验证码已发送至您的邮箱",
      "toast.otpSendFailed": "无法发送 OTP 验证码",
      "toast.resetPwSuccess": "新密码设置成功，现在可以立即登录",
      "toast.resetPwFailed": "重置密码失败",
      "toast.rosterAdded": "已成功添加参训人员名单",
      "toast.rosterFailed": "保存参训人员失败",
      "toast.profileUpdated": "会员资料已更新",
      "toast.profileFailed": "更新资料失败",
      "toast.pwChanged": "密码修改成功",
      "toast.pwChangeFailed": "修改密码失败",
      "gallery.selectSlideAria": "选择查看培训轮播图",
      "coursePopup.prevAria": "上一门课程",
      "coursePopup.nextAria": "下一门课程",

      "instructors.eyebrow": "依法注册认证的资深职业安全讲师团队",
      "instructors.title": "讲师团队与资历介绍",
      "instructors.subtitle": "认识拥有丰富一线工业安全经验并获泰国劳工部注册认证的专业讲师团队",
      "instructors.searchPlaceholder": "搜索讲师姓名、专业方向或执业资质...",
      "instructors.foundCount": "共 {n} 位讲师",
      "instructors.noData": "讲师团队信息正在更新中。",
      "instructors.empty": "未找到匹配的讲师信息",
      "instructors.resetFilter": "显示全部讲师",
      "instructors.expYears": "{n}+ 年经验",
      "instructors.coursesTaught": "主讲课程",
      "instructors.detailBtn": "查看讲师资历",
      "instructors.bioHeading": "个人简介与行业经验",
      "instructors.certHeading": "执业注册与专业资质证书",
      "instructors.coursesHeading": "负责主讲课程",
      "instructors.licenseLabel": "注册资质",
      "instructors.expLabel": "从业经验",
      "instructors.hidden": "已隐藏",
      "instructors.adminEdit": "编辑讲师",

      "seoDir.title": "全部职业安全培训课程目录",
      "seoDir.subtitle": "获泰国劳工保护与福利部官方许可（1301-03-2569-0154、1302-03-2569-0148）及 ISO 9001:2015 质量管理体系认证。",
      "seoDir.backHome": "返回网站首页",
      "seoDir.allCourses": "全部课程目录"
    }
  };

  const CATEGORY_TRANSLATIONS = {
    en: {
      "cat-jorpor": { name: "Safety Officers & Committees", description: "Statutory Safety Officers at all levels and Safety Committees" },
      "cat-height": { name: "Working at Height & IRATA", description: "Work at height, rope access, rescue, and international IRATA standards" },
      "cat-confined": { name: "Confined Space & Fire Safety", description: "4-role confined space certification, basic firefighting, and fire watch" },
      "cat-electrical": { name: "Electrical, Crane & Machinery", description: "Electrical safety, crane operations, forklift, and boiler supervision" },
      "cat-chemical": { name: "Chemicals & First Aid", description: "Hazardous chemical handling, SDS/GHS, emergency spill response & CPR" },
      "cat-general": { name: "New Employees & Online", description: "Statutory 6-hour safety orientation for new hires and general staff" }
    },
    zh: {
      "cat-jorpor": { name: "法定安全员与安全委员会", description: "各级法定职业安全员及企业安全委员会培训" },
      "cat-height": { name: "高空作业与 IRATA", description: "高处作业防护、绳索技术、高空救援及国际 IRATA 标准" },
      "cat-confined": { name: "受限空间与消防安全", description: "受限空间四角色作业、初级灭火演练及动火监护" },
      "cat-electrical": { name: "电气、起重机与机械", description: "用电安全、起重机吊装指挥、叉车安全及锅炉操作" },
      "cat-chemical": { name: "危险化学品与急救", description: "危化品管理、SDS/GHS 标签、泄漏应急及心肺复苏 CPR" },
      "cat-general": { name: "新员工入职与线上课程", description: "新员工及普通员工法定 6 小时安全入职培训" }
    }
  };

  const COURSE_TRANSLATIONS = {
    en: {
      "crs-jorpor-sup": {
        title: "Safety Officer — Supervisory Level",
        duration: "2 Days (12 Hours)",
        priceInhouseNote: "From 18,500 THB / batch (up to 30 trainees)",
        summary: "Statutory training for supervisors covering workplace hazard identification, risk control, and Thai OSH laws.",
        legalRef: "Ministerial Regulation on Safety Officers, Personnel, Units & Committees B.E. 2565 (2022)",
        targetAudience: "Supervisors, department heads, foremen, and line leaders",
        deliverables: [
          "Official certificate in accordance with the Department of Labour Protection and Welfare format",
          "Comprehensive safety officer training manual",
          "200% corporate tax deduction eligibility & refreshments/lunch (Public sessions)"
        ],
        syllabus: [
          "Occupational safety, health, and the statutory role of Supervisor Safety Officers",
          "Occupational Safety, Health and Environment laws and employer/employee duties",
          "Hazard identification and Job Safety Analysis (JSA / Risk Assessment)",
          "Workplace safety inspection and accident investigation"
        ]
      },
      "crs-jorpor-mgmt": {
        title: "Safety Officer — Management Level",
        duration: "2 Days (12 Hours)",
        priceInhouseNote: "From 22,000 THB / batch (up to 30 trainees)",
        summary: "Required training for managers on safety policy governance, legal liability, and OSH management systems.",
        legalRef: "Ministerial Regulation on Safety Officers, Personnel, Units & Committees B.E. 2565 (2022)",
        targetAudience: "Executives, managing directors, plant managers, and division directors",
        deliverables: [
          "Statutory Management Safety Officer certificate",
          "Corporate safety governance handbook",
          "Registration filing guidance and post-training consultation"
        ],
        syllabus: [
          "Strategic OSH management and safety leadership",
          "Safety legislation for executives and legal liability",
          "Occupational Health and Safety Management Systems (ISO 45001 / OSHMS)",
          "Safety performance evaluation and budget planning"
        ]
      },
      "crs-kpo": {
        title: "Safety, Occupational Health & Environment Committee (KPO)",
        duration: "2 Days (12 Hours)",
        priceInhouseNote: "From 18,500 THB / batch",
        summary: "Mandatory training for Safety Committee members in establishments with 50+ employees.",
        legalRef: "DLPW Notification on Safety Committee Training Criteria and Methods",
        targetAudience: "Employer and employee representatives appointed to the Safety Committee",
        deliverables: [
          "Statutory Safety Committee (KPO) training certificate",
          "Committee meeting minutes templates and annual safety plan samples"
        ],
        syllabus: [
          "Roles, duties, and authority of the Safety Committee",
          "Thai OSH regulations and worker participation",
          "Safety inspection planning and effective committee meetings",
          "Workshop: designing an annual workplace safety promotion program"
        ]
      },
      "crs-jorpor-tech": {
        title: "Safety Officer — Technical Level",
        duration: "3 Days (18 Hours)",
        priceInhouseNote: "From 26,000 THB / batch",
        summary: "Technical safety management, accident investigation, and hazard prevention for medium-risk facilities.",
        legalRef: "Ministerial Regulation on Safety Officers B.E. 2565 (2022)",
        targetAudience: "Appointed Technical Safety Officers in Schedule 2 establishments (20–49 employees)",
        deliverables: ["Official Technical Safety Officer certificate", "Technical inspection forms and JSA templates"],
        syllabus: [
          "Safety management and OSH laws for technical officers",
          "Industrial hazard control and PPE standards",
          "Safety inspection, reporting, and accident analysis"
        ]
      },
      "crs-jorpor-tech-adv": {
        title: "Safety Officer — Advanced Technical Level",
        duration: "180 Hours",
        priceInhouseNote: "Contact coordinator for corporate pricing",
        summary: "Comprehensive safety engineering and compliance management for facilities with 50–99 employees.",
        legalRef: "Ministerial Regulation on Safety Officers B.E. 2565 (2022)",
        targetAudience: "Candidates appointed as Advanced Technical Safety Officers (Schedule 2, 50–99 employees)",
        deliverables: ["180-hour statutory certificate", "Field project and compliance reporting toolkit"],
        syllabus: [
          "Industrial hygiene, occupational health, and ergonomics",
          "Machinery, electrical, fire, and chemical safety engineering",
          "Safety management systems and practical workplace audit"
        ]
      },
      "crs-wah-basic": {
        title: "Working at Height Safety",
        duration: "1 Day (6 Hours)",
        priceInhouseNote: "From 16,000 THB / batch (practical equipment included)",
        summary: "Fall protection systems, harness inspection, anchor points, and rescue awareness for heights ≥ 2 meters.",
        legalRef: "Ministerial Regulation on Construction Safety Standards B.E. 2564 (2021)",
        targetAudience: "Technicians, contractors, maintenance staff, and height work supervisors",
        deliverables: [
          "Training certificate & Safety Card",
          "Hands-on practice with EN / ANSI certified fall-protection gear"
        ],
        syllabus: [
          "Laws and hazards of working at height (Fall Hazard & Fall Clearance)",
          "Selection and inspection of fall-arrest PPE (Full Body Harness, Lanyard, Fall Arrester)",
          "Safe knots and anchor point selection",
          "Practical climbing, anchor transfer, and basic rescue"
        ]
      },
      "crs-irata": {
        title: "IRATA Rope Access Training (Level 1 / 2 / 3)",
        duration: "5 Days (4 Days Training + 1 Day Assessment)",
        priceInhouseNote: "Delivered at IRATA International Training Center, Rangsit",
        summary: "International rope access certification taught and assessed to official IRATA ICOP standards.",
        legalRef: "IRATA International Code of Practice (ICOP) & TACS",
        targetAudience: "Industrial rope access technicians, offshore, wind turbine, high-rise, and Level 1–3 candidates",
        deliverables: [
          "IRATA Certificate, Logbook, and ID Card (upon passing assessment)",
          "Full personal rope access gear provided during training"
        ],
        syllabus: [
          "Two-rope systems (Working Line & Safety Line) and certified hardware",
          "Ascending, descending, rope-to-rope transfers, and passing knots",
          "Rope rescue techniques (Pick-off Rescue & Hauling Systems)",
          "Written and practical evaluation by an independent IRATA Assessor"
        ]
      },
      "crs-scaffold": {
        title: "Scaffolding Erection, Inspection & Safe Use",
        duration: "1 Day (6 Hours)",
        priceInhouseNote: "From 16,500 THB / batch",
        summary: "Safe erection, load calculation, inspection tagging, and dismantling of industrial scaffolding.",
        legalRef: "Ministerial Regulation on Working at Height and Construction Safety B.E. 2564 (2021)",
        targetAudience: "Scaffold erectors, inspectors, safety officers, and site supervisors",
        deliverables: ["Training certificate", "Scaffold inspection checklist and Scafftag guide"],
        syllabus: [
          "Scaffold types, structural components, and load limits",
          "Safe erection, bracing, ties, and platform requirements",
          "Pre-use inspection, tagging system, and safe dismantling"
        ]
      },
      "crs-confined": {
        title: "Confined Space Safety (All 4 Statutory Roles)",
        duration: "1–2 Days (6–12 Hours)",
        priceInhouseNote: "From 24,000 THB / batch (with gas detectors & rescue kit)",
        summary: "Permit issuer, supervisor, attendant, and entrant certification with gas testing and rescue drills.",
        legalRef: "Ministerial Regulation on Confined Space Safety B.E. 2562 (2019)",
        targetAudience: "Workers entering tanks, pits, pipes, silos, and confined space permit personnel",
        deliverables: [
          "Certificate & ID card specifying all 4 statutory roles",
          "Hands-on drills with 4-gas detectors, blowers, SCBA & Tripod"
        ],
        syllabus: [
          "Atmospheric hazards, toxic gases, and oxygen deficiency",
          "Duties of Permit Issuer, Supervisor, Attendant, and Entrant",
          "Confined Space Entry Permit & atmospheric gas testing",
          "Emergency rescue drill and CPR"
        ]
      },
      "crs-fire": {
        title: "Basic Firefighting & Fire Evacuation Drill",
        duration: "1 Day (6 Hours)",
        priceInhouseNote: "From 14,500 THB / batch (up to 40 trainees)",
        summary: "Fire behavior, extinguisher hands-on practice, and annual emergency evacuation drill compliance.",
        legalRef: "Ministerial Regulation on Fire Prevention and Suppression B.E. 2555 (2012)",
        targetAudience: "All employees (statutory requirement: at least 40% of staff per unit)",
        deliverables: [
          "Official training certificate & compliance report for labor inspection",
          "Live fire extinguishing drills using dry chemical and CO2 extinguishers"
        ],
        syllabus: [
          "Fire triangle and combustion theory",
          "Fire classifications and extinguishing agents",
          "Operating portable fire extinguishers and fire hoses",
          "Evacuation planning and live firefighting practice"
        ]
      },
      "crs-electric": {
        title: "Electrical Safety for Workers",
        duration: "1 Day (6 Hours)",
        priceInhouseNote: "From 15,500 THB / batch",
        summary: "Electrical hazard prevention, LOTO lockout/tagout, PPE, and emergency response for electrical work.",
        legalRef: "Ministerial Regulation on Electrical Work Safety B.E. 2558 (2015)",
        targetAudience: "Electricians, maintenance technicians, and personnel working near electrical systems",
        deliverables: [
          "Statutory electrical safety training certificate",
          "LOTO handbook and electrical shock first-aid guide"
        ],
        syllabus: [
          "Electrical hazards and safe approach distances by voltage",
          "Energy isolation and Lockout / Tagout (LOTO) procedures",
          "Insulated PPE for electrical work",
          "Electrical shock rescue and CPR"
        ]
      },
      "crs-crane": {
        title: "Crane Safety (Operator, Signaler, Rigger & Controller)",
        duration: "2 Days (12 Hours)",
        priceInhouseNote: "From 20,000 THB / batch",
        summary: "Safe lifting operations, rigging inspection, hand signals, and load chart compliance per B.E. 2564 law.",
        legalRef: "Ministerial Regulation on Machinery, Cranes and Boilers B.E. 2564 (2021)",
        targetAudience: "Crane operators, signalers, riggers, and lifting supervisors",
        deliverables: [
          "Certificate & ID card for all 4 statutory crane roles",
          "Daily sling, chain, and lifting gear inspection checklist"
        ],
        syllabus: [
          "Crane regulations and critical crane components",
          "Reading load charts and inspecting slings/rigging gear",
          "International hand signals and lifting communication",
          "Risk assessment and practical operation/rigging drills"
        ]
      },
      "crs-forklift": {
        title: "Safe Forklift Operation & Maintenance",
        duration: "1 Day (6 Hours)",
        priceInhouseNote: "From 15,000 THB / batch",
        summary: "Pre-use inspection, stability triangle, safe load handling, and practical driving test.",
        legalRef: "Ministerial Regulation on Machinery, Cranes and Boilers B.E. 2564 (2021)",
        targetAudience: "Forklift operators, warehouse staff, and logistics supervisors",
        deliverables: [
          "Forklift operator competency certificate",
          "Daily pre-shift forklift inspection form"
        ],
        syllabus: [
          "Physics of forklift stability and center of gravity",
          "Daily pre-operation inspection",
          "Safe driving, lifting, stacking, and ramp maneuvering",
          "Practical driving skill assessment"
        ]
      },
      "crs-boiler": {
        title: "Boiler & Thermal Fluid Heater Controller",
        duration: "6 Days (36 Hours)",
        priceInhouseNote: "Contact coordinator for corporate pricing",
        summary: "Boiler operation, safety valves, water treatment, and statutory annual inspection readiness.",
        legalRef: "Ministerial Regulation on Machinery, Cranes and Boilers B.E. 2564 (2021)",
        targetAudience: "Boiler operators and utility maintenance engineers",
        deliverables: ["Statutory Boiler Controller training certificate", "Boiler logbook and emergency checklist"],
        syllabus: [
          "Boiler types, steam thermodynamics, and pressure controls",
          "Water treatment, blowdown, and safety valve maintenance",
          "Emergency shutdown procedures and statutory inspection readiness"
        ]
      },
      "crs-chem-firstaid": {
        title: "Hazardous Chemical Safety & First Aid",
        duration: "1 Day (6 Hours)",
        priceInhouseNote: "From 15,000 THB / batch",
        summary: "GHS/SDS interpretation, chemical storage compatibility, spill containment, and emergency first aid.",
        legalRef: "Ministerial Regulation on Hazardous Chemicals B.E. 2556 (2013)",
        targetAudience: "Laboratory staff, chemical warehouse workers, production operators, and ERT teams",
        deliverables: [
          "Chemical safety training certificate",
          "Chemical Compatibility Chart"
        ],
        syllabus: [
          "Chemical hazard classification and GHS pictograms",
          "Reading and applying 16-section Safety Data Sheets (SDS)",
          "Chemical spill response and Spill Kit usage",
          "First aid for chemical exposure and emergency eyewash/shower use"
        ]
      },
      "crs-newemp": {
        title: "Occupational Safety for General & New Employees (6 Hours)",
        duration: "1 Day (6 Hours)",
        priceInhouseNote: "From 11,500 THB / batch (On-site or Zoom available)",
        summary: "Mandatory safety orientation covering OSH Act duties, workplace hazards, PPE, and emergency procedures.",
        legalRef: "DLPW Notification on Safety Training Criteria for Executives, Supervisors & Employees",
        targetAudience: "All new hires, transferred workers, and regular on-site contractors",
        deliverables: [
          "Statutory 6-hour safety orientation certificate",
          "Pre-test and post-test assessment records"
        ],
        syllabus: [
          "Fundamentals of occupational safety, health, and environment",
          "Employee rights, duties, and applicable safety laws",
          "Workplace safety rules and Personal Protective Equipment (PPE)",
          "Incident reporting, emergency response, and fire evacuation"
        ]
      }
    },
    zh: {
      "crs-jorpor-sup": {
        title: "主管级职业安全员（Supervisor Safety Officer）",
        duration: "2 天（12 小时）",
        priceInhouseNote: "18,500 泰铢/期起（每期不超过 30 人）",
        summary: "面向班组长与主管的法定安全培训，涵盖危险源辨识、风险管控与泰国劳工安全法规。",
        legalRef: "佛历 2565 年《职业安全员、安全人员及安全机构设置部级法规》",
        targetAudience: "车间主管、部门经理、领班及各级带班管理人员",
        deliverables: [
          "泰国劳工保护与福利部规定格式之法定结业证书",
          "全套职业安全员培训教材与实用表单",
          "支持 200% 培训税务抵扣及公开课茶歇午餐"
        ],
        syllabus: [
          "职业安全健康基础知识与主管级安全员法定职责",
          "泰国职业安全、卫生与工作环境法律法规",
          "危险源辨识与作业安全分析（JSA / 风险评估）",
          "现场安全巡检实务与工伤事故调查分析"
        ]
      },
      "crs-jorpor-mgmt": {
        title: "管理层职业安全员（Management Safety Officer）",
        duration: "2 天（12 小时）",
        priceInhouseNote: "22,000 泰铢/期起（每期不超过 30 人）",
        summary: "企业高管与经理级法定培训，掌握安全方针治理、法律责任及职业安全管理体系。",
        legalRef: "佛历 2565 年《职业安全员、安全人员及安全机构设置部级法规》",
        targetAudience: "企业高管、总经理、部门总监及工厂厂长",
        deliverables: [
          "符合泰国劳工法要求的管理层安全员证书",
          "企业安全治理与合规管理指南",
          "协助指导安全员注册备案与后续法规咨询"
        ],
        syllabus: [
          "企业职业安全、健康与环境战略管理",
          "管理层安全法律责任与违法处罚条款解析",
          "职业健康安全管理体系（ISO 45001 / OSHMS）",
          "安全绩效评估与安全预算投入规划"
        ]
      },
      "crs-kpo": {
        title: "企业职业安全卫生与环境委员会（KPO）",
        duration: "2 天（12 小时）",
        priceInhouseNote: "18,500 泰铢/期起",
        summary: "适用于 50 人以上企业的法定安全委员会成员培训与月度会议制度实务。",
        legalRef: "泰国劳工保护与福利部关于安全委员会（KPO）培训标准之公告",
        targetAudience: "依法委任的雇主代表与员工代表安全委员会成员",
        deliverables: [
          "法定安全委员会（KPO）结业证书",
          "KPO 月度会议纪要模板与年度安全工作计划范例"
        ],
        syllabus: [
          "安全委员会（KPO）的法定职责、权限与运作机制",
          "职业安全法规与员工安全参与机制",
          "厂区安全隐患排查计划与委员会例会组织",
          "实战演练：制定企业年度安全促进计划"
        ]
      },
      "crs-jorpor-tech": {
        title: "技术级职业安全员（Technical Safety Officer）",
        duration: "3 天（18 小时）",
        priceInhouseNote: "26,000 泰铢/期起",
        summary: "面向中等风险企业的专业安全技术、事故调查分析与隐患治理培训。",
        legalRef: "佛历 2565 年《职业安全员部级法规》（2022）",
        targetAudience: "第二类行业（20–49 人）拟任技术级安全员",
        deliverables: ["法定技术级安全员结业证书", "安全巡检与 JSA 风险分析标准表单"],
        syllabus: [
          "职业安全法规与技术级安全员职责",
          "工业危险源管控与个体防护装备标准",
          "现场安全检查、合规申报与事故根因分析"
        ]
      },
      "crs-jorpor-tech-adv": {
        title: "高级技术级职业安全员（Advanced Technical）",
        duration: "180 小时",
        priceInhouseNote: "请联系课程顾问索取企业专案报价",
        summary: "适用于第二类 50–99 人企业的综合安全工程与法定合规管理课程。",
        legalRef: "佛历 2565 年《职业安全员部级法规》（2022）",
        targetAudience: "第二类行业（50–99 人）拟任高级技术级安全员",
        deliverables: ["180 小时法定结业证书", "厂区实操项目与合规报告工具包"],
        syllabus: [
          "工业卫生、职业健康与人机工程学",
          "机械、电气、消防及危险化学品安全工程",
          "安全管理体系建设与现场审核实务"
        ]
      },
      "crs-wah-basic": {
        title: "高空作业安全培训（Working at Height）",
        duration: "1 天（6 小时）",
        priceInhouseNote: "16,000 泰铢/期起（含全套实操装备）",
        summary: "2 米及以上高处作业防坠落系统、安全带检查、锚点设置与高空应急救援实操。",
        legalRef: "佛历 2564 年《建筑与高处作业安全管理标准部级法规》",
        targetAudience: "维修技工、承包商、设备维保人员及高空作业监护人",
        deliverables: [
          "培训结业证书及高空作业安全卡（Safety Card）",
          "使用符合 EN / ANSI 国际标准装备开展基地实操训练"
        ],
        syllabus: [
          "高空作业法规要求与坠落净空风险（Fall Hazard & Clearance）",
          "防坠落 PPE 选用与点检（全身式安全带、缓冲绳、防坠器）",
          "安全绳结打法与合格锚点（Anchor Point）设置",
          "高空攀爬、锚点切换及初级高空救援实操"
        ]
      },
      "crs-irata": {
        title: "IRATA 国际绳索作业认证（Level 1 / 2 / 3）",
        duration: "5 天（4 天培训 + 1 天考核）",
        priceInhouseNote: "于泰国兰实 IRATA 国际认证培训中心授课",
        summary: "严格依据国际 IRATA ICOP 标准开展的工业绳索作业与高空救援国际认证课程。",
        legalRef: "IRATA 国际绳索作业操作规范（ICOP）& TACS",
        targetAudience: "工业高空绳索技术员、海工平台、风电运维、高层建筑及 L1–L3 晋级学员",
        deliverables: [
          "IRATA 国际认证证书、作业日志本（Logbook）及 ID 卡（考核通过颁发）",
          "培训期间免费提供全套个人专业绳索装备"
        ],
        syllabus: [
          "国际标准双绳系统（工作绳与安全绳）及专业器材应用",
          "绳索上升、下降、双绳转换（Rope-to-Rope）及过结技术",
          "高空绳索救援技术（Pick-off 救援与牵引系统）",
          "由独立 IRATA 国际考官主持的理论与实操考核"
        ]
      },
      "crs-scaffold": {
        title: "脚手架搭设、检查与安全使用",
        duration: "1 天（6 小时）",
        priceInhouseNote: "16,500 泰铢/期起",
        summary: "工业脚手架规范搭设、荷载计算、挂牌验收及安全拆除实务培训。",
        legalRef: "佛历 2564 年《高处与建筑施工安全标准部级法规》",
        targetAudience: "脚手架搭设人员、验收检查员、安全员及施工主管",
        deliverables: ["培训结业证书", "脚手架验收检查表及挂牌管理指南"],
        syllabus: [
          "脚手架类型、结构组件与承载荷载计算",
          "规范搭设、斜撑加固、连墙件与作业平台标准",
          "使用前检查、红绿挂牌制度（Scafftag）及安全拆除"
        ]
      },
      "crs-confined": {
        title: "受限空间作业安全（四角色全认证）",
        duration: "1–2 天（6–12 小时）",
        priceInhouseNote: "24,000 泰铢/期起（含气体检测仪与救援装备）",
        summary: "涵盖作业审批人、监护人、作业人员与救援人员四角色认证及气体检测、救援演练。",
        legalRef: "佛历 2562 年《受限空间安全管理标准部级法规》",
        targetAudience: "储罐、地井、管道、料仓作业人员及受限空间审批负责人",
        deliverables: [
          "注明四角色资质的法定结业证书与安全作业卡",
          "实操训练：四合一气体检测仪、送风机、SCBA 呼吸器及三脚架"
        ],
        syllabus: [
          "受限空间有毒有害气体与缺氧环境危害识别",
          "审批人、监护人、救援人及作业人员四角色法定职责",
          "受限空间作业许可证（Entry Permit）与气体监测规程",
          "受限空间应急救援与心肺复苏（CPR）实操演练"
        ]
      },
      "crs-fire": {
        title: "初级消防灭火与应急疏散演练",
        duration: "1 天（6 小时）",
        priceInhouseNote: "14,500 泰铢/期起（每期不超过 40 人）",
        summary: "火灾原理、各类灭火器实操演练及符合法定年度要求的应急疏散逃生演习。",
        legalRef: "佛历 2555 年《消防预防与扑救标准部级法规》",
        targetAudience: "企业全体员工（泰国法规要求每部门至少 40% 员工参训）",
        deliverables: [
          "法定结业证书及可供劳工局检查的培训总结报告",
          "在专业教官指导下使用干粉及二氧化碳灭火器进行真火扑救实操"
        ],
        syllabus: [
          "火灾发生机理与燃烧三要素理论",
          "火灾分类（A/B/C/D/K）及对应灭火方法",
          "手提式灭火器与消防水带规范操作",
          "应急疏散逃生方案制定与真火扑救实操"
        ]
      },
      "crs-electric": {
        title: "电气作业安全培训（电工及作业人员）",
        duration: "1 天（6 小时）",
        priceInhouseNote: "15,500 泰铢/期起",
        summary: "触电预防、上锁挂牌（LOTO）、绝缘防护用具及触电急救实务。",
        legalRef: "佛历 2558 年《电气作业安全管理标准部级法规》",
        targetAudience: "持证电工、设备维修工及涉电区域作业人员",
        deliverables: [
          "符合泰国法规的电气作业安全结业证书",
          "LOTO 断电挂牌手册与触电急救指南"
        ],
        syllabus: [
          "触电危害、电弧闪络及不同电压等级安全距离",
          "电源隔离与上锁挂牌（Lockout / Tagout）标准流程",
          "电气作业绝缘个人防护装备（PPE）选用",
          "触电人员脱离电源急救与心肺复苏 CPR"
        ]
      },
      "crs-crane": {
        title: "起重机安全培训（操作员/指挥/司索/管理员）",
        duration: "2 天（12 小时）",
        priceInhouseNote: "20,000 泰铢/期起",
        summary: "依据 2564 年机械法规开展的安全吊装、索具检查、指挥手势及荷载规范培训。",
        legalRef: "佛历 2564 年《机械、起重机与锅炉安全标准部级法规》",
        targetAudience: "起重机操作员、信号指挥员、司索挂钩工（Rigger）及吊装管理员",
        deliverables: [
          "起重机四角色法定结业证书与作业资格卡",
          "钢丝绳、吊带及吊具日常点检记录表"
        ],
        syllabus: [
          "起重机法规要求与关键安全装置结构",
          "额定起重量表（Load Chart）识读与吊索具检查",
          "国际标准吊装指挥手势与沟通规范",
          "吊装风险评估及实操驾驶/指挥/捆绑考核"
        ]
      },
      "crs-forklift": {
        title: "叉车安全驾驶与日常点检",
        duration: "1 天（6 小时）",
        priceInhouseNote: "15,000 泰铢/期起",
        summary: "班前安全点检、重心稳定性、货叉规范装卸及场地实操考核。",
        legalRef: "佛历 2564 年《机械、起重机与锅炉安全标准部级法规》",
        targetAudience: "叉车驾驶员、仓库管理员及物流主管",
        deliverables: [
          "叉车安全驾驶能力证书",
          "叉车每日班前安全点检表"
        ],
        syllabus: [
          "叉车稳定性三角原理与重心控制物理学",
          "每日班前安全点检（Daily Inspection）",
          "安全行驶、叉取、堆垛与坡道作业规范",
          "标准场地实操驾驶考核"
        ]
      },
      "crs-boiler": {
        title: "锅炉及导热油炉操作管理员",
        duration: "6 天（36 小时）",
        priceInhouseNote: "请联系课程顾问索取企业专案报价",
        summary: "锅炉安全运行、安全阀校验、水质管理及法定年度检验合规培训。",
        legalRef: "佛历 2564 年《机械、起重机与锅炉安全标准部级法规》",
        targetAudience: "锅炉司炉人员及动力设备运维工程师",
        deliverables: ["法定锅炉操作管理员结业证书", "锅炉运行日志及应急处置检查表"],
        syllabus: [
          "锅炉类型、蒸汽热力学及压力安全控制",
          "锅炉水质处理、排污及安全阀校验维护",
          "紧急停炉程序与法定年度检验准备"
        ]
      },
      "crs-chem-firstaid": {
        title: "危险化学品安全管理与现场急救",
        duration: "1 天（6 小时）",
        priceInhouseNote: "15,000 泰铢/期起",
        summary: "GHS/SDS 化学品安全说明书识读、分类存放、泄漏处置与伤员急救技能。",
        legalRef: "佛历 2556 年《危险化学品安全管理标准部级法规》",
        targetAudience: "实验室人员、危化品仓管员、生产操作员及应急救援队",
        deliverables: [
          "危化品安全培训结业证书",
          "化学品相容性储存对照表（Chemical Compatibility Chart）"
        ],
        syllabus: [
          "化学品危害分类与 GHS 象形标志识读",
          "16 项化学品安全技术说明书（SDS）实战应用",
          "化学品泄漏应急处置与 Spill Kit 吸附套装使用",
          "化学品灼伤/吸入急救及洗眼冲淋器规范使用"
        ]
      },
      "crs-newemp": {
        title: "新员工及一般员工安全入职培训（6 小时）",
        duration: "1 天（6 小时）",
        priceInhouseNote: "11,500 泰铢/期起（支持上门或 Zoom 线上授课）",
        summary: "全员法定入职安全教育，涵盖安全权责、车间常见危害、PPE 佩戴及应急逃生。",
        legalRef: "泰国劳工保护与福利部关于管理层、主管及普通员工安全培训标准之公告",
        targetAudience: "全体新入职员工、转岗人员及常驻承包商人员",
        deliverables: [
          "符合劳工法规的 6 小时安全入职结业证书",
          "训前与训后安全知识考核档案"
        ],
        syllabus: [
          "职业安全、健康与工作环境基础知识",
          "员工安全权利义务及相关安全法规",
          "厂规安全守则与个体防护装备（PPE）正确佩戴",
          "隐患上报、突发事件应对与火灾疏散演练"
        ]
      }
    }
  };

  const LAW_TRANSLATIONS = {
    en: {
      "law-osh-act-2554": {
        code: "OSH Act B.E. 2554",
        category: "Safety Officer / Committee",
        yearBE: "2011 (2554)",
        title: "Occupational Safety, Health and Environment Act B.E. 2554 (2011)",
        summary: "Core Thai safety statute requiring employers to maintain safe working conditions, train all employees, and report serious incidents.",
        actions: [
          "Provide mandatory 6-hour safety training for general and new employees",
          "Establish written workplace safety rules and manuals",
          "Inform workers of hazards and provide PPE free of charge"
        ],
        inspections: [
          "Conduct baseline workplace risk and environment assessments",
          "Maintain safety inspection logs and report serious accidents within statutory deadlines"
        ]
      },
      "law-jorpor-2565": {
        code: "Safety Officer / Committee 2565",
        category: "Safety Officer / Committee",
        yearBE: "2022 (2565)",
        title: "Ministerial Regulation on Safety Officers, Personnel, Units & Committees B.E. 2565 (2022)",
        summary: "Defines mandatory Safety Officer levels by business schedule/headcount and requires a Safety Committee for 50+ employees.",
        actions: [
          "Appoint and train Supervisor & Management Safety Officers within 120 days of appointment",
          "Appoint Technical / Advanced Technical / Professional Safety Officers (Schedule 1 or 2) within 180 days",
          "Establish a Safety Committee (KPO) for 50+ employees, train within 60 days, and meet monthly",
          "Register Safety Officers and submit annual operational reports to DLPW"
        ],
        inspections: [
          "Review monthly Safety Committee meeting minutes and hazard remediation logs",
          "Verify Safety Officer registration certificates and 12-hour refresher training records"
        ]
      },
      "law-fire-2555": {
        code: "Fire Safety 2555/2561",
        category: "Machinery / Electrical / Fire",
        yearBE: "2012 (2555)",
        title: "Ministerial Regulation on Fire Prevention and Suppression B.E. 2555 (2012) & Amendment 2561",
        summary: "Requires basic firefighting training for ≥40% of staff per unit, annual evacuation drills, and fire protection equipment maintenance.",
        actions: [
          "Train at least 40% of employees in each department in basic firefighting",
          "Conduct an annual fire firefighting & evacuation drill and submit the report within 30 days",
          "Install compliant fire extinguishers, exit signs, and emergency lighting"
        ],
        inspections: [
          "Inspect portable fire extinguishers at least once a month",
          "Conduct annual inspection of Fire Alarm, Fire Pump, and sprinkler systems"
        ]
      },
      "law-electric-2558": {
        code: "Electrical 2558",
        category: "Machinery / Electrical / Fire",
        yearBE: "2015 (2558)",
        title: "Ministerial Regulation on Electrical Work Safety B.E. 2558 (2015)",
        summary: "Requires trained electrical workers, LOTO procedures, and annual electrical system inspection certified by a licensed engineer.",
        actions: [
          "Provide electrical safety training for workers performing electrical tasks",
          "Implement Lockout/Tagout (LOTO) and maintain an up-to-date Single Line Diagram",
          "Supply insulated PPE such as dielectric gloves, boots, and insulating mats"
        ],
        inspections: [
          "Annual inspection of electrical systems and equipment certified by a licensed electrical engineer"
        ]
      },
      "law-height-2564": {
        code: "Working at Height 2564",
        category: "High-Risk Work",
        yearBE: "2021 (2564)",
        title: "Ministerial Regulation on Working at Height and Slopes B.E. 2564 (2021)",
        summary: "Mandates fall protection, anchor points, scaffolding inspection, and height-safety training for work ≥2 meters.",
        actions: [
          "Deliver Working at Height training or IRATA certification for rope access",
          "Provide guardrails, safety nets, anchor points, and certified Full Body Harnesses",
          "Enforce a Work at Height Permit system and emergency rescue plan"
        ],
        inspections: [
          "Inspect harnesses, ropes, and anchor points before every shift",
          "Certify scaffolding structural stability before use"
        ]
      },
      "law-confined-2562": {
        code: "Confined Space 2562",
        category: "High-Risk Work",
        yearBE: "2019 (2562)",
        title: "Ministerial Regulation on Confined Space Safety B.E. 2562 (2019)",
        summary: "Requires work permits, atmospheric testing, rescue equipment, and certified 4-role confined space personnel.",
        actions: [
          "Certify all 4 statutory roles: Permit Issuer, Supervisor, Attendant, and Entrant",
          "Post warning signs at entry points and issue a Confined Space Entry Permit before entry",
          "Provide ventilation blowers, tripod rescue gear, SCBA, and continuous attendant watch"
        ],
        inspections: [
          "Measure O2 (19.5%–23.5%), flammable, and toxic gases before and continuously during entry",
          "Calibrate gas detectors and inspect SCBA sets on schedule"
        ]
      },
      "law-machinery-2564": {
        code: "Machinery / Crane / Boiler 2564",
        category: "Machinery / Electrical / Fire",
        yearBE: "2021 (2564)",
        title: "Ministerial Regulation on Machinery, Cranes and Boilers B.E. 2564 (2021)",
        summary: "Mandates periodic engineering load tests (PorJor.1/2), certified crane & forklift operators, and annual boiler inspections.",
        actions: [
          "Train all 4 statutory crane roles (Operator, Signaler, Rigger, Controller)",
          "Certify forklift drivers and licensed boiler controllers",
          "Install machine guards, emergency stops, and forklift reverse alarms"
        ],
        inspections: [
          "Periodic crane load test certification (PorJor.1 / PorJor.2) by a licensed mechanical engineer (every 3, 6, or 12 months)",
          "Annual boiler hydrostatic/safety valve inspection by a licensed mechanical engineer",
          "Daily pre-use checks for forklifts, wire ropes, and lifting accessories"
        ]
      },
      "law-chemical-2556": {
        code: "Chemicals 2556",
        category: "Environment / Chemicals",
        yearBE: "2013 (2556)",
        title: "Ministerial Regulation on Hazardous Chemicals B.E. 2556 (2013)",
        summary: "Requires Thai SDS availability, hazard labeling, chemical inventory reporting (SorAor.1), and annual worker health surveillance.",
        actions: [
          "Submit chemical inventory (SorAor.1) and keep Thai SDS at point of use",
          "Apply GHS hazard labels and train staff on spill response",
          "Install Emergency Eyewash & Shower stations and Spill Kits"
        ],
        inspections: [
          "Measure airborne hazardous chemical concentrations at least once a year",
          "Conduct annual risk-based occupational health check-ups for exposed workers"
        ]
      },
      "law-env-2559": {
        code: "Environment 2559",
        category: "Environment / Chemicals",
        yearBE: "2016 (2559)",
        title: "Ministerial Regulation on Heat, Light and Noise Standards B.E. 2559 (2016)",
        summary: "Requires annual workplace heat, lighting, and noise measurements plus a Hearing Conservation Program where noise ≥85 dB(A).",
        actions: [
          "Implement a Hearing Conservation Program where 8-hour TWA noise exceeds 85 dB(A)",
          "Post high-noise warning signs and provide suitable hearing protection (NRR-rated)",
          "Maintain ventilation and lighting levels within statutory limits"
        ],
        inspections: [
          "Annual workplace measurement of heat (WBGT), lighting (Lux), and noise (dBA) by a registered provider",
          "Annual audiometric testing for workers in high-noise zones"
        ]
      }
    },
    zh: {
      "law-osh-act-2554": {
        code: "安全法 2554",
        category: "安全员 / 委员会",
        yearBE: "2011 (2554)",
        title: "佛历 2554 年《职业安全、卫生与工作环境法》（2011）",
        summary: "泰国职业安全核心母法，要求雇主提供安全作业环境、对全员进行安全培训并依法申报重大事故。",
        actions: [
          "对普通员工及新入职员工开展 6 小时职业安全入职培训",
          "制定并张贴企业职业安全管理规章与操作手册",
          "告知岗位危险因素并免费为员工配备个体防护装备（PPE）"
        ],
        inspections: [
          "开展初步作业风险评估与工作环境检查",
          "留存安全巡检记录并在法定时限内上报严重工伤事故"
        ]
      },
      "law-jorpor-2565": {
        code: "安全员/委员会 2565",
        category: "安全员 / 委员会",
        yearBE: "2022 (2565)",
        title: "佛历 2565 年《职业安全员及安全委员会设置部级法规》（2022）",
        summary: "按行业风险分类与员工人数规定各级别安全员配备要求，50 人以上须设立安全委员会。",
        actions: [
          "任命主管级与管理层安全员，并于任命之日起 120 日内完成法定培训",
          "第一类或第二类企业达到人数标准须于 180 日内任命技术级/高级技术级/专业级安全员",
          "员工满 50 人须设立安全委员会（KPO），60 日内完成培训并每月至少召开 1 次会议",
          "依法办理安全员注册备案并向劳工保护与福利部提交年度报告"
        ],
        inspections: [
          "核查 KPO 月度会议纪要及隐患整改落实记录",
          "查验安全员注册证书及每周期 12 小时继续教育学时记录"
        ]
      },
      "law-fire-2555": {
        code: "消防法规 2555/2561",
        category: "机械 / 电气 / 消防",
        yearBE: "2012 (2555)",
        title: "佛历 2555 年《消防预防与扑救标准部级法规》（2012 及 2561 修订）",
        summary: "要求各部门至少 40% 员工受过初级灭火培训、每年组织一次全员疏散演习并定期检测消防设施。",
        actions: [
          "安排各部门至少 40% 员工参加初级消防灭火培训",
          "每年至少开展 1 次全员灭火与应急疏散演练，并于 30 日内提交备案报告",
          "按标准配备手提式灭火器、安全出口指示牌及应急照明灯"
        ],
        inspections: [
          "每月至少检查 1 次手提式灭火器压力及完好状态",
          "每年检测火灾报警系统（Fire Alarm）、消防水泵及喷淋系统"
        ]
      },
      "law-electric-2558": {
        code: "电气安全 2558",
        category: "机械 / 电气 / 消防",
        yearBE: "2015 (2558)",
        title: "佛历 2558 年《电气作业安全管理标准部级法规》（2015）",
        summary: "规定电工作业人员须持证培训、执行 LOTO 断电挂牌，并由注册工程师每年进行电气系统安全检测。",
        actions: [
          "对涉电作业及维修人员开展电气安全专项培训",
          "落实断电上锁挂牌（LOTO）制度并备有配电单线图（Single Line Diagram）",
          "配备绝缘手套、绝缘鞋及绝缘胶垫等电气专用防护用品"
        ],
        inspections: [
          "每年至少由泰国注册电气工程师（กว.）检测电气系统并向劳工检查员申报结果"
        ]
      },
      "law-height-2564": {
        code: "高空作业 2564",
        category: "高危特种作业",
        yearBE: "2021 (2564)",
        title: "佛历 2564 年《高处与斜坡作业安全标准部级法规》（2021）",
        summary: "2 米及以上高空作业须配备防坠护具、合格锚点、脚手架验收挂牌及高空安全培训。",
        actions: [
          "组织高空作业安全培训或国际 IRATA 绳索作业培训",
          "配备防护栏杆、安全网、锚点及符合标准的全身式安全带（Full Body Harness）",
          "实行高空作业许可证制度（Work at Height Permit）并制定高空救援预案"
        ],
        inspections: [
          "每次作业前及按周期检查安全带、安全绳与锚点完好性",
          "脚手架启用前须经主管人员验收合格并挂牌"
        ]
      },
      "law-confined-2562": {
        code: "受限空间 2562",
        category: "高危特种作业",
        yearBE: "2019 (2562)",
        title: "佛历 2562 年《受限空间安全管理标准部级法规》（2019）",
        summary: "进入密闭容器/地井等受限空间前须办理作业许可、检测气体浓度并配备受训的四角色人员。",
        actions: [
          "完成受限空间四角色培训：审批人、监护人、救援人、作业人员",
          "在入口处设置警示牌并严格执行作业许可审批制度（Entry Permit）",
          "配备强制通风机、救援三脚架、SCBA 正压式呼吸器并安排专人全程监护"
        ],
        inspections: [
          "进入前及作业全过程持续检测氧气浓度（19.5%–23.5%）、可燃气体及有毒气体",
          "按期校准气体检测仪并检查 SCBA 呼吸器气瓶压力"
        ]
      },
      "law-machinery-2564": {
        code: "机械/起重/锅炉 2564",
        category: "机械 / 电气 / 消防",
        yearBE: "2021 (2564)",
        title: "佛历 2564 年《机械、起重机与锅炉安全标准部级法规》（2021）",
        summary: "要求起重机定期荷载检验（ปจ.1/ปจ.2）、起重/叉车操作员持证培训及锅炉年度法定检验。",
        actions: [
          "起重机作业须完成四角色培训（操作员、指挥员、司索挂钩工、管理员）",
          "叉车驾驶员及锅炉操作管理员须依法持证培训",
          "为机械传动部位安装防护罩、急停开关及叉车倒车声光报警器"
        ],
        inspections: [
          "由注册机械工程师定期检验起重机并出具 ปจ.1 / ปจ.2 报告（按额定起重量每 3、6 或 12 个月）",
          "由注册机械工程师每年进行锅炉耐压及安全阀法定检验",
          "每日班前点检叉车、钢丝绳及吊索具安全状况"
        ]
      },
      "law-chemical-2556": {
        code: "危化品 2556",
        category: "作业环境 / 化学品",
        yearBE: "2013 (2556)",
        title: "佛历 2556 年《危险化学品安全管理标准部级法规》（2013）",
        summary: "须备有泰文版 SDS、张贴危害标签、上报危化品清单（สอ.1）并定期组织员工职业健康体检。",
        actions: [
          "填报危险化学品清单（สอ.1）并在作业现场备有泰文版 SDS 说明书",
          "张贴完整 GHS 危害标签并培训员工掌握泄漏应急处置方法",
          "安装紧急洗眼冲淋装置及配备化学品泄漏处置套装（Spill Kit）"
        ],
        inspections: [
          "每年至少开展 1 次作业场所空气中危险化学品浓度检测",
          "每年为接触危化品员工安排职业健康专项体检"
        ]
      },
      "law-env-2559": {
        code: "作业环境 2559",
        category: "作业环境 / 化学品",
        yearBE: "2016 (2559)",
        title: "佛历 2559 年《热环境、照明与噪声标准部级法规》（2016）",
        summary: "须每年开展车间温度、照度与噪声检测，噪声 ≥85 dB(A) 时须制定听力保护计划。",
        actions: [
          "8 小时平均噪声超过 85 dB(A) 时须制定并实施听力保护计划",
          "张贴高噪声警示牌并提供合适降噪值的耳塞或耳罩",
          "改善车间通风散热与照明照度以符合法定限值"
        ],
        inspections: [
          "每年至少由有资质机构开展 1 次高温（WBGT）、照度（Lux）及噪声（dBA）检测并上报",
          "每年为高噪声区域员工进行听力测试（Audiometry）"
        ]
      }
    }
  };

  const FACTOR_TRANSLATIONS = {
    en: {
      "fac-fire-newemp": {
        label: "Factory/Office Building & New Employee Hiring",
        description: "Baseline requirements under the OSH Act B.E. 2554 and Fire Prevention Regulation",
        actions: [
          "Deliver 6-hour new-hire safety training and prepare workplace safety manuals",
          "Train at least 40% of staff in each unit in basic firefighting",
          "Conduct an annual fire evacuation drill and file the report within 30 days"
        ],
        inspections: [
          "Monthly portable fire extinguisher inspection and annual Fire Alarm / Fire Pump check"
        ]
      },
      "fac-electrical": {
        label: "Electrical Systems, MDB Panels or Maintenance",
        description: "Factories or offices with main electrical panels or electrical maintenance",
        actions: [
          "Provide electrical safety training for electricians and maintenance staff",
          "Implement Lockout/Tagout (LOTO) and maintain Single Line Diagrams"
        ],
        inspections: [
          "Annual electrical system inspection certified by a licensed electrical engineer"
        ]
      },
      "fac-env": {
        label: "Production Noise, Heat or Lighting Control Areas",
        description: "Production lines, warehouses, or offices subject to annual workplace monitoring",
        actions: [
          "Implement a Hearing Conservation Program if noise exceeds 85 dBA (8-hr TWA)",
          "Provide Earplugs/Earmuffs and ensure adequate workplace lighting"
        ],
        inspections: [
          "Annual workplace environment measurement (lighting, noise, heat) & audiometric test"
        ]
      },
      "fac-height": {
        label: "Working at Height (≥ 2 m), Scaffolding or Rope Access",
        description: "Roof work, steel structures, high racks, construction, or rope access",
        actions: [
          "Certify height workers (or IRATA for rope access)",
          "Provide Full Body Harnesses, Anchor Points, and Work at Height Permits"
        ],
        inspections: [
          "Pre-use inspection of harnesses, ropes, anchors, and scaffolding sign-off"
        ]
      },
      "fac-confined": {
        label: "Confined Spaces (Tanks, Pits, Pipes, Silos, Wastewater)",
        description: "Spaces with limited entry/exit, poor ventilation, or hazardous atmospheres",
        actions: [
          "Certify all 4 confined space roles (Issuer, Supervisor, Attendant, Entrant)",
          "Issue Confined Space Entry Permits and maintain an emergency rescue plan"
        ],
        inspections: [
          "Gas testing before & during entry, gas detector calibration, and SCBA checks"
        ]
      },
      "fac-crane": {
        label: "Cranes / Hoists (Overhead, Electric Hoist or Mobile)",
        description: "Material lifting with cranes in factories or construction sites",
        actions: [
          "Train all 4 crane roles (Operator, Signaler, Rigger, Controller)",
          "Post Safe Working Load (SWL) signs and maintain daily sling inspection sheets"
        ],
        inspections: [
          "Periodic load test certification (PorJor.1 / PorJor.2) by a licensed mechanical engineer (3, 6, or 12 months)"
        ]
      },
      "fac-forklift": {
        label: "Forklifts / Material Handling Trucks",
        description: "Operating forklifts inside warehouses or production plants",
        actions: [
          "Certify forklift drivers and demarcate pedestrian vs. forklift lanes",
          "Equip all forklifts with warning beacons and reverse alarms"
        ],
        inspections: [
          "Daily pre-shift forklift inspection (brakes, forks, tires, hydraulics) and scheduled PM"
        ]
      },
      "fac-boiler": {
        label: "Boilers or Thermal Fluid Heaters",
        description: "Facilities operating steam boilers or pressurized thermal heaters",
        actions: [
          "Assign a trained and registered boiler controller",
          "Post operating manuals and emergency procedures in the boiler room"
        ],
        inspections: [
          "Annual boiler hydrostatic & safety valve inspection by a licensed mechanical engineer"
        ]
      },
      "fac-chemicals": {
        label: "Hazardous Chemical Use, Storage or Transport",
        description: "Chemicals in production, laboratories, warehouses, or cleaning/painting",
        actions: [
          "Prepare chemical inventory (SorAor.1), Thai SDS binder, and GHS labels on all containers",
          "Provide Emergency Eyewash/Shower stations and Spill Kits"
        ],
        inspections: [
          "Annual workplace airborne chemical testing and risk-based health surveillance"
        ]
      }
    },
    zh: {
      "fac-fire-newemp": {
        label: "厂房/办公楼及新员工入职培训",
        description: "依据《职业安全法 2554》及消防法规的基本合规要求",
        actions: [
          "对新员工开展 6 小时安全入职培训并编制企业安全规章手册",
          "安排各部门至少 40% 员工参加初级消防灭火培训",
          "每年组织至少 1 次全员消防疏散演习并于 30 日内提交报告"
        ],
        inspections: [
          "每月检查手提式灭火器，并每年检测 Fire Alarm 与消防水泵系统"
        ]
      },
      "fac-electrical": {
        label: "配电系统、MDB 配电柜或电气维修作业",
        description: "配备主配电柜或开展电气维护保养的厂房与办公建筑",
        actions: [
          "为电工及维修人员开展电气作业安全培训",
          "落实断电上锁挂牌（LOTO）制度并备妥配电单线图"
        ],
        inspections: [
          "每年由注册电气工程师（กว.）进行电气系统与设备年度检测验收"
        ]
      },
      "fac-env": {
        label: "生产车间存在机械噪声、高温或照明管控需求",
        description: "需按年度开展作业环境监测的生产线、仓库或办公区域",
        actions: [
          "如 8 小时平均噪声超过 85 dBA，须制定并实施听力保护计划",
          "配备合适降噪护耳用具（耳塞/耳罩）并改善照明照度"
        ],
        inspections: [
          "每年至少开展 1 次作业环境（照度、噪声、高温）检测及员工年度听力体检"
        ]
      },
      "fac-height": {
        label: "高空作业（2 米及以上）、脚手架或绳索作业",
        description: "屋面维修、钢结构作业、高位货架、建筑施工或高空绳索作业",
        actions: [
          "对高空作业人员开展安全培训（绳索作业须持 IRATA 认证）",
          "配备全身式安全带、合格锚点及落实高空作业许可证制度"
        ],
        inspections: [
          "作业前检查防坠护具、绳索与锚点，脚手架启用前须验收挂牌"
        ]
      },
      "fac-confined": {
        label: "受限空间作业（储罐、地井、管道、料仓、污水池）",
        description: "出入口受限、通风不良或可能存在有毒有害气体/缺氧的场所",
        actions: [
          "完成受限空间四角色全员培训（审批人、监护人、救援人、作业人员）",
          "每次作业前签发进入许可证（Entry Permit）并制定应急救援预案"
        ],
        inspections: [
          "进入前及作业期间持续检测气体，定期校准气体检测仪并检查 SCBA 装备"
        ]
      },
      "fac-crane": {
        label: "起重机 / 行车（桥式、电动葫芦或汽车吊）",
        description: "工厂车间或施工现场使用起重机进行物料吊装作业",
        actions: [
          "完成起重机四角色培训（操作员、指挥员、司索挂钩工、管理员）",
          "张贴安全额定载荷标识（SWL）并每日填写吊索具点检表"
        ],
        inspections: [
          "由注册机械工程师定期开展荷载试验并出具 ปจ.1 / ปจ.2 检验证书（每 3/6/12 个月）"
        ]
      },
      "fac-forklift": {
        label: "厂区或仓库使用叉车（Forklift）",
        description: "车间或仓储物流区域使用叉车搬运托盘及货物",
        actions: [
          "对叉车驾驶员进行安全取证培训并划定人车分流通道",
          "所有叉车均须加装警示灯及倒车语音/蜂鸣报警装置"
        ],
        inspections: [
          "每日班前检查叉车制动、货叉、轮胎及液压系统并按期维保"
        ]
      },
      "fac-boiler": {
        label: "使用锅炉或导热油加热设备",
        description: "生产工艺中使用蒸汽锅炉或承压导热油炉的工厂",
        actions: [
          "配备经法定培训并注册备案的专职锅炉管理员",
          "在锅炉房内张贴安全操作规程与突发事故应急处置流程"
        ],
        inspections: [
          "每年由注册机械工程师进行锅炉水压试验与安全阀法定检验"
        ]
      },
      "fac-chemicals": {
        label: "使用、储存或搬运危险化学品",
        description: "生产线、化验室、化学品仓库或清洗/喷涂工艺涉危化品作业",
        actions: [
          "编制危化品清单（สอ.1）、泰文版 SDS 档案并在所有容器张贴 GHS 标签",
          "配备紧急洗眼冲淋装置及化学品泄漏应急套装（Spill Kit）"
        ],
        inspections: [
          "每年至少检测 1 次车间空气中危化品浓度，并开展职业健康专项体检"
        ]
      }
    }
  };

  const GALLERY_TRANSLATIONS = {
    en: {
      "gal-1": {
        title: "Working at Height & Fall Protection Practical Drill",
        caption: "Hands-on Full Body Harness fitting, equipment inspection, and anchor point setup on standard training structures.",
        dateLabel: "Dec 2026",
        location: "Pathum Thani Training Center"
      },
      "gal-2": {
        title: "Basic Firefighting & On-Site Emergency Response (In-House)",
        caption: "Live fire suppression practice using CO2 and dry-chemical extinguishers safely at the client's facility.",
        dateLabel: "Nov 2026",
        location: "Chonburi Industrial Estate"
      },
      "gal-3": {
        title: "Supervisor Safety Officer & CPR / First Aid Practice",
        caption: "Interactive safety law briefing combined with hands-on CPR and AED emergency resuscitation drills.",
        dateLabel: "Nov 2026",
        location: "TU Dome Rangsit Training Center"
      },
      "gal-4": {
        title: "Supervisor Safety Officer In-House Training",
        caption: "Full-class In-House safety training session for supervisory-level safety officers.",
        dateLabel: "Dec 2026",
        location: "On-Site Corporate Training"
      },
      "gal-5": {
        title: "Safety Committee (KPO) Corporate Training",
        caption: "Occupational Safety, Health, and Working Environment Committee training with official handbooks.",
        dateLabel: "Dec 2026",
        location: "On-Site Corporate Training"
      },
      "gal-6": {
        title: "Occupational Health Checkup Law Briefing (TH–ZH)",
        caption: "Bilingual Thai–Chinese training on Ministerial Regulation for Risk-Factor Health Examinations B.E. 2563.",
        dateLabel: "Dec 2026",
        location: "On-Site Corporate Training"
      },
      "gal-7": {
        title: "Crane & Lifting Operations Safety Training",
        caption: "Practical training on sling inspection, lifting accessories, and safe crane operations.",
        dateLabel: "Dec 2026",
        location: "On-Site Corporate Training"
      },
      "gal-8": {
        title: "Safety Personnel Roles & Responsibilities (TH–ZH)",
        caption: "Bilingual session explaining safety governance across management, supervisors, and employees.",
        dateLabel: "Dec 2026",
        location: "On-Site Corporate Training"
      },
      "gal-9": {
        title: "Bilingual Safety Committee (KPO) Certification",
        caption: "Empowering Thai–Chinese factory teams with statutory KPO training and safety manuals.",
        dateLabel: "Dec 2026",
        location: "On-Site Corporate Training"
      },
      "gal-10": {
        title: "Interactive KPO Classroom Workshop (TH–ZH)",
        caption: "On-site bilingual safety workshop and legal compliance consultation at client's training room.",
        dateLabel: "Dec 2026",
        location: "On-Site Corporate Training"
      }
    },
    zh: {
      "gal-1": {
        title: "高空作业与防坠落系统实操演练",
        caption: "在标准培训塔架上开展全身式安全带穿戴、器材点检及安全锚点设置实操。",
        dateLabel: "2026年12月",
        location: "巴吞他尼府培训中心"
      },
      "gal-2": {
        title: "企业现场初级消防灭火与应急演练（In-House）",
        caption: "于客户厂区安全开展二氧化碳与干粉灭火器真火扑救实操演练。",
        dateLabel: "2026年11月",
        location: "春武里府工业园区"
      },
      "gal-3": {
        title: "主管级安全员及心肺复苏（CPR & AED）急救实操",
        caption: "结合职业安全法规讲解与讲师手把手指导 CPR 心肺复苏及 AED 除颤仪实操。",
        dateLabel: "2026年11月",
        location: "法政大学兰实校区 TU Dome 培训中心"
      },
      "gal-4": {
        title: "主管级安全员企业内训（In-House）",
        caption: "为企业主管级安全管理团队开展的整班制安全法规与实务内训现场。",
        dateLabel: "2026年12月",
        location: "企业厂区内训"
      },
      "gal-5": {
        title: "企业安全委员会（KPO）专班培训",
        caption: "职业安全、职业卫生与工作环境委员会（KPO）标准内训及配套培训手册。",
        dateLabel: "2026年12月",
        location: "企业厂区内训"
      },
      "gal-6": {
        title: "危险因素岗位职业健康检查法规讲解（中泰双语）",
        caption: "面向工厂管理与技术团队开展的泰国2020年职业健康检查部长级法规双语内训。",
        dateLabel: "2026年12月",
        location: "企业厂区内训"
      },
      "gal-7": {
        title: "起重机与吊装作业安全专项培训",
        caption: "深入讲解吊索具点检标准、安全起吊规范与现场作业风险防控。",
        dateLabel: "2026年12月",
        location: "企业厂区内训"
      },
      "gal-8": {
        title: "企业安全管理人员职责体系讲解（中泰双语）",
        caption: "系统解析企业管理层、主管级及一线员工的法定安全责任架构。",
        dateLabel: "2026年12月",
        location: "企业厂区内训"
      },
      "gal-9": {
        title: "中泰双语企业安全委员会（KPO）认证培训",
        caption: "助力中资与泰国合资工厂团队全面掌握 KPO 法定职责并获发培训手册。",
        dateLabel: "2026年12月",
        location: "企业厂区内训"
      },
      "gal-10": {
        title: "KPO 安全委员会双语互动课堂现场",
        caption: "讲师团队走进客户厂区培训室，开展法规研讨与合规辅导。",
        dateLabel: "2026年12月",
        location: "企业厂区内训"
      }
    }
  };

  const PROJECT_TRANSLATIONS = {
    en: {
      "prj-1": { title: "Supervisor Safety Officer Training (In-House)", location: "Central Region Industrial Estate", dateLabel: "Dec 2026" },
      "prj-2": { title: "Firefighting & Evacuation Drill", location: "Chonburi", dateLabel: "Nov 2026" },
      "prj-3": { title: "Hazardous Chemical Safety Training", location: "Rayong", dateLabel: "Nov 2026" },
      "prj-4": { title: "ISO 45001 / Online Safety Training", location: "Online / Zoom Live", dateLabel: "Oct 2026" },
      "prj-5": { title: "Working at Height Safety Training", location: "Pathum Thani Training Center", dateLabel: "Dec 2026" },
      "prj-6": { title: "Safety Committee (KPO) Training", location: "TU Dome Rangsit Training Center", dateLabel: "Nov 2026" }
    },
    zh: {
      "prj-1": { title: "主管级安全员企业内训（In-House）", location: "泰国中部工业园区", dateLabel: "2026年12月" },
      "prj-2": { title: "消防灭火与应急疏散演习", location: "春武里府", dateLabel: "2026年11月" },
      "prj-3": { title: "危险化学品安全专项培训", location: "罗勇府", dateLabel: "2026年11月" },
      "prj-4": { title: "ISO 45001 / 在线安全直播培训", location: "Online / Zoom 直播", dateLabel: "2026年10月" },
      "prj-5": { title: "高空作业安全实操培训", location: "巴吞他尼府培训中心", dateLabel: "2026年12月" },
      "prj-6": { title: "企业安全委员会（KPO）培训", location: "法政大学兰实 TU Dome 培训中心", dateLabel: "2026年11月" }
    }
  };

  const CLIENT_TRANSLATIONS = {
    en: {
      "cli-1": { name: "Petrochemical & Energy Sector", sector: "Petrochemicals / Refineries" },
      "cli-2": { name: "Automotive & Parts Manufacturing", sector: "Automotive Components" },
      "cli-3": { name: "Food & Beverage Industry", sector: "Food Processing / GMP" },
      "cli-4": { name: "Logistics & Warehousing", sector: "Transport / Distribution" },
      "cli-5": { name: "Construction & Structural Engineering", sector: "Construction / Height Work" },
      "cli-6": { name: "Healthcare & Hospitality", sector: "Hospitals / Services" }
    },
    zh: {
      "cli-1": { name: "石油化工与能源行业", sector: "石化 / 炼油" },
      "cli-2": { name: "汽车及零部件制造行业", sector: "汽车零部件生产" },
      "cli-3": { name: "食品与饮料加工行业", sector: "食品工厂 / GMP" },
      "cli-4": { name: "物流与仓储行业", sector: "交通运输 / 仓储中心" },
      "cli-5": { name: "建筑与钢结构工程行业", sector: "工程建设 / 高空作业" },
      "cli-6": { name: "医疗与服务行业", sector: "医院机构 / 综合服务" }
    }
  };

  const TESTIMONIAL_TRANSLATIONS = {
    en: {
      "tes-1": {
        quote: "The instructors are highly knowledgeable and explain complex topics clearly so our team can apply them directly on site.",
        authorRole: "Safety Manager",
        companyType: "Petrochemical Industry Organization"
      },
      "tes-2": {
        quote: "Comprehensive legal coverage with real-world case studies that truly raise employee safety awareness.",
        authorRole: "Human Resources Department",
        companyType: "Automotive Parts Manufacturer"
      },
      "tes-3": {
        quote: "Flexible In-House training tailored to our factory operations, complete with thorough post-training documentation.",
        authorRole: "Plant Manager",
        companyType: "Food Manufacturing Organization"
      }
    },
    zh: {
      "tes-1": {
        quote: "讲师团队专业素养高，讲解通俗易懂，员工能够将所学安全技能直接应用到一线现场作业中。",
        authorRole: "安全部门经理",
        companyType: "石油化工行业企业"
      },
      "tes-2": {
        quote: "课程内容全面覆盖泰国法律法规与行业标准，结合真实事故案例，有效提升了员工的安全意识。",
        authorRole: "人力资源部",
        companyType: "汽车零部件制造企业"
      },
      "tes-3": {
        quote: "企业定制内训服务非常灵活，完全贴合工厂实际工况，训后证书及跟进服务齐全到位。",
        authorRole: "工厂厂长",
        companyType: "食品加工行业企业"
      }
    }
  };

  const LOCATION_TRANSLATIONS = {
    en: {
      "ปทุมธานี": "Pathum Thani",
      "ชลบุรี": "Chonburi",
      "ระยอง": "Rayong",
      "กรุงเทพฯ": "Bangkok",
      "กรุงเทพมหานคร": "Bangkok",
      "สมุทรปราการ": "Samut Prakan",
      "พระนครศรีอยุธยา": "Ayutthaya",
      "นครปฐม": "Nakhon Pathom",
      "Online": "Online",
      "ศูนย์ฝึกอบรม ทียู โดม พลาซ่า (ม.ธรรมศาสตร์ รังสิต)": "TU Dome Plaza Training Center (Thammasat Rangsit)",
      "ฐานฝึกที่สูง The One Safety ทียู โดม รังสิต": "The One Safety Height Training Tower, TU Dome Rangsit",
      "ศูนย์ฝึก IRATA Thai Rope Access (รังสิต)": "IRATA Thai Rope Access Center (Rangsit)",
      "ศูนย์ฝึกอบรมภาคตะวันออก (นิคมฯ อมตะซิตี้ ชลบุรี)": "Eastern Training Center (Amata City Chonburi)",
      "อบรมออนไลน์ผ่านระบบ Zoom Live": "Live Online via Zoom",
      "ศูนย์ฝึกอบรม จ.ปทุมธานี": "Pathum Thani Training Center",
      "นิคมฯ จ.ชลบุรี": "Chonburi Industrial Estate",
      "ศูนย์ฝึกอบรม ทียู โดม รังสิต": "TU Dome Rangsit Training Center",
      "อบรมภายในองค์กร (In-House)": "On-Site Corporate Training (In-House)"
    },
    zh: {
      "ปทุมธานี": "巴吞他尼府",
      "ชลบุรี": "春武里府",
      "ระยอง": "罗勇府",
      "กรุงเทพฯ": "曼谷",
      "กรุงเทพมหานคร": "曼谷",
      "สมุทรปราการ": "北榄府",
      "พระนครศรีอยุธยา": "大城府",
      "นครปฐม": "佛统府",
      "Online": "线上直播 (Online)",
      "ศูนย์ฝึกอบรม ทียู โดม พลาซ่า (ม.ธรรมศาสตร์ รังสิต)": "法政大学兰实校区 TU Dome Plaza 培训中心",
      "ฐานฝึกที่สูง The One Safety ทียู โดม รังสิต": "THE ONE 兰实 TU Dome 高空作业实训基地",
      "ศูนย์ฝึก IRATA Thai Rope Access (รังสิต)": "IRATA 泰国国际绳索培训中心（兰实）",
      "ศูนย์ฝึกอบรมภาคตะวันออก (นิคมฯ อมตะซิตี้ ชลบุรี)": "泰国东部培训中心（春武里安美德工业园）",
      "อบรมออนไลน์ผ่านระบบ Zoom Live": "Zoom 实时在线直播授课",
      "ศูนย์ฝึกอบรม จ.ปทุมธานี": "巴吞他尼府培训中心",
      "นิคมฯ จ.ชลบุรี": "春武里府工业园区",
      "ศูนย์ฝึกอบรม ทียู โดม รังสิต": "兰实 TU Dome 培训中心",
      "อบรมภายในองค์กร (In-House)": "企业厂区内训（In-House）"
    }
  };

  const LICENSE_TRANSLATIONS = {
    en: {
      "ใบอนุญาต จป.หัวหน้างาน": "Supervisor Safety Officer License",
      "ใบอนุญาต จป.บริหาร": "Management Safety Officer License",
      "ระบบบริหารคุณภาพมาตรฐานสากล": "International Quality Management System",
      "กรมสวัสดิการและคุ้มครองแรงงาน": "Department of Labour Protection and Welfare",
      "มาตรฐานรับรองคุณภาพ": "Quality Management Standard"
    },
    zh: {
      "ใบอนุญาต จป.หัวหน้างาน": "主管级安全员培训许可",
      "ใบอนุญาต จป.บริหาร": "管理层安全员培训许可",
      "ระบบบริหารคุณภาพมาตรฐานสากล": "国际质量管理体系认证",
      "กรมสวัสดิการและคุ้มครองแรงงาน": "泰国劳工保护与福利部",
      "มาตรฐานรับรองคุณภาพ": "国际认证标准"
    }
  };

  const SITE_TRANSLATIONS = {
    en: {
      brandSubtitle: "SAFETY TRAINING",
      companyFullNameTh: "THE ONE SAFETY TRAINING CO., LTD.",
      heroSloganTh: "From Knowledge to Mindset. From Mindset to Safety.",
      announcementText: "Monthly registration open for Safety Officer, Committee & Working at Height courses — Tax invoice & 200% tax deduction eligible.",
      heroEyebrow: "Occupational Safety Training Center • Licenses 1301-03-2569-0154 / 1302-03-2569-0148 • ISO 9001:2015",
      heroTitle: "Comprehensive Occupational Safety Training — Statutory & International Standards",
      heroDescription: "Occupational safety, health, and safety management training center for industrial organizations — Public, In-House, and Online by officially registered instructors.",
      address: "Building A, 3rd Floor, TU Dome Plaza (Thammasat Rangsit), Chiang Rak Rd., Khlong Luang, Pathum Thani 12120",
      taxBenefitNote: "Employers can claim a 200% corporate tax deduction for accredited skill development training under Thai law.",
      officeHoursWeekday: "Monday – Friday, 08:30 – 17:30",
      officeHoursWeekend: "Closed on Saturdays, Sundays & Public Holidays",
      homeProjectsHighlights: [
        "Extensive experience delivering safety training across diverse industrial sectors",
        "Focused on hands-on practical training for real workplace application",
        "Customized curriculum aligned with each organization's tasks and risk profile"
      ],
      aboutWhoWeAre: "An occupational safety, health, and working environment training and consultancy center dedicated to building safety knowledge and mindset at every organizational level for sustainable safety excellence.",
      aboutVision: "To be a nationally trusted occupational safety training center and a long-term partner in sustainable workplace safety development.",
      aboutMission: [
        "Deliver high-quality training compliant with Thai laws and international standards",
        "Develop safety knowledge, practical skills, and proactive safety mindset",
        "Consult and support organizations in elevating safety management systems",
        "Foster a strong, sustainable safety culture across workplaces"
      ],
      aboutExpertise: [
        { icon: "helmet", title: "Safety Officer Training (All Levels)", subtitle: "Supervisor / Management / Technical" },
        { icon: "committee", title: "Safety Committee (KPO)", subtitle: "Statutory committee setup & training" },
        { icon: "iso", title: "ISO 45001 / 9001 Systems", subtitle: "System design & internal auditing" },
        { icon: "chemical", title: "Hazardous Chemical Safety", subtitle: "GHS / SDS / Spill response" },
        { icon: "fire", title: "Fire & Emergency Response", subtitle: "Basic firefighting & evacuation drills" },
        { icon: "special", title: "Specialized High-Risk Work", subtitle: "Height / IRATA / Confined Space / Crane / Forklift" }
      ],
      aboutCertifications: [
        "Certified under ISO 9001:2015 International Quality Management System",
        "Registered training provider (Supervisor Safety Officer 1301-03-2569-0154 & Management Safety Officer 1302-03-2569-0148)",
        "Full compliance with Thai statutory occupational safety standards"
      ],
      aboutWhyChooseUs: [
        "Registered expert instructors with hands-on industrial experience",
        "Comprehensive curriculum covering statutory & international standards",
        "Flexible delivery formats (Public / In-House / Online)",
        "Modern, easy-to-apply learning materials for real job sites",
        "Official certificates, tax invoices (200% tax deduction), and post-training advisory"
      ],
      serviceFormats: [
        {
          id: "svc-public",
          icon: "public",
          title: "Public Training",
          subtitle: "Scheduled open courses for individuals & teams",
          imageUrl: "assets/training-classroom.jpg",
          bullets: [
            "Full range of statutory safety courses",
            "Regular monthly open-enrollment calendar",
            "Open for individuals and corporate delegates",
            "Official DLPW-compliant certificates awarded"
          ],
          ctaText: "View Schedule",
          targetView: "schedule"
        },
        {
          id: "svc-inhouse",
          icon: "inhouse",
          title: "In-House Training",
          subtitle: "On-site customized training for companies & factories",
          imageUrl: "assets/training-kpo.jpg",
          bullets: [
            "Customized to your machinery, hazards, and site needs",
            "Instructors and practical training gear brought to your site",
            "Focused on direct real-world workplace application",
            "Cost-effective per trainee & 200% tax deductible"
          ],
          ctaText: "Request Quote",
          targetView: "quote-inhouse"
        },
        {
          id: "svc-online",
          icon: "online",
          title: "Online Training",
          subtitle: "Live interactive online classes anywhere, anytime",
          imageUrl: "assets/training-online.jpg",
          bullets: [
            "Delivered live via Zoom Interactive",
            "Complete curriculum, clear and engaging",
            "Supports multi-branch teams simultaneously",
            "Official certificates for legally eligible online courses"
          ],
          ctaText: "Online Courses",
          targetView: "courses-online"
        }
      ],
      additionalServices: [
        { icon: "clipboard", text: "Occupational safety and health management consulting for establishments" },
        { icon: "iso", text: "ISO 45001 and ISO 9001 system implementation and advisory" },
        { icon: "risk", text: "Risk Assessment / JSA and statutory safety documentation" },
        { icon: "book", text: "Custom corporate training materials matched to your site equipment" },
        { icon: "fire", text: "Hands-on emergency drills (firefighting, evacuation, height rescue)" }
      ],
      serviceAdvantages: [
        { icon: "instructors", title: "Expert Instructors", subtitle: "Real industrial field experience" },
        { icon: "shield", title: "Complete Curriculum", subtitle: "Statutory & international standards" },
        { icon: "gear", title: "High Flexibility", subtitle: "Tailored to your operations" },
        { icon: "growth", title: "Measurable Safety", subtitle: "Reduce risk & elevate compliance" }
      ],
      serviceProcess: [
        { step: "1", title: "Needs Consultation", subtitle: "Analyze required courses & headcount" },
        { step: "2", title: "Proposal & Design", subtitle: "Prepare tailored syllabus & quotation" },
        { step: "3", title: "Confirm Schedule", subtitle: "Coordinate dates, times & venue" },
        { step: "4", title: "Training Delivery", subtitle: "Theory & hands-on practical training" },
        { step: "5", title: "Assessment & Certificates", subtitle: "Issue certificates & compliance reports" },
        { step: "6", title: "Post-Training Support", subtitle: "Ongoing advisory after completion" }
      ],
      projectStats: [
        { icon: "courses", value: "16+ Courses", label: "Statutory & Standard Courses" },
        { icon: "formats", value: "3 Formats", label: "Public / In-House / Online" },
        { icon: "iso", value: "ISO 9001:2015", label: "International Quality System" },
        { icon: "nationwide", value: "Nationwide", label: "Service Across Thailand" }
      ],
      pageBanners: {
        about: {
          titleTh: "About Us",
          titleEn: "THE ONE SAFETY TRAINING",
          subtitle: "Occupational safety, health, and safety management training provider for industrial organizations.",
          imageUrl: "assets/office-building.jpg"
        },
        courses: {
          titleTh: "Training Courses",
          titleEn: "Our Training Courses",
          subtitle: "Comprehensive safety, occupational health, and management training compliant with Thai law and international standards.",
          imageUrl: "assets/training-classroom.jpg"
        },
        schedule: {
          titleTh: "Training Schedule",
          titleEn: "Public & Online Calendar",
          subtitle: "Upcoming safety, occupational health, and compliance training dates for individuals and organizations.",
          imageUrl: "assets/schedule-banner.jpg"
        },
        services: {
          titleTh: "Corporate Training Services",
          titleEn: "Public • In-House • Online",
          subtitle: "End-to-end occupational safety and standards training tailored for organizations of every size.",
          imageUrl: "assets/training-height.jpg"
        },
        knowledge: {
          titleTh: "Safety Knowledge Hub",
          titleEn: "Compliance & Law Directory",
          subtitle: "Factory compliance assessment tool, Thai safety law search, and registered instructor profiles.",
          imageUrl: "assets/training-kpo.jpg"
        },
        projects: {
          titleTh: "Projects & Clients",
          titleEn: "Our Track Record",
          subtitle: "Safety, health, and compliance training delivered to industrial organizations nationwide.",
          imageUrl: "assets/training-classroom.jpg"
        },
        contact: {
          titleTh: "Contact Us",
          titleEn: "Get in Touch",
          subtitle: "Contact our team for course details, quotations, or corporate safety training consultation.",
          imageUrl: "assets/contact-helmet.jpg"
        }
      },
      statsLabels: [
        "Labor Dept. License",
        "Quality System",
        "Certified Courses"
      ]
    },
    zh: {
      brandSubtitle: "SAFETY TRAINING",
      companyFullNameTh: "THE ONE 职业安全培训有限公司",
      heroSloganTh: "从知识到理念，从理念到安全",
      announcementText: "本月安全员、安全委员会及高空作业课程火热报名中 — 可开具税务发票并依法享受 200% 培训税务抵扣。",
      heroEyebrow: "职业安全培训中心 • 劳工部许可 1301-03-2569-0154 / 1302-03-2569-0148 • ISO 9001:2015",
      heroTitle: "一站式职业安全培训服务——全面符合泰国法规与国际标准",
      heroDescription: "面向工业企业提供职业安全、卫生与安全管理体系培训，涵盖公开课（Public）、企业内训（In-House）及线上课程，由官方注册讲师全程授课。",
      address: "泰国巴吞他尼府空銮县法政大学兰实校区 TU Dome Plaza A 栋 3 楼 12120",
      taxBenefitNote: "企业员工技能发展培训费用可依法享受 200% 企业所得税抵扣优惠。",
      officeHoursWeekday: "周一至周五 08:30 – 17:30",
      officeHoursWeekend: "周六、周日及泰国法定节假日休息",
      homeProjectsHighlights: [
        "拥有服务各类工业与制造企业的丰富安全培训经验",
        "注重现场实操演练（Practical Training），学以致用",
        "可根据企业实际工况与作业风险定制专属课程"
      ],
      aboutWhoWeAre: "一家专注于职业安全、卫生与工作环境领域的专业培训与咨询机构，致力于为企业各层级人员构建系统的安全知识与安全理念，持续提升企业安全管理水平。",
      aboutVision: "成为泰国深受企业信赖的职业安全培训中心，以及助力企业安全可持续发展的长期战略伙伴。",
      aboutMission: [
        "提供符合泰国法律法规与国际标准的高品质安全培训",
        "全面提升员工的安全知识、实操技能与主动安全意识",
        "为企业升级安全管理体系提供专业咨询与合规支持",
        "在工作场所持续培育并推广积极的安全文化"
      ],
      aboutExpertise: [
        { icon: "helmet", title: "各级安全员培训", subtitle: "主管级 / 管理层 / 技术级" },
        { icon: "committee", title: "企业安全委员会 (KPO)", subtitle: "依法设立与全员委任培训" },
        { icon: "iso", title: "ISO 45001 / 9001 体系", subtitle: "体系辅导与内审员培训" },
        { icon: "chemical", title: "危险化学品安全", subtitle: "GHS / SDS / 泄漏应急响应" },
        { icon: "fire", title: "消防与应急救援", subtitle: "初级灭火与疏散逃生演练" },
        { icon: "special", title: "特种高危作业安全", subtitle: "高空 / IRATA / 受限空间 / 起重机 / 叉车" }
      ],
      aboutCertifications: [
        "通过 ISO 9001:2015 国际质量管理体系认证",
        "泰国劳工部官方注册培训机构（主管级许可 1301-03-2569-0154、管理层许可 1302-03-2569-0148）",
        "严格遵循泰国职业安全法律法规与行业标准开展培训"
      ],
      aboutWhyChooseUs: [
        "官方注册资深讲师团队，具备多年一线工业安全实战经验",
        "课程体系完备，全面涵盖泰国法定课程与国际认证标准",
        "培训模式灵活多样（公开课 / 企业内训 / 线上直播）",
        "教材生动实用、贴近现场工况，培训后可立即落地应用",
        "颁发合规证书、开具税务发票（享 200% 税务抵扣）并提供训后咨询"
      ],
      serviceFormats: [
        {
          id: "svc-public",
          icon: "public",
          title: "Public Training",
          subtitle: "公开课 — 按月度排期开班，个人及团队均可报名",
          imageUrl: "assets/training-classroom.jpg",
          bullets: [
            "全面覆盖泰国法定各分类安全课程",
            "按固定月度培训日程准时开班",
            "支持个人报名及企业选派员工参训",
            "结业后颁发符合劳工部格式之官方证书"
          ],
          ctaText: "查看日程",
          targetView: "schedule"
        },
        {
          id: "svc-inhouse",
          icon: "inhouse",
          title: "In-House Training",
          subtitle: "企业内训 — 讲师上门为公司/工厂定制授课",
          imageUrl: "assets/training-kpo.jpg",
          bullets: [
            "根据企业设备工况与安全需求量身定制大纲",
            "讲师携带全套实操装备赴企业现场授课",
            "紧贴厂区实际作业场景，注重实操应用",
            "大幅降低人均培训成本，并可享 200% 税务抵扣"
          ],
          ctaText: "索取报价",
          targetView: "quote-inhouse"
        },
        {
          id: "svc-online",
          icon: "online",
          title: "Online Training",
          subtitle: "线上课程 — 随时随地在线互动学习",
          imageUrl: "assets/training-online.jpg",
          bullets: [
            "通过 Zoom Live 实时互动系统授课",
            "完整涵盖法定课程要点，清晰易懂",
            "支持企业多厂区员工同步在线参训",
            "依法规许可课程颁发官方认证结业证书"
          ],
          ctaText: "线上课程",
          targetView: "courses-online"
        }
      ],
      additionalServices: [
        { icon: "clipboard", text: "企业职业安全与健康管理体系常年顾问咨询" },
        { icon: "iso", text: "ISO 45001 与 ISO 9001 管理体系建立与辅导服务" },
        { icon: "risk", text: "作业风险评估（Risk Assessment / JSA）及安全合规文件编制" },
        { icon: "book", text: "贴合企业现场机械设备定制专属培训教材与课程" },
        { icon: "fire", text: "企业应急预案实操演练（消防灭火、疏散逃生、高空救援）" }
      ],
      serviceAdvantages: [
        { icon: "instructors", title: "资深讲师团队", subtitle: "具备真实工业现场经验" },
        { icon: "shield", title: "课程内容完备", subtitle: "符合泰国法规与国际标准" },
        { icon: "gear", title: "高度灵活定制", subtitle: "按企业工况量身调整" },
        { icon: "growth", title: "切实提升安全", subtitle: "降低事故风险与合规隐患" }
      ],
      serviceProcess: [
        { step: "1", title: "需求沟通调研", subtitle: "分析适用课程与参训人数" },
        { step: "2", title: "方案设计与报价", subtitle: "出具定制课程大纲与报价单" },
        { step: "3", title: "确认排期与场地", subtitle: "确定培训日期、时间与地点" },
        { step: "4", title: "讲师实施培训", subtitle: "理论讲授与现场实操演练" },
        { step: "5", title: "考核与颁发证书", subtitle: "交付结业证书及培训总结报告" },
        { step: "6", title: "训后跟踪与咨询", subtitle: "结业后持续提供法规顾问支持" }
      ],
      projectStats: [
        { icon: "courses", value: "16+ 门课程", label: "泰国法定与国际标准课程" },
        { icon: "formats", value: "3 种模式", label: "公开课 / 企业内训 / 线上课" },
        { icon: "iso", value: "ISO 9001:2015", label: "国际质量管理体系认证" },
        { icon: "nationwide", value: "覆盖全国", label: "服务遍及泰国各地工业区" }
      ],
      pageBanners: {
        about: {
          titleTh: "关于我们",
          titleEn: "About Us",
          subtitle: "专注于工业企业职业安全、健康与安全管理体系的专业培训机构。",
          imageUrl: "assets/office-building.jpg"
        },
        courses: {
          titleTh: "培训课程",
          titleEn: "Our Training Courses",
          subtitle: "全面符合泰国安全法规与国际标准的职业安全、健康及管理体系培训课程。",
          imageUrl: "assets/training-classroom.jpg"
        },
        schedule: {
          titleTh: "培训日程",
          titleEn: "Training Schedule",
          subtitle: "面向个人学员与企业团队的职业安全及标准体系月度开班排期。",
          imageUrl: "assets/schedule-banner.jpg"
        },
        services: {
          titleTh: "企业定制培训服务",
          titleEn: "Corporate Training Services",
          subtitle: "为各类规模企业提供一站式职业安全与标准认证培训，可按需量身定制。",
          imageUrl: "assets/training-height.jpg"
        },
        knowledge: {
          titleTh: "安全知识库",
          titleEn: "Safety Knowledge Hub",
          subtitle: "工厂安全法规合规自测工具、泰国安全法规检索库及注册讲师团队介绍。",
          imageUrl: "assets/training-kpo.jpg"
        },
        projects: {
          titleTh: "项目案例与客户",
          titleEn: "Our Projects & Clients",
          subtitle: "为泰国各地众多工业企业提供职业安全、卫生与标准体系培训的真实实绩。",
          imageUrl: "assets/training-classroom.jpg"
        },
        contact: {
          titleTh: "联系我们",
          titleEn: "Contact Us",
          subtitle: "欢迎咨询课程详情、索取正式报价单或预约企业内训顾问服务，我们的团队竭诚为您服务。",
          imageUrl: "assets/contact-helmet.jpg"
        }
      },
      statsLabels: [
        "劳工部培训许可",
        "国际质量体系",
        "标准认证课程"
      ]
    }
  };

  const EN_MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const EN_MONTHS_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const TH_MONTHS_SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  const TH_MONTHS_FULL = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

  function t(key, vars) {
    const dict = UI_STRINGS[currentLang] || UI_STRINGS.th;
    let str = dict[key] != null ? dict[key] : (UI_STRINGS.th[key] != null ? UI_STRINGS.th[key] : key);
    if (vars) {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(vars[k]));
      });
    }
    return str;
  }

  function applyStaticTranslations() {
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : currentLang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria-label");
      if (key) el.setAttribute("aria-label", t(key));
    });
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      const active = btn.dataset.setLang === currentLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function setLang(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) return currentLang;
    currentLang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch (_e) {}
    applyStaticTranslations();
    return currentLang;
  }

  function localizeText(text) {
    if (!text || currentLang === "th") return text;
    const raw = String(text).trim();
    const map = LOCATION_TRANSLATIONS[currentLang] || {};
    if (map[raw]) return map[raw];
    const licMap = LICENSE_TRANSLATIONS[currentLang] || {};
    if (licMap[raw]) return licMap[raw];
    return text;
  }

  function localizeDateLabel(label) {
    if (!label || currentLang === "th") return label;
    const raw = String(label).trim();
    const m = raw.match(/^(ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)\s*(\d{4})$/);
    if (m) {
      const mIdx = TH_MONTHS_SHORT.indexOf(m[1]);
      const beYear = Number(m[2]);
      const ceYear = beYear > 2400 ? beYear - 543 : beYear;
      if (mIdx >= 0) {
        if (currentLang === "zh") return `${ceYear}年${mIdx + 1}月`;
        if (currentLang === "en") return `${EN_MONTHS_SHORT[mIdx]} ${ceYear}`;
      }
    }
    return raw;
  }

  function localizeTimeRange(tr) {
    if (!tr || currentLang === "th") return tr;
    return String(tr).replace(/\s*น\.\s*$/u, "").trim();
  }

  function localizeCategory(cat) {
    if (!cat || currentLang === "th") return cat;
    const tr = CATEGORY_TRANSLATIONS[currentLang] && CATEGORY_TRANSLATIONS[currentLang][cat.id];
    return tr ? Object.assign({}, cat, tr) : cat;
  }

  function localizeCourse(course) {
    if (!course || currentLang === "th") return course;
    const tr = COURSE_TRANSLATIONS[currentLang] && COURSE_TRANSLATIONS[currentLang][course.id];
    return tr ? Object.assign({}, course, tr) : course;
  }

  function localizeLaw(law) {
    if (!law || currentLang === "th") return law;
    const tr = LAW_TRANSLATIONS[currentLang] && LAW_TRANSLATIONS[currentLang][law.id];
    return tr ? Object.assign({}, law, tr) : law;
  }

  function localizeFactor(factor) {
    if (!factor || currentLang === "th") return factor;
    const tr = FACTOR_TRANSLATIONS[currentLang] && FACTOR_TRANSLATIONS[currentLang][factor.id];
    return tr ? Object.assign({}, factor, tr) : factor;
  }

  function localizeSchedule(sch) {
    if (!sch || currentLang === "th") return sch;
    return Object.assign({}, sch, {
      province: localizeText(sch.province),
      location: localizeText(sch.location),
      timeRange: localizeTimeRange(sch.timeRange)
    });
  }

  const GALLERY_IMAGE_TO_ID = {
    "assets/training-height.jpg": "gal-1",
    "assets/training-height.png": "gal-1",
    "assets/training-fire.jpg": "gal-2",
    "assets/training-fire.png": "gal-2",
    "assets/training-classroom.jpg": "gal-3",
    "assets/training-classroom.png": "gal-3",
    "assets/training-real-jorpor-sup-group.jpg": "gal-4",
    "assets/training-real-kpo-group-th.jpg": "gal-5",
    "assets/training-real-health-law-bilingual.jpg": "gal-6",
    "assets/training-real-crane-safety-class.jpg": "gal-7",
    "assets/training-real-safety-personnel-bilingual.jpg": "gal-8",
    "assets/training-real-kpo-group-bilingual.jpg": "gal-9",
    "assets/training-real-kpo-classroom-bilingual.jpg": "gal-10"
  };

  const PROJECT_IMAGE_TO_ID = {
    "assets/training-real-jorpor-sup-group.jpg": "prj-1",
    "assets/training-classroom.jpg": "prj-1",
    "assets/training-fire.jpg": "prj-2",
    "assets/training-chemical.jpg": "prj-3",
    "assets/training-online.jpg": "prj-4",
    "assets/training-height.jpg": "prj-5",
    "assets/training-real-kpo-group-th.jpg": "prj-6",
    "assets/training-kpo.jpg": "prj-6"
  };

  function normalizeAssetKey(url) {
    return String(url || "")
      .trim()
      .replace(/^(\.\.\/|\.\/)+/, "")
      .replace(/\?.*$/, "")
      .toLowerCase();
  }

  function localizeGallerySlide(slide) {
    if (!slide || currentLang === "th") return slide;
    const dict = GALLERY_TRANSLATIONS[currentLang] || {};
    const mappedId = GALLERY_IMAGE_TO_ID[normalizeAssetKey(slide.imageUrl)];
    const tr = dict[slide.id] || (mappedId && dict[mappedId]);
    if (tr) return Object.assign({}, slide, tr);
    return Object.assign({}, slide, {
      dateLabel: localizeDateLabel(slide.dateLabel),
      location: localizeText(slide.location)
    });
  }

  function localizeProject(proj) {
    if (!proj || currentLang === "th") return proj;
    const dict = PROJECT_TRANSLATIONS[currentLang] || {};
    const mappedId = PROJECT_IMAGE_TO_ID[normalizeAssetKey(proj.imageUrl)];
    const tr = dict[proj.id] || (mappedId && dict[mappedId]);
    if (tr) return Object.assign({}, proj, tr);
    return Object.assign({}, proj, {
      dateLabel: localizeDateLabel(proj.dateLabel),
      location: localizeText(proj.location)
    });
  }

  function localizeClient(cli) {
    if (!cli || currentLang === "th") return cli;
    const tr = CLIENT_TRANSLATIONS[currentLang] && CLIENT_TRANSLATIONS[currentLang][cli.id];
    return tr ? Object.assign({}, cli, tr) : cli;
  }

  function localizeTestimonial(tes) {
    if (!tes || currentLang === "th") return tes;
    const tr = TESTIMONIAL_TRANSLATIONS[currentLang] && TESTIMONIAL_TRANSLATIONS[currentLang][tes.id];
    return tr ? Object.assign({}, tes, tr) : tes;
  }

  const INSTRUCTOR_TRANSLATIONS = {
    en: {},
    zh: {}
  };

  const DEFAULT_CUSTOM_TITLES = {};

  function localizeInstructor(ins) {
    if (!ins || currentLang === "th") return ins;
    const tr = INSTRUCTOR_TRANSLATIONS[currentLang] && INSTRUCTOR_TRANSLATIONS[currentLang][ins.id];
    if (!tr) return ins;
    const merged = Object.assign({}, ins, tr);
    const seedTitles = DEFAULT_CUSTOM_TITLES[ins.id];
    const currentTitles = Array.isArray(ins.customSections) ? ins.customSections.map((s) => String(s && s.title || "")) : [];
    const matchesSeed = seedTitles && currentTitles.length === seedTitles.length && seedTitles.every((tStr, i) => currentTitles[i] === tStr);
    if (!matchesSeed) {
      merged.customSections = ins.customSections || [];
    }
    return merged;
  }

  function localizeSiteSettings(s) {
    if (!s || currentLang === "th") return s;
    const tr = SITE_TRANSLATIONS[currentLang];
    if (!tr) return s;
    const nextStats = Array.isArray(s.stats)
      ? s.stats.map((st, idx) => ({
          label: tr.statsLabels[idx] || st.label,
          value: st.value
        }))
      : s.stats;
    const nextLicenses = Array.isArray(s.licenses)
      ? s.licenses.map((lic) => Object.assign({}, lic, {
          label: localizeText(lic.label),
          issuer: localizeText(lic.issuer)
        }))
      : s.licenses;
    return Object.assign({}, s, {
      brandSubtitle: tr.brandSubtitle || s.brandSubtitle,
      companyFullNameTh: tr.companyFullNameTh || s.companyFullNameTh,
      heroSloganTh: tr.heroSloganTh || s.heroSloganTh,
      announcementText: tr.announcementText || s.announcementText,
      heroEyebrow: tr.heroEyebrow || s.heroEyebrow,
      heroTitle: tr.heroTitle || s.heroTitle,
      heroDescription: tr.heroDescription || s.heroDescription,
      address: tr.address || s.address,
      taxBenefitNote: tr.taxBenefitNote || s.taxBenefitNote,
      officeHoursWeekday: tr.officeHoursWeekday || s.officeHoursWeekday,
      officeHoursWeekend: tr.officeHoursWeekend || s.officeHoursWeekend,
      homeProjectsHighlights: tr.homeProjectsHighlights || s.homeProjectsHighlights,
      aboutWhoWeAre: tr.aboutWhoWeAre || s.aboutWhoWeAre,
      aboutVision: tr.aboutVision || s.aboutVision,
      aboutMission: tr.aboutMission || s.aboutMission,
      aboutExpertise: tr.aboutExpertise || s.aboutExpertise,
      aboutCertifications: tr.aboutCertifications || s.aboutCertifications,
      aboutWhyChooseUs: tr.aboutWhyChooseUs || s.aboutWhyChooseUs,
      serviceFormats: tr.serviceFormats || s.serviceFormats,
      additionalServices: tr.additionalServices || s.additionalServices,
      serviceAdvantages: tr.serviceAdvantages || s.serviceAdvantages,
      serviceProcess: tr.serviceProcess || s.serviceProcess,
      projectStats: tr.projectStats || s.projectStats,
      pageBanners: tr.pageBanners || s.pageBanners,
      licenses: nextLicenses,
      stats: nextStats
    });
  }

  function formatDate(isoDate) {
    if (!isoDate) return "-";
    const parts = String(isoDate).split("-");
    if (parts.length !== 3) return isoDate;
    const yearNum = Number(parts[0]);
    const monthIdx = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    if (currentLang === "en") {
      return `${day} ${EN_MONTHS_SHORT[monthIdx] || parts[1]} ${yearNum}`;
    }
    if (currentLang === "zh") {
      return `${yearNum}年${Number(parts[1])}月${day}日`;
    }
    return `${day} ${TH_MONTHS_SHORT[monthIdx] || parts[1]} ${yearNum + 543}`;
  }

  function formatDateRange(startDate, endDate) {
    if (!startDate) return "-";
    if (!endDate || startDate === endDate) return formatDate(startDate);
    const s = startDate.split("-");
    const e = endDate.split("-");
    if (s.length === 3 && e.length === 3 && s[0] === e[0] && s[1] === e[1]) {
      const y = Number(s[0]);
      const mIdx = Number(s[1]) - 1;
      if (currentLang === "en") {
        return `${Number(s[2])}–${Number(e[2])} ${EN_MONTHS_SHORT[mIdx] || s[1]} ${y}`;
      }
      if (currentLang === "zh") {
        return `${y}年${Number(s[1])}月${Number(s[2])}–${Number(e[2])}日`;
      }
      return `${Number(s[2])}-${Number(e[2])} ${TH_MONTHS_SHORT[mIdx] || s[1]} ${y + 543}`;
    }
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  }

  function formatMonthKey(monthKey) {
    const parts = String(monthKey || "").split("-");
    if (parts.length !== 2) return monthKey;
    const y = Number(parts[0]);
    const mIdx = Number(parts[1]) - 1;
    if (currentLang === "en") return `${EN_MONTHS_FULL[mIdx] || parts[1]} ${y}`;
    if (currentLang === "zh") return `${y}年${Number(parts[1])}月`;
    return `${TH_MONTHS_FULL[mIdx] || parts[1]} ${y + 543}`;
  }

  window.TheOneSafetyI18n = {
    getLang: () => currentLang,
    setLang,
    t,
    applyStaticTranslations,
    localizeText,
    localizeDateLabel,
    localizeTimeRange,
    localizeCategory,
    localizeCourse,
    localizeLaw,
    localizeFactor,
    localizeSchedule,
    localizeGallerySlide,
    localizeProject,
    localizeClient,
    localizeTestimonial,
    localizeInstructor,
    localizeSiteSettings,
    formatDate,
    formatDateRange,
    formatMonthKey
  };
})();
