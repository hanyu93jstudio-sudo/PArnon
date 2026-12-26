(function () {
  const LANG_STORAGE_KEY = "the_one_safety_lang_v1";
  const SUPPORTED_LANGS = ["th", "en", "zh"];

  let currentLang = "th";
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) currentLang = saved;
  } catch (_e) {}

  const UI_STRINGS = {
    th: {
      "nav.home": "หน้าแรก",
      "nav.about": "เกี่ยวกับเรา",
      "nav.gallery": "ภาพการอบรม",
      "nav.courses": "หลักสูตรอบรม",
      "nav.schedule": "ตารางอบรม",
      "nav.services": "บริการองค์กร",
      "nav.knowledge": "คลังความรู้",
      "nav.assessment": "ประเมินกฎหมายโรงงาน",
      "nav.laws": "ค้นหากฎหมาย",
      "nav.instructors": "ประวัติผู้สอน",
      "nav.projects": "ผลงานและลูกค้า",
      "nav.contact": "ติดต่อเรา",
      "nav.registerCta": "สมัครอบรม",
      "utility.telPrefix": "โทร",
      "utility.register": "สมัครสมาชิก",
      "utility.memberLogin": "เข้าสู่ระบบสมาชิก",
      "utility.myHistory": "ประวัติของฉัน",
      "utility.logout": "ออกจากระบบ",
      "utility.hello": "สวัสดี,",
      "utility.adminLogin": "เข้าสู่ระบบ Admin The One safety",
      "utility.adminOpen": "เปิด Admin The One safety",
      "adminBar.title": "Admin The One safety (Admin Mode)",
      "adminBar.hint": "สามารถแก้ไขหลักสูตร ตารางอบรม และข้อมูลหน้าเว็บได้ทันที",
      "adminBar.openConsole": "เปิด Admin The One safety",
      "adminBar.addCourse": "+ เพิ่มหลักสูตร",
      "adminBar.logout": "ออกจากระบบ",
      "ann.tag": "ประกาศ",
      "hero.searchPlaceholder": "ค้นหาหลักสูตร เช่น จป.หัวหน้างาน, คปอ., ที่สูง, IRATA, ที่อับอากาศ...",
      "hero.searchBtn": "ค้นหาหลักสูตร",
      "hero.assessBtn": "ประเมินกฎหมายโรงงาน",
      "hero.viewCourses": "ดูหลักสูตรอบรม",
      "hero.viewLaws": "คลังกฎหมายความปลอดภัย",
      "hero.upcomingTitle": "รอบอบรมใกล้เปิดรับสมัคร",
      "hero.viewAll": "ดูทั้งหมด",
      "hero.noRounds": "ยังไม่มีรอบเปิดรับสมัครในขณะนี้",
      "hero.seatsLeft": "คงเหลือ {n} ที่นั่ง",
      "hero.bookBtn": "จอง",
      "courses.title": "หลักสูตรอบรมความปลอดภัยในการทำงาน",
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
      "courses.bahtPerPerson": "{price} บาท/ท่าน",
      "courses.detailBtn": "รายละเอียด",
      "courses.registerBtn": "สมัครอบรม",
      "courses.adminEdit": "แก้ไขหลักสูตร",
      "courses.adminShow": "เปิดแสดง",
      "courses.adminHide": "ซ่อน",
      "schedule.title": "ตารางอบรมประจำเดือน (Public & Online)",
      "schedule.subtitle": "ตรวจสอบวันที่เปิดอบรม ศูนย์ฝึกอบรม และจำนวนที่นั่งคงเหลือแบบเรียลไทม์",
      "schedule.allMonths": "ทุกเดือน",
      "schedule.allLocations": "ทุกจังหวัด / รูปแบบ",
      "schedule.colDate": "วันที่อบรม",
      "schedule.colCourse": "หลักสูตร",
      "schedule.colLocation": "สถานที่ / จังหวัด",
      "schedule.colPrice": "ราคา/ท่าน",
      "schedule.colSeats": "ที่นั่งคงเหลือ",
      "schedule.colStatus": "สถานะ",
      "schedule.colAction": "ดำเนินการ",
      "schedule.empty": "ไม่พบรอบอบรมตามตัวกรองที่เลือก",
      "schedule.showAll": "แสดงรอบอบรมทั้งหมด",
      "schedule.seatsUnit": "{left} / {cap} ที่นั่ง",
      "schedule.bookRound": "จองรอบนี้",
      "schedule.closedBtn": "ปิดรับ",
      "schedule.statusOpen": "เปิดรับสมัคร",
      "schedule.statusAlmostFull": "ใกล้เต็ม",
      "schedule.statusFull": "เต็มแล้ว",
      "schedule.statusClosed": "ปิดรับสมัคร",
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
      "courses.bahtShort": "บ.",
      "quiz.unitLaws": "{n} ฉบับ",
      "quiz.unitItems": "{n} รายการ",
      "quiz.unitCourses": "{n} หลักสูตร",
      "quiz.viewCourse": "ดูรายละเอียด",
      "quiz.viewLaw": "ดูข้อกฎหมาย",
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
      "footer.contactHeading": "ติดต่อฝ่ายฝึกอบรม",
      "footer.onlineHeading": "ช่องทางออนไลน์",
      "footer.emailLabel": "อีเมล:",
      "footer.lineLabel": "LINE Official:",
      "footer.copyrightSuffix": "ระบบจัดการหลักสูตรอบรมความปลอดภัยในการทำงาน",
      "footer.adminLink": "Admin The One safety",
      "modal.close": "ปิด",
      "modal.cancel": "ยกเลิก",
      "modal.registerCourse": "สมัครอบรม / ขอใบเสนอราคา",
      "detail.duration": "ระยะเวลาอบรม",
      "detail.publicPrice": "ราคา Public",
      "detail.inhouseFormat": "รูปแบบ In-House",
      "detail.legalRef": "กฎหมาย / มาตรฐานอ้างอิง",
      "detail.audience": "กลุ่มเป้าหมาย / คุณสมบัติผู้เข้าอบรม",
      "detail.syllabus": "หัวข้อการอบรม",
      "detail.deliverables": "สิ่งที่ผู้เข้าอบรมจะได้รับ",
      "detail.openRounds": "รอบอบรมที่เปิดรับสมัคร",
      "detail.noOpenRounds": "ยังไม่มีรอบ Public ที่เปิดรับสมัครขณะนี้ สามารถสอบถามเพื่อขอจัดอบรม In-House ได้ทันที",
      "detail.bookRound": "จองรอบนี้",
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
      "reg.company": "ชื่อบริษัท / หน่วยงาน",
      "reg.phone": "เบอร์โทรศัพท์ติดต่อ",
      "reg.email": "อีเมล",
      "reg.notes": "หมายเหตุเพิ่มเติม (เช่น วันที่สะดวก สถานที่ หรือข้อมูลออกใบกำกับภาษี)",
      "reg.submit": "ส่งข้อมูลการลงทะเบียน",
      "auth.title": "บัญชีสมาชิกสถานประกอบการ",
      "auth.subtitle": "สมัครสมาชิกฟรีเพื่อดูผลประเมินกฎหมายฉบับเต็มและบันทึกประวัติของบริษัท",
      "auth.tabRegister": "สมัครสมาชิกใหม่",
      "auth.tabLogin": "เข้าสู่ระบบ",
      "auth.tabForgot": "ลืมรหัสผ่าน",
      "auth.fullname": "ชื่อ-นามสกุล ผู้ติดต่อ",
      "auth.company": "ชื่อบริษัท / โรงงาน / สถานประกอบการ",
      "auth.phone": "เบอร์โทรศัพท์",
      "auth.emailLogin": "อีเมล (ใช้เข้าสู่ระบบ)",
      "auth.passwordMin": "รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)",
      "auth.submitRegister": "สมัครสมาชิกและใช้งานทันที",
      "auth.identifier": "อีเมล หรือ เบอร์โทรศัพท์",
      "auth.password": "รหัสผ่าน",
      "auth.submitLogin": "เข้าสู่ระบบ",
      "auth.forgotEmail": "อีเมลที่ใช้สมัครสมาชิก",
      "auth.forgotOtp": "รหัส OTP 6 หลัก (ส่งไปยังอีเมล)",
      "auth.requestOtp": "ขอรหัส OTP",
      "auth.forgotPhone": "เบอร์โทรศัพท์ที่ลงทะเบียนไว้",
      "auth.newPassword": "รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)",
      "auth.submitForgot": "ยืนยันตั้งรหัสผ่านใหม่",
      "portal.title": "ศูนย์สมาชิกสถานประกอบการ",
      "portal.tabOverview": "ประวัติประเมิน & ลงทะเบียน",
      "portal.tabRoster": "รายชื่อผู้เข้าอบรม & วุฒิบัตร",
      "portal.tabProfile": "ข้อมูลบริษัท & เปลี่ยนรหัสผ่าน",
      "adminLogin.title": "เข้าสู่ระบบ Admin The One safety",
      "adminLogin.hint": "ค่าเริ่มต้นสำหรับทดสอบ: ชื่อผู้ใช้ admin / รหัสผ่าน admin123 (เปลี่ยนรหัสได้ในแท็บตั้งค่า)",
      "adminLogin.username": "ชื่อผู้ใช้",
      "adminLogin.password": "รหัสผ่าน",
      "adminLogin.submit": "เข้าสู่ระบบ",
      "toast.langChanged": "เปลี่ยนภาษาเป็นภาษาไทยแล้ว",
      "toast.loggedOut": "ออกจากระบบเรียบร้อยแล้ว",
      "toast.regSubmitted": "ส่งข้อมูลการลงทะเบียนเรียบร้อยแล้ว",
      "toast.quizReset": "รีเซ็ตตัวเลือกแบบทดสอบแล้ว",
      "hero.licensesKicker": "ใบอนุญาตและการรับรองมาตรฐาน",
      "hero.licensesCount": "{n} รายการรับรอง",
      "gallery.eyebrow": "ภาพบรรยากาศจริงจากหน้างาน",
      "gallery.title": "ภาพกิจกรรมการอบรมที่ผ่านมา",
      "gallery.subtitle": "ประมวลภาพการฝึกอบรมทั้งภาคทฤษฎีและภาคปฏิบัติ ณ ศูนย์ฝึกอบรมและสถานประกอบการ",
      "gallery.empty": "ยังไม่มีภาพกิจกรรมการอบรมที่จะแสดงในขณะนี้",
      "gallery.play": "▶ เล่นสไลด์",
      "gallery.pause": "⏸ หยุดชั่วคราว",
      "gallery.expand": "⤢ ขยายภาพ",
      "gallery.manage": "+ เพิ่ม / จัดการภาพสไลด์",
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
      "floating.fbDefault": "ติดตามเพจ Facebook",
      "instructors.eyebrow": "ทีมวิทยากรผู้เชี่ยวชาญขึ้นทะเบียนถูกต้องตามกฎหมาย",
      "instructors.title": "ประวัติผู้สอนและวิทยากรผู้ทรงคุณวุฒิ",
      "instructors.subtitle": "ทำความรู้จักทีมวิทยากรผู้มีประสบการณ์ตรงในภาคอุตสาหกรรมและขึ้นทะเบียนตามประกาศกรมสวัสดิการฯ",
      "instructors.searchPlaceholder": "ค้นหาชื่อวิทยากร ความเชี่ยวชาญ หรือหลักสูตรที่สอน...",
      "instructors.foundCount": "พบ {n} ท่าน",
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
      "instructors.adminEdit": "แก้ไขผู้สอน"
    },
    en: {
      "nav.home": "Home",
      "nav.about": "About Us",
      "nav.gallery": "Gallery",
      "nav.courses": "Courses",
      "nav.schedule": "Schedule",
      "nav.services": "Services",
      "nav.knowledge": "Knowledge Hub",
      "nav.assessment": "Compliance Quiz",
      "nav.laws": "Safety Laws",
      "nav.instructors": "Instructors",
      "nav.projects": "Projects & Clients",
      "nav.contact": "Contact",
      "nav.registerCta": "Register",
      "utility.telPrefix": "Tel",
      "utility.register": "Register",
      "utility.memberLogin": "Member Login",
      "utility.myHistory": "My Portal",
      "utility.logout": "Log Out",
      "utility.hello": "Hello,",
      "utility.adminLogin": "Admin The One safety",
      "utility.adminOpen": "Open Admin The One safety",
      "adminBar.title": "Admin The One safety (Admin Mode)",
      "adminBar.hint": "Edit courses, schedules, and website content live.",
      "adminBar.openConsole": "Open Admin The One safety",
      "adminBar.addCourse": "+ Add Course",
      "adminBar.logout": "Log Out",
      "ann.tag": "Notice",
      "hero.searchPlaceholder": "Search courses e.g. Safety Officer, Committee, Working at Height, IRATA...",
      "hero.searchBtn": "Search Courses",
      "hero.assessBtn": "Factory Compliance Quiz",
      "hero.viewCourses": "Browse All Courses",
      "hero.viewLaws": "Safety Law Directory",
      "hero.upcomingTitle": "Upcoming Training Sessions",
      "hero.viewAll": "View All",
      "hero.noRounds": "No upcoming open sessions at the moment.",
      "hero.seatsLeft": "{n} seats left",
      "hero.bookBtn": "Book",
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
      "courses.bahtPerPerson": "{price} THB/person",
      "courses.detailBtn": "Details",
      "courses.registerBtn": "Register",
      "courses.adminEdit": "Edit Course",
      "courses.adminShow": "Show",
      "courses.adminHide": "Hide",
      "schedule.title": "Monthly Training Schedule (Public & Online)",
      "schedule.subtitle": "Check upcoming training dates, venues, and real-time seat availability.",
      "schedule.allMonths": "All Months",
      "schedule.allLocations": "All Locations / Formats",
      "schedule.colDate": "Training Date",
      "schedule.colCourse": "Course",
      "schedule.colLocation": "Venue / Province",
      "schedule.colPrice": "Fee / Person",
      "schedule.colSeats": "Seats Left",
      "schedule.colStatus": "Status",
      "schedule.colAction": "Action",
      "schedule.empty": "No sessions match the selected filters.",
      "schedule.showAll": "Show All Sessions",
      "schedule.seatsUnit": "{left} / {cap} seats",
      "schedule.bookRound": "Book Session",
      "schedule.closedBtn": "Closed",
      "schedule.statusOpen": "Open",
      "schedule.statusAlmostFull": "Almost Full",
      "schedule.statusFull": "Full",
      "schedule.statusClosed": "Closed",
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
      "courses.bahtShort": "THB",
      "quiz.unitLaws": "{n} laws",
      "quiz.unitItems": "{n} items",
      "quiz.unitCourses": "{n} courses",
      "quiz.viewCourse": "View Details",
      "quiz.viewLaw": "View Law",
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
      "footer.contactHeading": "Training Contact",
      "footer.onlineHeading": "Online Channels",
      "footer.emailLabel": "Email:",
      "footer.lineLabel": "LINE Official:",
      "footer.copyrightSuffix": "Occupational Safety Training & Compliance Platform",
      "footer.adminLink": "Admin The One safety",
      "modal.close": "Close",
      "modal.cancel": "Cancel",
      "modal.registerCourse": "Register / Request Quote",
      "detail.duration": "Duration",
      "detail.publicPrice": "Public Fee",
      "detail.inhouseFormat": "In-House Option",
      "detail.legalRef": "Legal / Standard Reference",
      "detail.audience": "Target Audience",
      "detail.syllabus": "Course Syllabus",
      "detail.deliverables": "What Trainees Receive",
      "detail.openRounds": "Open Public Sessions",
      "detail.noOpenRounds": "No public sessions currently open. Contact us anytime for an In-House session.",
      "detail.bookRound": "Book This Session",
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
      "reg.company": "Company / Organization",
      "reg.phone": "Phone Number",
      "reg.email": "Email",
      "reg.notes": "Additional Notes (preferred dates, venue, or tax invoice details)",
      "reg.submit": "Submit Registration",
      "auth.title": "Company Member Account",
      "auth.subtitle": "Register free to unlock full compliance reports and save company training records.",
      "auth.tabRegister": "Register",
      "auth.tabLogin": "Log In",
      "auth.tabForgot": "Forgot Password",
      "auth.fullname": "Contact Full Name",
      "auth.company": "Company / Factory Name",
      "auth.phone": "Phone Number",
      "auth.emailLogin": "Email (Login ID)",
      "auth.passwordMin": "Password (min. 6 characters)",
      "auth.submitRegister": "Register & Continue",
      "auth.identifier": "Email or Phone Number",
      "auth.password": "Password",
      "auth.submitLogin": "Log In",
      "auth.forgotEmail": "Registered Email",
      "auth.forgotOtp": "6-Digit OTP (Sent via Email)",
      "auth.requestOtp": "Request OTP",
      "auth.forgotPhone": "Registered Phone Number",
      "auth.newPassword": "New Password (min. 6 characters)",
      "auth.submitForgot": "Confirm Password Reset",
      "portal.title": "Company Member Portal",
      "portal.tabOverview": "Assessments & Bookings",
      "portal.tabRoster": "Trainee Roster & Certificates",
      "portal.tabProfile": "Company Profile & Password",
      "adminLogin.title": "Admin The One safety Login",
      "adminLogin.hint": "Default demo credentials: username admin / password admin123",
      "adminLogin.username": "Username",
      "adminLogin.password": "Password",
      "adminLogin.submit": "Log In",
      "toast.langChanged": "Language switched to English",
      "toast.loggedOut": "Logged out successfully",
      "toast.regSubmitted": "Registration submitted successfully",
      "toast.quizReset": "Quiz selections reset",
      "instructors.eyebrow": "Officially Registered & Industry-Certified Trainers",
      "instructors.title": "Instructor & Trainer Profiles",
      "instructors.subtitle": "Meet our registered safety instructors with real industrial experience and accredited certifications.",
      "instructors.searchPlaceholder": "Search instructor name, specialty, or license...",
      "instructors.foundCount": "{n} instructors",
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
      "hero.licensesKicker": "Accreditations & Licenses",
      "hero.licensesCount": "{n} Certifications",
      "gallery.eyebrow": "On-Site & Center Highlights",
      "gallery.title": "Past Training Photo Gallery",
      "gallery.subtitle": "Highlights from both classroom theory and practical hands-on safety training sessions.",
      "gallery.empty": "No training photos available to display yet.",
      "gallery.play": "▶ Play",
      "gallery.pause": "⏸ Pause",
      "gallery.expand": "⤢ Expand",
      "gallery.manage": "+ Manage Gallery Slides",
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
      "floating.fbDefault": "Follow Facebook Page",
      "instructors.adminEdit": "Edit Instructor"
    },
    zh: {
      "nav.home": "首页",
      "nav.about": "关于我们",
      "nav.gallery": "培训相册",
      "nav.courses": "培训课程",
      "nav.schedule": "培训日程",
      "nav.services": "企业内训",
      "nav.knowledge": "安全知识库",
      "nav.assessment": "法规合规评估",
      "nav.laws": "安全法规库",
      "nav.instructors": "讲师团队",
      "nav.projects": "案例与客户",
      "nav.contact": "联系我们",
      "nav.registerCta": "立即报名",
      "utility.telPrefix": "电话",
      "utility.register": "会员注册",
      "utility.memberLogin": "会员登录",
      "utility.myHistory": "我的记录",
      "utility.logout": "退出登录",
      "utility.hello": "您好，",
      "utility.adminLogin": "Admin The One safety",
      "utility.adminOpen": "打开 Admin The One safety",
      "adminBar.title": "Admin The One safety（管理模式）",
      "adminBar.hint": "可直接在线编辑课程、排期与网页内容",
      "adminBar.openConsole": "打开 Admin The One safety",
      "adminBar.addCourse": "+ 新增课程",
      "adminBar.logout": "退出管理",
      "ann.tag": "公告",
      "hero.searchPlaceholder": "搜索课程，如：安全员、安全委员会、高空作业、IRATA、受限空间...",
      "hero.searchBtn": "搜索课程",
      "hero.assessBtn": "工厂法规合规评估",
      "hero.viewCourses": "查看全部课程",
      "hero.viewLaws": "安全法规库",
      "hero.upcomingTitle": "近期开班日程",
      "hero.viewAll": "查看全部",
      "hero.noRounds": "暂无近期公开开班日程",
      "hero.seatsLeft": "剩余 {n} 个名额",
      "hero.bookBtn": "预约",
      "courses.title": "职业安全培训课程",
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
      "courses.bahtPerPerson": "{price} 泰铢/人",
      "courses.detailBtn": "课程详情",
      "courses.registerBtn": "立即报名",
      "courses.adminEdit": "编辑课程",
      "courses.adminShow": "显示",
      "courses.adminHide": "隐藏",
      "schedule.title": "月度开班日程（公开课 & 线上课）",
      "schedule.subtitle": "实时查看开班日期、培训地点与剩余名额",
      "schedule.allMonths": "全部月份",
      "schedule.allLocations": "全部地点 / 形式",
      "schedule.colDate": "培训日期",
      "schedule.colCourse": "课程名称",
      "schedule.colLocation": "地点 / 省份",
      "schedule.colPrice": "费用/人",
      "schedule.colSeats": "剩余名额",
      "schedule.colStatus": "状态",
      "schedule.colAction": "操作",
      "schedule.empty": "未找到符合条件的开班日程",
      "schedule.showAll": "显示全部日程",
      "schedule.seatsUnit": "{left} / {cap} 名额",
      "schedule.bookRound": "预约本班",
      "schedule.closedBtn": "已截止",
      "schedule.statusOpen": "开放报名",
      "schedule.statusAlmostFull": "即将满员",
      "schedule.statusFull": "已满员",
      "schedule.statusClosed": "已关闭",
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
      "courses.bahtShort": "泰铢",
      "quiz.unitLaws": "{n} 项法规",
      "quiz.unitItems": "{n} 项",
      "quiz.unitCourses": "{n} 门课程",
      "quiz.viewCourse": "查看详情",
      "quiz.viewLaw": "查看法规",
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
      "footer.contactHeading": "培训咨询方式",
      "footer.onlineHeading": "在线渠道",
      "footer.emailLabel": "电子邮箱：",
      "footer.lineLabel": "LINE 官方账号：",
      "footer.copyrightSuffix": "职业安全培训与合规管理系统",
      "footer.adminLink": "Admin The One safety",
      "modal.close": "关闭",
      "modal.cancel": "取消",
      "modal.registerCourse": "报名培训 / 索取报价",
      "detail.duration": "培训时长",
      "detail.publicPrice": "公开课费用",
      "detail.inhouseFormat": "企业内训方案",
      "detail.legalRef": "法规 / 标准依据",
      "detail.audience": "培训对象 / 资质要求",
      "detail.syllabus": "课程大纲",
      "detail.deliverables": "学员获颁资料与证书",
      "detail.openRounds": "近期开放报名的班期",
      "detail.noOpenRounds": "暂无近期公开课班期，欢迎随时咨询企业定制内训（In-House）。",
      "detail.bookRound": "预约本班期",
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
      "reg.company": "公司 / 单位名称",
      "reg.phone": "联系电话",
      "reg.email": "电子邮箱",
      "reg.notes": "备注说明（如期望日期、地点或税务发票抬头信息）",
      "reg.submit": "提交报名信息",
      "auth.title": "企业会员账号",
      "auth.subtitle": "免费注册即可解锁完整法规评估报告并保存企业培训记录",
      "auth.tabRegister": "注册新会员",
      "auth.tabLogin": "会员登录",
      "auth.tabForgot": "忘记密码",
      "auth.fullname": "联系人姓名",
      "auth.company": "公司 / 工厂名称",
      "auth.phone": "手机号码",
      "auth.emailLogin": "电子邮箱（登录账号）",
      "auth.passwordMin": "密码（至少 6 位字符）",
      "auth.submitRegister": "立即注册并使用",
      "auth.identifier": "邮箱或手机号",
      "auth.password": "登录密码",
      "auth.submitLogin": "登录",
      "auth.forgotEmail": "注册时使用的邮箱",
      "auth.forgotOtp": "6 位邮箱验证码",
      "auth.requestOtp": "获取验证码",
      "auth.forgotPhone": "注册时预留的手机号",
      "auth.newPassword": "新密码（至少 6 位字符）",
      "auth.submitForgot": "确认重置密码",
      "portal.title": "企业会员服务中心",
      "portal.tabOverview": "评估与报名记录",
      "portal.tabRoster": "参训人员名单与证书",
      "portal.tabProfile": "公司信息与修改密码",
      "adminLogin.title": "登录 Admin The One safety",
      "adminLogin.hint": "默认演示账号：用户名 admin / 密码 admin123",
      "adminLogin.username": "用户名",
      "adminLogin.password": "密码",
      "adminLogin.submit": "登录",
      "toast.langChanged": "已切换为简体中文",
      "toast.loggedOut": "已安全退出登录",
      "toast.regSubmitted": "报名信息已成功提交",
      "toast.quizReset": "已重置评估选项",
      "instructors.eyebrow": "依法注册认证的资深职业安全讲师团队",
      "instructors.title": "讲师团队与资历介绍",
      "instructors.subtitle": "认识拥有丰富一线工业安全经验并获泰国劳工部注册认证的专业讲师团队",
      "instructors.searchPlaceholder": "搜索讲师姓名、专业方向或执业资质...",
      "instructors.foundCount": "共 {n} 位讲师",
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
      "hero.licensesKicker": "培训资质与国际认证",
      "hero.licensesCount": "共 {n} 项认证",
      "gallery.eyebrow": "现场与实操纪实",
      "gallery.title": "往期培训实景风采",
      "gallery.subtitle": "汇聚理论课堂与高空作业、消防灭火、受限空间等一线实操培训精彩瞬间",
      "gallery.empty": "暂无可展示的往期培训照片",
      "gallery.play": "▶ 播放",
      "gallery.pause": "⏸ 暂停",
      "gallery.expand": "⤢ 放大查看",
      "gallery.manage": "+ 管理培训相册",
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
      "floating.fbDefault": "关注 Facebook 主页",
      "instructors.adminEdit": "编辑讲师"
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
      "crs-jorpor-sup": { title: "Safety Officer — Supervisory Level", duration: "2 Days (12 Hours)", summary: "Statutory training for supervisors covering workplace hazard identification, risk control, and Thai OSH laws." },
      "crs-jorpor-mgmt": { title: "Safety Officer — Management Level", duration: "2 Days (12 Hours)", summary: "Required training for managers on safety policy governance, legal liability, and OSH management systems." },
      "crs-kpo": { title: "Safety, Occupational Health & Environment Committee", duration: "2 Days (12 Hours)", summary: "Mandatory training for Safety Committee members in establishments with 50+ employees." },
      "crs-jorpor-tech": { title: "Safety Officer — Technical Level", duration: "3 Days (18 Hours)", summary: "Technical safety management, accident investigation, and hazard prevention for medium-risk facilities." },
      "crs-jorpor-tech-adv": { title: "Safety Officer — Advanced Technical Level", duration: "180 Hours", summary: "Comprehensive safety engineering and compliance management for facilities with 50–99 employees." },
      "crs-wah-basic": { title: "Working at Height Safety", duration: "1 Day (6 Hours)", summary: "Fall protection systems, harness inspection, anchor points, and rescue awareness for heights ≥ 2 meters." },
      "crs-irata": { title: "IRATA Rope Access Training (Level 1 / 2 / 3)", duration: "5 Days + Assessment", summary: "International rope access certification taught and assessed to official IRATA ICOP standards." },
      "crs-scaffold": { title: "Scaffolding Erection, Inspection & Safe Use", duration: "1 Day (6 Hours)", summary: "Safe erection, load calculation, inspection tagging, and dismantling of industrial scaffolding." },
      "crs-confined": { title: "Confined Space Safety (All 4 Statutory Roles)", duration: "4 Days (24 Hours)", summary: "Permit issuer, supervisor, attendant, and entrant certification with gas testing and rescue drills." },
      "crs-fire": { title: "Basic Firefighting & Fire Evacuation Drill", duration: "1 Day (6 Hours)", summary: "Fire behavior, extinguisher hands-on practice, and annual emergency evacuation drill compliance." },
      "crs-electric": { title: "Electrical Safety for Workers", duration: "1 Day (6 Hours)", summary: "Electrical hazard prevention, LOTO lockout/tagout, PPE, and emergency response for electrical work." },
      "crs-crane": { title: "Crane Safety (Operator, Signaler, Rigger & Controller)", duration: "1–3 Days", summary: "Safe lifting operations, rigging inspection, hand signals, and load chart compliance per B.E. 2564 law." },
      "crs-forklift": { title: "Safe Forklift Operation & Maintenance", duration: "1 Day (6 Hours)", summary: "Pre-use inspection, stability triangle, safe load handling, and practical driving test." },
      "crs-boiler": { title: "Boiler & Thermal Fluid Heater Controller", duration: "6 Days (36 Hours)", summary: "Boiler operation, safety valves, water treatment, and statutory annual inspection readiness." },
      "crs-chem-firstaid": { title: "Hazardous Chemical Safety & First Aid", duration: "1 Day (6 Hours)", summary: "GHS/SDS interpretation, chemical storage compatibility, spill containment, and emergency first aid." },
      "crs-newemp": { title: "Occupational Safety for General & New Employees (6 Hours)", duration: "1 Day (6 Hours)", summary: "Mandatory safety orientation covering OSH Act duties, workplace hazards, PPE, and emergency procedures." }
    },
    zh: {
      "crs-jorpor-sup": { title: "主管级职业安全员（Supervisor Safety Officer）", duration: "2 天（12 小时）", summary: "面向班组长与主管的法定安全培训，涵盖危险源辨识、风险管控与泰国劳工安全法规。" },
      "crs-jorpor-mgmt": { title: "管理层职业安全员（Management Safety Officer）", duration: "2 天（12 小时）", summary: "企业高管与经理级法定培训，掌握安全方针治理、法律责任及职业安全管理体系。" },
      "crs-kpo": { title: "企业职业安全卫生与环境委员会（KPO）", duration: "2 天（12 小时）", summary: "适用于 50 人以上企业的法定安全委员会成员培训与月度会议制度实务。" },
      "crs-jorpor-tech": { title: "技术级职业安全员（Technical Safety Officer）", duration: "3 天（18 小时）", summary: "面向中等风险企业的专业安全技术、事故调查分析与隐患治理培训。" },
      "crs-jorpor-tech-adv": { title: "高级技术级职业安全员（Advanced Technical）", duration: "180 小时", summary: "适用于第二类 50–99 人企业的综合安全工程与法定合规管理课程。" },
      "crs-wah-basic": { title: "高空作业安全培训（Working at Height）", duration: "1 天（6 小时）", summary: "2 米以上高处作业防坠落系统、安全带检查、锚点设置与高空应急救援实操。" },
      "crs-irata": { title: "IRATA 国际绳索作业认证（Level 1 / 2 / 3）", duration: "5 天培训 + 考核", summary: "严格依据国际 IRATA ICOP 标准开展的工业绳索作业与高空救援国际认证课程。" },
      "crs-scaffold": { title: "脚手架搭设、检查与安全使用", duration: "1 天（6 小时）", summary: "工业脚手架规范搭设、荷载计算、挂牌验收及安全拆除实务培训。" },
      "crs-confined": { title: "受限空间作业安全（四角色全认证）", duration: "4 天（24 小时）", summary: "涵盖作业审批人、监护人、作业人员与救援人员四角色认证及气体检测、救援演练。" },
      "crs-fire": { title: "初级消防灭火与应急疏散演练", duration: "1 天（6 小时）", summary: "火灾原理、各类灭火器实操演练及符合法定年度要求的应急疏散逃生演习。" },
      "crs-electric": { title: "电气作业安全培训（电工及作业人员）", duration: "1 天（6 小时）", summary: "触电预防、上锁挂牌（LOTO）、绝缘防护用具及触电急救实务。" },
      "crs-crane": { title: "起重机安全培训（操作员/指挥/司索/管理员）", duration: "1–3 天", summary: "依据 2564 年机械法规开展的安全吊装、索具检查、指挥手势及荷载规范培训。" },
      "crs-forklift": { title: "叉车安全驾驶与日常点检", duration: "1 天（6 小时）", summary: "班前安全点检、重心稳定性、货叉规范装卸及场地实操考核。" },
      "crs-boiler": { title: "锅炉及导热油炉操作管理员", duration: "6 天（36 小时）", summary: "锅炉安全运行、安全阀校验、水质管理及法定年度检验合规培训。" },
      "crs-chem-firstaid": { title: "危险化学品安全管理与现场急救", duration: "1 天（6 小时）", summary: "GHS/SDS 化学品安全说明书识读、分类存放、泄漏处置与伤员急救技能。" },
      "crs-newemp": { title: "新员工及一般员工安全入职培训（6 小时）", duration: "1 天（6 小时）", summary: "全员法定入职安全教育，涵盖安全权责、车间常见危害、PPE 佩戴及应急逃生。" }
    }
  };

  const LAW_TRANSLATIONS = {
    en: {
      "law-osh-act-2554": { code: "OSH Act B.E. 2554", category: "Safety Officer / Committee", title: "Occupational Safety, Health and Environment Act B.E. 2554 (2011)", summary: "Core Thai safety statute requiring employers to maintain safe working conditions, train all employees, and report serious incidents." },
      "law-jorpor-2565": { code: "Safety Officer / Committee 2565", category: "Safety Officer / Committee", title: "Ministerial Regulation on Safety Officers, Personnel, Units & Committees B.E. 2565 (2022)", summary: "Defines mandatory Safety Officer levels by business schedule/headcount and requires a Safety Committee for 50+ employees." },
      "law-fire-2555": { code: "Fire Safety 2555/2561", category: "Machinery / Electrical / Fire", title: "Ministerial Regulation on Fire Prevention and Suppression B.E. 2555 (2012) & Amendment 2561", summary: "Requires basic firefighting training for ≥40% of staff per unit, annual evacuation drills, and fire protection equipment maintenance." },
      "law-electric-2558": { code: "Electrical 2558", category: "Machinery / Electrical / Fire", title: "Ministerial Regulation on Electrical Work Safety B.E. 2558 (2015)", summary: "Requires trained electrical workers, LOTO procedures, and annual electrical system inspection certified by a licensed engineer." },
      "law-height-2564": { code: "Working at Height 2564", category: "High-Risk Work", title: "Ministerial Regulation on Working at Height and Slopes B.E. 2564 (2021)", summary: "Mandates fall protection, anchor points, scaffolding inspection, and height-safety training for work ≥2 meters." },
      "law-confined-2562": { code: "Confined Space 2562", category: "High-Risk Work", title: "Ministerial Regulation on Confined Space Safety B.E. 2562 (2019)", summary: "Requires work permits, atmospheric testing, rescue equipment, and certified 4-role confined space personnel." },
      "law-machinery-2564": { code: "Machinery / Crane / Boiler 2564", category: "Machinery / Electrical / Fire", title: "Ministerial Regulation on Machinery, Cranes and Boilers B.E. 2564 (2021)", summary: "Mandates periodic engineering load tests (PorJor.1/2), certified crane & forklift operators, and annual boiler inspections." },
      "law-chemical-2556": { code: "Chemicals 2556", category: "Environment / Chemicals", title: "Ministerial Regulation on Hazardous Chemicals B.E. 2556 (2013)", summary: "Requires Thai SDS availability, hazard labeling, chemical inventory reporting (SorAor.1), and annual worker health surveillance." },
      "law-env-2559": { code: "Environment 2559", category: "Environment / Chemicals", title: "Ministerial Regulation on Heat, Light and Noise Standards B.E. 2559 (2016)", summary: "Requires annual workplace heat, lighting, and noise measurements plus a Hearing Conservation Program where noise ≥85 dB(A)." }
    },
    zh: {
      "law-osh-act-2554": { code: "安全法 2554", category: "安全员 / 委员会", title: "佛历 2554 年《职业安全、卫生与工作环境法》（2011）", summary: "泰国职业安全核心母法，要求雇主提供安全作业环境、对全员进行安全培训并依法申报重大事故。" },
      "law-jorpor-2565": { code: "安全员/委员会 2565", category: "安全员 / 委员会", title: "佛历 2565 年《职业安全员及安全委员会设置部级法规》（2022）", summary: "按行业风险分类与员工人数规定各级别安全员配备要求，50 人以上须设立安全委员会。" },
      "law-fire-2555": { code: "消防法规 2555/2561", category: "机械 / 电气 / 消防", title: "佛历 2555 年《消防预防与扑救标准部级法规》（2012 及 2561 修订）", summary: "要求各部门至少 40% 员工受过初级灭火培训、每年组织一次全员疏散演习并定期检测消防设施。" },
      "law-electric-2558": { code: "电气安全 2558", category: "机械 / 电气 / 消防", title: "佛历 2558 年《电气作业安全管理标准部级法规》（2015）", summary: "规定电工作业人员须持证培训、执行 LOTO 断电挂牌，并由注册工程师每年进行电气系统安全检测。" },
      "law-height-2564": { code: "高空作业 2564", category: "高危特种作业", title: "佛历 2564 年《高处与斜坡作业安全标准部级法规》（2021）", summary: "2 米及以上高空作业须配备防坠护具、合格锚点、脚手架验收挂牌及高空安全培训。" },
      "law-confined-2562": { code: "受限空间 2562", category: "高危特种作业", title: "佛历 2562 年《受限空间安全管理标准部级法规》（2019）", summary: "进入密闭容器/地井等受限空间前须办理作业许可、检测气体浓度并配备受训的四角色人员。" },
      "law-machinery-2564": { code: "机械/起重/锅炉 2564", category: "机械 / 电气 / 消防", title: "佛历 2564 年《机械、起重机与锅炉安全标准部级法规》（2021）", summary: "要求起重机定期荷载检验（ปจ.1/ปจ.2）、起重/叉车操作员持证培训及锅炉年度法定检验。" },
      "law-chemical-2556": { code: "危化品 2556", category: "作业环境 / 化学品", title: "佛历 2556 年《危险化学品安全管理标准部级法规》（2013）", summary: "须备有泰文版 SDS、张贴危害标签、上报危化品清单（สอ.1）并定期组织员工职业健康体检。" },
      "law-env-2559": { code: "作业环境 2559", category: "作业环境 / 化学品", title: "佛历 2559 年《热环境、照明与噪声标准部级法规》（2016）", summary: "须每年开展车间温度、照度与噪声检测，噪声 ≥85 dB(A) 时须制定听力保护计划。" }
    }
  };

  const FACTOR_TRANSLATIONS = {
    en: {
      "fac-fire-newemp": { label: "Factory/Office Building & New Employee Hiring", description: "Fire prevention, evacuation drills, and mandatory new-hire orientation" },
      "fac-electrical": { label: "Electrical Systems, MDB Panels or Maintenance", description: "Annual engineer electrical inspection and electrical worker safety" },
      "fac-env": { label: "Production Noise, Heat or Lighting Control Areas", description: "Annual workplace environment measurement and hearing conservation" },
      "fac-height": { label: "Working at Height (≥ 2 m), Scaffolding or Rope Access", description: "Fall protection, harness checks, and scaffold tagging" },
      "fac-confined": { label: "Confined Spaces (Tanks, Pits, Pipes, Silos, Wastewater)", description: "Permit-to-work, gas monitoring, and 4-role confined space team" },
      "fac-crane": { label: "Cranes / Hoists (Overhead, Electric Hoist or Mobile)", description: "Load test certification (PorJor.1/2) and 4-role crane training" },
      "fac-forklift": { label: "Forklifts / Material Handling Trucks", description: "Certified forklift driver training and pre-operation checklists" },
      "fac-boiler": { label: "Boilers or Thermal Fluid Heaters", description: "Licensed boiler controller and annual statutory inspection" },
      "fac-chemicals": { label: "Hazardous Chemical Use, Storage or Transport", description: "SDS, chemical labeling, spill control, and emergency first aid" }
    },
    zh: {
      "fac-fire-newemp": { label: "厂房/办公楼及新员工入职培训", description: "消防灭火、年度疏散演习与新员工 6 小时安全入职" },
      "fac-electrical": { label: "配电系统、MDB 配电柜或电气维修作业", description: "年度注册工程师电气检测与电工作业安全培训" },
      "fac-env": { label: "生产车间存在机械噪声、高温或照明管控需求", description: "年度作业环境监测及听力保护计划" },
      "fac-height": { label: "高空作业（2 米及以上）、脚手架或绳索作业", description: "防坠系统、安全带检查及脚手架挂牌管理" },
      "fac-confined": { label: "受限空间作业（储罐、地井、管道、料仓、污水池）", description: "作业许可审批、气体检测及受限空间四角色培训" },
      "fac-crane": { label: "起重机 / 行车（桥式、电动葫芦或汽车吊）", description: "定期载荷检测报告（ปจ.1/ปจ.2）及四角色安全培训" },
      "fac-forklift": { label: "厂区或仓库使用叉车（Forklift）", description: "叉车操作员安全培训及班前点检记录" },
      "fac-boiler": { label: "使用锅炉或导热油加热设备", description: "持证锅炉管理员及年度法定安全检验" },
      "fac-chemicals": { label: "使用、储存或搬运危险化学品", description: "SDS、危害标签、泄漏防护与紧急急救培训" }
    }
  };

  const SITE_TRANSLATIONS = {
    en: {
      brandSubtitle: "SAFETY TRAINING",
      announcementText: "Monthly registration open for Safety Officer, Committee & Working at Height courses — Tax invoice & 200% tax deduction eligible.",
      heroEyebrow: "Occupational Safety Training Center • Licenses 1301-03-2569-0154 / 1302-03-2569-0148 • ISO 9001:2015",
      heroTitle: "Comprehensive Occupational Safety Training — Statutory & International Standards",
      heroDescription: "Delivering both Public Training at certified centers and customized In-House Training nationwide by officially registered safety instructors.",
      address: "Building A, 3rd Floor, TU Dome Plaza (Thammasat Rangsit), Chiang Rak Rd., Khlong Luang, Pathum Thani 12120",
      taxBenefitNote: "Employers can claim a 200% corporate tax deduction for accredited skill development training under Thai law.",
      statsLabels: [
        "Labor Dept. License",
        "Quality System",
        "Certified Courses"
      ]
    },
    zh: {
      brandSubtitle: "SAFETY TRAINING",
      announcementText: "本月安全员、安全委员会及高空作业课程火热报名中 — 可开具税务发票并依法享受 200% 培训税务抵扣。",
      heroEyebrow: "职业安全培训中心 • 劳工部许可 1301-03-2569-0154 / 1302-03-2569-0148 • ISO 9001:2015",
      heroTitle: "一站式职业安全培训服务——全面符合泰国法规与国际标准",
      heroDescription: "提供标准培训中心公开课（Public）及全国上门企业定制内训（In-House），由官方注册安全专家全程授课。",
      address: "泰国巴吞他尼府空銮县法政大学兰实校区 TU Dome Plaza A 栋 3 楼 12120",
      taxBenefitNote: "企业员工技能发展培训费用可依法享受 200% 企业所得税抵扣优惠。",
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
    document.documentElement.lang = currentLang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.setAttribute("placeholder", t(key));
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

  const INSTRUCTOR_TRANSLATIONS = {
    en: {
      "ins-01": {
        name: "Ajarn Atthaphon Suksawat",
        title: "Lead Safety Officer & OSH Law Specialist (Professional Safety Officer)",
        specialty: "Supervisory / Management Safety Officer / Safety Committee / OSH Law",
        licenseNo: "DLPW Registered Instructor • Professional Safety Officer",
        bio: "Former HSE Manager in petrochemical and automotive manufacturing. Advises on statutory safety audits and has designed Safety Officer & Committee programs for over 200 leading enterprises.",
        customSections: [
          { title: "Education", content: "M.Sc. in Occupational Health and Safety, Mahidol University\nB.Sc. in Occupational Health and Safety" },
          { title: "Notable Engagements", content: "HSE advisor and lead trainer for 200+ petrochemical and manufacturing plants across Map Ta Phut and Amata City industrial estates" }
        ]
      },
      "ins-02": {
        name: "Ajarn Thanakorn Wattanapaisarn",
        title: "Head of Practical Training — Working at Height & IRATA Level 3",
        specialty: "Working at Height / IRATA Rope Access / Scaffolding & Rescue",
        licenseNo: "IRATA Level 3 • Height & Scaffolding Instructor",
        bio: "Specialist in fall arrest systems, industrial rope rescue, and scaffolding safety inspection across oil refineries, power plants, and high-rise construction.",
        customSections: [
          { title: "Education & International Credentials", content: "B.Eng. Engineering\nIRATA Rope Access Level 3 Supervisor" },
          { title: "Field Experience", content: "Engineered high-angle rescue plans and certified scaffolding safety across refineries and power plants nationwide" }
        ]
      },
      "ins-03": {
        name: "Ajarn Piyapong Charoenkit",
        title: "High-Risk Work Specialist — Confined Space, Fire & Machinery",
        specialty: "4-Role Confined Space / Firefighting / Electrical LOTO / Crane / Chemicals",
        licenseNo: "Registered Confined Space & Fire Safety Instructor",
        bio: "Hands-on emergency response and high-risk operations instructor specializing in confined space drills, basic firefighting, LOTO electrical safety, and lifting operations.",
        customSections: [
          { title: "Field Specialization & Drills", content: "Designs 4-role confined space drill stations, annual fire evacuation exercises, and Lockout/Tagout (LOTO) maintenance protocols" }
        ]
      }
    },
    zh: {
      "ins-01": {
        name: "阿塔蓬·素萨瓦 老师（Atthaphon Suksawat）",
        title: "首席安全员与劳工安全法规专家（高级专业安全官）",
        specialty: "主管级/管理级安全员 / 安全委员会 / 泰国安全法规",
        licenseNo: "泰国劳工部注册讲师 • 专业级安全官",
        bio: "曾任大型石化及汽车制造企业 HSE 经理，长期为 200 余家企业提供职业安全合规审计及安全员、安全委员会体系培训。",
        customSections: [
          { title: "学历背景", content: "玛希隆大学 职业卫生与安全理学硕士\n职业卫生与安全理学学士" },
          { title: "服务企业与成果", content: "担任马达普与阿玛塔工业园区 200 余家石化及汽车制造企业 HSE 顾问与首席讲师" }
        ]
      },
      "ins-02": {
        name: "塔纳空·瓦塔纳派讪 老师（Thanakorn Wattanapaisarn）",
        title: "高空作业与 IRATA Level 3 实操总教官",
        specialty: "高空作业 / IRATA 绳索技术 / 脚手架验收与高空救援",
        licenseNo: "IRATA Level 3 国际监督员 • 高空及脚手架注册讲师",
        bio: "专注炼油厂、发电厂及高层建筑的防坠落系统、工业绳索救援与脚手架安全验收实操教学。",
        customSections: [
          { title: "学历与国际资质", content: "工程学士学位\nIRATA Level 3 国际高空绳索监督员" },
          { title: "现场实操经验", content: "为全国多家炼油厂与发电厂设计高空救援方案并负责脚手架安全检查" }
        ]
      },
      "ins-03": {
        name: "皮亚蓬·乍伦吉 老师（Piyapong Charoenkit）",
        title: "高危特种作业讲师（受限空间 / 消防 / 机械电气）",
        specialty: "受限空间四角色 / 初级消防 / 电气 LOTO / 起重机 / 危化品",
        licenseNo: "劳工部注册受限空间与消防安全教官",
        bio: "擅长工厂应急救援与高危作业实训，涵盖受限空间实战演练、初级灭火、电气断电挂牌及吊装安全。",
        customSections: [
          { title: "实战演练与专项能力", content: "主导搭建受限空间四角色实训台、年度消防疏散演习策划及电气 LOTO 断电挂牌标准流程" }
        ]
      }
    }
  };

  const DEFAULT_CUSTOM_TITLES = {
    "ins-01": ["ประวัติการศึกษา", "ผลงานและองค์กรที่เคยบรรยาย"],
    "ins-02": ["ประวัติการศึกษาและวุฒิบัตรสากล", "ประสบการณ์ภาคสนาม"],
    "ins-03": ["ความเชี่ยวชาญภาคสนามและอุปกรณ์ฝึก"]
  };

  function localizeInstructor(ins) {
    if (!ins || currentLang === "th") return ins;
    const tr = INSTRUCTOR_TRANSLATIONS[currentLang] && INSTRUCTOR_TRANSLATIONS[currentLang][ins.id];
    if (!tr) return ins;
    const merged = Object.assign({}, ins, tr);
    const seedTitles = DEFAULT_CUSTOM_TITLES[ins.id];
    const currentTitles = Array.isArray(ins.customSections) ? ins.customSections.map((s) => String(s && s.title || "")) : [];
    const matchesSeed = seedTitles && currentTitles.length === seedTitles.length && seedTitles.every((t, i) => currentTitles[i] === t);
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
    return Object.assign({}, s, {
      brandSubtitle: tr.brandSubtitle || s.brandSubtitle,
      announcementText: tr.announcementText || s.announcementText,
      heroEyebrow: tr.heroEyebrow || s.heroEyebrow,
      heroTitle: tr.heroTitle || s.heroTitle,
      heroDescription: tr.heroDescription || s.heroDescription,
      address: tr.address || s.address,
      taxBenefitNote: tr.taxBenefitNote || s.taxBenefitNote,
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
    localizeCategory,
    localizeCourse,
    localizeLaw,
    localizeFactor,
    localizeInstructor,
    localizeSiteSettings,
    formatDate,
    formatDateRange,
    formatMonthKey
  };
})();
