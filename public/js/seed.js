(function () {
  window.TheOneSafetySeed = {
    version: 1,
    adminAuth: {
      username: "admin",
      passwordHash: "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9",
      hint: "admin / admin123"
    },
    siteSettings: {
      brandName: "THE ONE",
      brandSubtitle: "SAFETY TRAINING",
      logoUrl: "assets/the-one-logo.jpg",
      announcementEnabled: true,
      announcementText: "เปิดรับสมัครรอบอบรม จป. คปอ. และทำงานบนที่สูง ประจำเดือนนี้ — ออกใบกำกับภาษีและลดหย่อนภาษีได้ 200% ตามกฎหมาย",
      heroEyebrow: "ศูนย์ฝึกอบรมความปลอดภัยในการทำงาน • ใบอนุญาต จป.หัวหน้างาน 1301-03-2569-0154 • จป.บริหาร 1302-03-2569-0148 • ISO 9001:2015",
      heroTitle: "หลักสูตรอบรมความปลอดภัยในการทำงาน ครบวงจรตามกฎหมายและมาตรฐานสากล",
      heroDescription: "บริการจัดอบรมทั้งรูปแบบ Public Training ณ ศูนย์ฝึกอบรมมาตรฐาน และ In-House Training ณ สถานประกอบการของท่าน โดยทีมวิทยากรผู้เชี่ยวชาญที่ขึ้นทะเบียนอย่างถูกต้อง",
      primaryPhone: "091-887-5136",
      inhousePhone: "083-939-9514",
      irataPhone: "082-838-9541",
      email: "contact@theonesafety.com",
      lineId: "@theonesafety",
      facebookUrl: "https://www.facebook.com/share/19xTabPrc2/?mibextid=wwXIf",
      facebookLabel: "ติดตามเพจ Facebook",
      address: "อาคาร A ชั้น 3 ศูนย์การค้า ทียู โดม พลาซ่า (ม.ธรรมศาสตร์ ศูนย์รังสิต) ถ.เชียงราก ต.คลองหนึ่ง อ.คลองหลวง จ.ปทุมธานี 12120",
      taxBenefitNote: "สถานประกอบการสามารถนำค่าใช้จ่ายในการฝึกอบรมไปลดหย่อนภาษีได้ 200% ตาม พ.ร.บ.ส่งเสริมการพัฒนาฝีมือแรงงาน",
      notifyEmail: "contact@theonesafety.com",
      sendCustomerEmail: true,
      notifyTelegramToken: "",
      notifyTelegramChatId: "",
      notifyLineToken: "",
      notifyLineTargetId: "",
      licenses: [
        {
          id: "lic-1",
          label: "ใบอนุญาต จป.หัวหน้างาน",
          number: "1301-03-2569-0154",
          issuer: "กรมสวัสดิการและคุ้มครองแรงงาน"
        },
        {
          id: "lic-2",
          label: "ใบอนุญาต จป.บริหาร",
          number: "1302-03-2569-0148",
          issuer: "กรมสวัสดิการและคุ้มครองแรงงาน"
        },
        {
          id: "lic-3",
          label: "ระบบบริหารคุณภาพมาตรฐานสากล",
          number: "ISO 9001:2015",
          issuer: "มาตรฐานรับรองคุณภาพ"
        }
      ],
      stats: [
        { label: "ใบอนุญาตกรมสวัสดิการฯ", value: "1301-03-2569-0154 / 1302-03-2569-0148" },
        { label: "ระบบคุณภาพสากล", value: "ISO 9001:2015" },
        { label: "หลักสูตรมาตรฐาน", value: "30+ หลักสูตร" }
      ],
      visibleMenus: {
        gallery: true,
        galleryPopup: false,
        coursePopup: true,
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
        heroPanel: true,
        floatingFacebook: true
      }
    },
    categories: [
      { id: "cat-jorpor", name: "จป. และ คปอ. ตามกฎหมาย", slug: "jorpor", color: "#273142", description: "เจ้าหน้าที่ความปลอดภัยในการทำงานทุกระดับ และคณะกรรมการความปลอดภัยฯ", order: 1 },
      { id: "cat-height", name: "ทำงานบนที่สูง & IRATA", slug: "work-at-height", color: "#8F6428", description: "การทำงานบนที่สูง การโรยตัว กู้ภัยบนที่สูง และมาตรฐานสากล IRATA", order: 2 },
      { id: "cat-confined", name: "ที่อับอากาศ & ดับเพลิง", slug: "confined-fire", color: "#8B3D38", description: "หลักสูตร 4 ผู้ในที่อับอากาศ การดับเพลิงขั้นต้น และผู้เฝ้าระวังไฟ", order: 3 },
      { id: "cat-electrical", name: "ไฟฟ้า & ปั้นจั่น & เครื่องจักร", slug: "electrical-crane", color: "#3A5670", description: "ความปลอดภัยงานไฟฟ้า ปั้นจั่น 4 ผู้ รถโฟล์คลิฟท์ และนั่งร้าน", order: 4 },
      { id: "cat-chemical", name: "สารเคมี & ปฐมพยาบาล", slug: "chemical-firstaid", color: "#286053", description: "การจัดการสารเคมีอันตราย เหตุฉุกเฉิน และปฐมพยาบาล CPR", order: 5 },
      { id: "cat-general", name: "พนักงานใหม่ & ออนไลน์", slug: "general-online", color: "#57606E", description: "อบรมลูกจ้างเข้าทำงานใหม่ 6 ชม. และหลักสูตรพัฒนาทักษะ Online/Zoom", order: 6 }
    ],
    courses: [
      {
        id: "crs-jorpor-sup",
        code: "SS-JP01",
        title: "เจ้าหน้าที่ความปลอดภัยในการทำงาน ระดับหัวหน้างาน (จป.หัวหน้างาน)",
        categoryId: "cat-jorpor",
        formats: ["Public", "In-House"],
        duration: "2 วัน (12 ชั่วโมง)",
        pricePublic: 2200,
        priceInhouseNote: "เริ่มต้น 18,500 บาท / รุ่น (ไม่เกิน 30 ท่าน)",
        featured: true,
        active: true,
        imageUrl: "",
        summary: "หลักสูตรบังคับตามกฎหมายสำหรับผู้บังคับบัญชาทุกระดับ เพื่อควบคุมดูแลความปลอดภัยของผู้ใต้บังคับบัญชาและลดอุบัติเหตุในหน่วยงาน",
        legalRef: "กฎกระทรวงการจัดให้มีเจ้าหน้าที่ความปลอดภัยในการทำงานฯ พ.ศ. 2565",
        targetAudience: "หัวหน้างาน, ผู้จัดการแผนก, ซูเปอร์ไวเซอร์ หรือลูกจ้างระดับบังคับบัญชา",
        deliverables: ["วุฒิบัตรรับรองตามแบบที่กรมสวัสดิการและคุ้มครองแรงงานกำหนด", "เอกสารคู่มือประกอบการอบรมฉบับสมบูรณ์"],
        syllabus: ["บทบาทหน้าที่ของ จป.หัวหน้างาน", "กฎหมายความปลอดภัยในการทำงาน", "การค้นหาอันตรายและประเมินความเสี่ยง (JSA)", "การตรวจสอบความปลอดภัยและการสอบสวนอุบัติเหตุ"]
      },
      {
        id: "crs-kpo",
        code: "SS-KP01",
        title: "คณะกรรมการความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน (คปอ.)",
        categoryId: "cat-jorpor",
        formats: ["Public", "In-House"],
        duration: "2 วัน (12 ชั่วโมง)",
        pricePublic: 2200,
        priceInhouseNote: "เริ่มต้น 18,500 บาท / รุ่น",
        featured: true,
        active: true,
        imageUrl: "",
        summary: "สำหรับสถานประกอบการที่มีลูกจ้างตั้งแต่ 50 คนขึ้นไป เพื่อจัดตั้งคณะกรรมการ คปอ. ตามกฎหมายและขับเคลื่อนกิจกรรมความปลอดภัยในองค์กร",
        legalRef: "ประกาศกรมสวัสดิการและคุ้มครองแรงงาน เรื่อง หลักเกณฑ์และวิธีการอบรม คปอ.",
        targetAudience: "ผู้แทนนายจ้าง และผู้แทนลูกจ้าง ที่ได้รับแต่งตั้งเป็นกรรมการ คปอ.",
        deliverables: ["วุฒิบัตรผ่านการอบรม คปอ. ตามกฎหมาย", "แบบฟอร์มรายงานการประชุม คปอ."],
        syllabus: ["บทบาทหน้าที่และอำนาจของ คปอ.", "กฎหมายความปลอดภัยและการมีส่วนร่วม", "การสำรวจความปลอดภัยและการประชุม คปอ.", "Workshop แผนงานความปลอดภัยประจำปี"]
      },
      {
        id: "crs-wah-basic",
        code: "SS-WH01",
        title: "ความปลอดภัยในการทำงานบนที่สูง (Working at Height)",
        categoryId: "cat-height",
        formats: ["Public", "In-House"],
        duration: "1 วัน (6 ชั่วโมง)",
        pricePublic: 1900,
        priceInhouseNote: "เริ่มต้น 16,000 บาท / รุ่น",
        featured: true,
        active: true,
        imageUrl: "",
        summary: "ฝึกภาคทฤษฎีและภาคปฏิบัติจริงบนฐานฝึกมาตรฐาน เรียนรู้การสวมใส่ Full Body Harness ระบบกันตก และการประเมินอันตรายก่อนขึ้นทำงานบนที่สูง",
        legalRef: "กฎกระทรวงความปลอดภัยฯ งานก่อสร้าง พ.ศ. 2564",
        targetAudience: "ช่างเทคนิค, ผู้รับเหมา, พนักงานซ่อมบำรุง",
        deliverables: ["วุฒิบัตรและบัตรประจำตัวผู้ผ่านการอบรม", "ฝึกปฏิบัติจริงกับอุปกรณ์มาตรฐาน"],
        syllabus: ["อันตรายจากการทำงานบนที่สูง", "การตรวจสอบและสวมใส่ PPE กันตก", "จุดยึด Anchor Point ที่ปลอดภัย", "ภาคปฏิบัติปีนป่ายและช่วยเหลือเบื้องต้น"]
      }
    ],
    schedules: [
      {
        id: "sch-001",
        courseId: "crs-jorpor-sup",
        startDate: "2026-12-16",
        endDate: "2026-12-17",
        timeRange: "09:00 - 16:00 น.",
        location: "ศูนย์ฝึกอบรม ทียู โดม พลาซ่า (ม.ธรรมศาสตร์ รังสิต)",
        province: "ปทุมธานี",
        format: "Public",
        capacity: 30,
        seatsLeft: 8,
        status: "open"
      }
    ],
    registrations: [],
    safetyLaws: [
      {
        id: "law-osh-act-2554",
        code: "พ.ร.บ. 2554",
        title: "พระราชบัญญัติความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน พ.ศ. 2554",
        yearBE: "2554",
        category: "บุคลากร จป./คปอ.",
        summary: "กฎหมายแม่บทด้านความปลอดภัยในการทำงาน กำหนดให้นายจ้างดูแลสถานประกอบกิจการและอบรมพนักงานเข้าใหม่ทุกคน",
        actions: ["อบรมความปลอดภัยลูกจ้างเข้าใหม่ (6 ชม.)", "จัดทำข้อบังคับและคู่มือความปลอดภัย", "จัดหา PPE ให้ลูกจ้างโดยไม่คิดค่าใช้จ่าย"],
        inspections: ["ตรวจประเมินความเสี่ยงและสภาพแวดล้อมเบื้องต้น"],
        courseIds: ["crs-newemp"],
        keywords: "พ.ร.บ. 2554 พนักงานใหม่ 6 ชั่วโมง PPE"
      },
      {
        id: "law-jorpor-2565",
        code: "จป. / คปอ. 2565",
        title: "กฎกระทรวงการจัดให้มีเจ้าหน้าที่ความปลอดภัยในการทำงานฯ พ.ศ. 2565",
        yearBE: "2565",
        category: "บุคลากร จป./คปอ.",
        summary: "กำหนดเกณฑ์การแต่งตั้ง จป.หัวหน้างาน จป.บริหาร จป.เทคนิค/วิชาชีพ และคณะกรรมการ คปอ. ตามบัญชี 1-3 และจำนวนลูกจ้าง",
        actions: ["แต่งตั้งและอบรม จป.หัวหน้างาน/บริหาร ภายใน 120 วัน", "จัดตั้ง คปอ. เมื่อมีลูกจ้าง 50 คนขึ้นไป และอบรมภายใน 60 วัน"],
        inspections: ["ประชุม คปอ. ประจำเดือน", "ตรวจเช็กใบขึ้นทะเบียน จป."],
        courseIds: ["crs-jorpor-sup", "crs-kpo"],
        keywords: "จป คปอ 2565 บัญชี 1 2 3"
      },
      {
        id: "law-height-2564",
        code: "ที่สูง 2564",
        title: "กฎกระทรวงความปลอดภัยฯ เกี่ยวกับอันตรายจากการตกจากที่สูง พ.ศ. 2564",
        yearBE: "2564",
        category: "งานอันตรายเฉพาะทาง",
        summary: "กำหนดมาตรการป้องกันการตกจากที่สูงตั้งแต่ 2 เมตรขึ้นไป นั่งร้าน และการใช้อุปกรณ์กันตก Full Body Harness",
        actions: ["อบรมการทำงานบนที่สูง", "จัดทำใบอนุญาตทำงานบนที่สูงและจุดยึด Anchor Point"],
        inspections: ["ตรวจเช็กอุปกรณ์กันตกก่อนใช้งาน", "ตรวจรับรองนั่งร้านก่อนเปิดใช้"],
        courseIds: ["crs-wah-basic"],
        keywords: "ที่สูง 2 เมตร นั่งร้าน Harness"
      }
    ],
    complianceFactors: [
      {
        id: "fac-fire-newemp",
        label: "มีอาคารโรงงาน/สำนักงาน และมีการรับพนักงานใหม่",
        description: "เกณฑ์พื้นฐานตาม พ.ร.บ. 2554 และกฎกระทรวงอัคคีภัย",
        defaultChecked: true,
        lawIds: ["law-osh-act-2554"],
        actions: ["อบรมพนักงานเข้าใหม่ 6 ชั่วโมง และจัดฝึกซ้อมอพยพหนีไฟประจำปี"],
        courseIds: ["crs-newemp"],
        inspections: ["ตรวจเช็กถังดับเพลิงประจำเดือน และระบบแจ้งเหตุเพลิงไหม้ประจำปี"]
      },
      {
        id: "fac-height",
        label: "มีงานบนที่สูง (ตั้งแต่ 2 เมตรขึ้นไป) นั่งร้าน หรือโรยตัว",
        description: "งานซ่อมบำรุงหลังคา โครงสร้างเหล็ก หรืองานก่อสร้าง",
        defaultChecked: false,
        lawIds: ["law-height-2564"],
        actions: ["อบรมการทำงานบนที่สูงและใช้ Full Body Harness"],
        courseIds: ["crs-wah-basic"],
        inspections: ["ตรวจเช็กอุปกรณ์กันตกและนั่งร้านก่อนใช้งาน"]
      }
    ],
    trainingGallery: [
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
    ],
    members: [],
    assessments: [],
    roster: [
      {
        id: "rst-1001",
        registrationId: "reg-1001",
        userId: "",
        company: "บริษัท ไทยอินดัสเตรียล พาร์ท จำกัด",
        employeeCode: "EMP-042",
        fullName: "นายกิตติพงษ์ ชัยชนะ",
        phone: "081-555-0142",
        email: "kittipong@example.co.th",
        courseId: "crs-jorpor-sup",
        courseTitle: "เจ้าหน้าที่ความปลอดภัยในการทำงาน ระดับหัวหน้างาน (จป.หัวหน้างาน)",
        scheduleId: "sch-001",
        trainingDate: "2026-12-16",
        attendance: "registered",
        certificateNo: "",
        issuedDate: "",
        expiryDate: "",
        notes: "รุ่น 16-17 ธ.ค. 2569 รังสิต"
      },
      {
        id: "rst-1002",
        registrationId: "",
        userId: "",
        company: "บริษัท ไทยอินดัสเตรียล พาร์ท จำกัด",
        employeeCode: "EMP-018",
        fullName: "นางสาวปวีณา สุขสวัสดิ์",
        phone: "089-444-0118",
        email: "paweena@example.co.th",
        courseId: "crs-confined",
        courseTitle: "ความปลอดภัยในการทำงานในที่อับอากาศ (ครบ 4 ผู้)",
        scheduleId: "",
        trainingDate: "2026-01-20",
        attendance: "passed",
        certificateNo: "THO-CS-2569-018",
        issuedDate: "2026-01-21",
        expiryDate: "2027-01-20",
        notes: "บทบาท: ผู้ควบคุมงาน (ใกล้ครบกำหนดทบทวน)"
      },
      {
        id: "rst-1003",
        registrationId: "",
        userId: "",
        company: "บริษัท อีสเทิร์น โลจิสติกส์ จำกัด",
        employeeCode: "EMP-205",
        fullName: "นายอนุชา ใจมั่น",
        phone: "086-777-0205",
        email: "",
        courseId: "crs-crane",
        courseTitle: "ความปลอดภัยในการทำงานปั้นจั่น (ผู้บังคับ ผู้ให้สัญญาณ ผู้ยึดเกาะวัสดุ และผู้ควบคุม)",
        scheduleId: "",
        trainingDate: "2024-11-10",
        attendance: "passed",
        certificateNo: "THO-CR-2567-205",
        issuedDate: "2024-11-11",
        expiryDate: "2026-11-10",
        notes: "เกินกำหนดทบทวนความรู้ ควรส่งอบรมซ้ำ"
      }
    ],
    instructors: [
      {
        id: "ins-01",
        name: "อาจารย์อรรถพล สุขสวัสดิ์",
        title: "วิทยากรผู้เชี่ยวชาญด้าน จป. และกฎหมายความปลอดภัย (จป.วิชาชีพ)",
        specialty: "จป.หัวหน้างาน / จป.บริหาร / คปอ. / กฎหมายความปลอดภัย",
        licenseNo: "วิทยากรขึ้นทะเบียนกรมสวัสดิการฯ • จป.วิชาชีพ",
        experienceYears: 14,
        bio: "อดีตผู้จัดการฝ่ายอาชีวอนามัยและความปลอดภัยโรงงานอุตสาหกรรมปิโตรเคมีและยานยนต์ ให้คำปรึกษาการตรวจประเมินความสอดคล้องกฎหมายความปลอดภัย (Safety Audit) และออกแบบหลักสูตร จป. และ คปอ. ให้องค์กรชั้นนำกว่า 200 แห่ง",
        certifications: [
          "วิทยากรขึ้นทะเบียนตามประกาศกรมสวัสดิการและคุ้มครองแรงงาน",
          "วุฒิบัตร จป.ระดับวิชาชีพ (อาชีวอนามัยและความปลอดภัย)",
          "ISO 45001 Lead Auditor"
        ],
        courseIds: ["crs-jorpor-sup", "crs-jorpor-mgmt", "crs-kpo", "crs-jorpor-tech", "crs-newemp"],
        customSections: [
          {
            title: "ประวัติการศึกษา",
            content: "ปริญญาโท วท.ม. อาชีวอนามัยและความปลอดภัย มหาวิทยาลัยมหิดล\nปริญญาตรี วท.บ. อาชีวอนามัยและความปลอดภัย"
          },
          {
            title: "ผลงานและองค์กรที่เคยบรรยาย",
            content: "ที่ปรึกษาระบบความปลอดภัยและวิทยากรบรรยายให้โรงงานปิโตรเคมี นิคมอุตสาหกรรมมาบตาพุด และอมตะซิตี้ กว่า 200 แห่ง"
          }
        ],
        photoUrl: "",
        active: true,
        order: 1
      },
      {
        id: "ins-02",
        name: "อาจารย์ธนากร วัฒนไพศาล",
        title: "หัวหน้าทีมฝึกภาคปฏิบัติ งานบนที่สูง & IRATA Level 3",
        specialty: "ทำงานบนที่สูง / IRATA Rope Access / นั่งร้าน & กู้ภัยบนที่สูง",
        licenseNo: "IRATA Level 3 • วิทยากรงานบนที่สูงและนั่งร้าน",
        experienceYears: 11,
        bio: "ผู้เชี่ยวชาญด้านระบบป้องกันการตกจากที่สูง การกู้ภัยด้วยเชือก และการตรวจสอบความปลอดภัยนั่งร้านในโรงกลั่นน้ำมัน โรงไฟฟ้า และงานก่อสร้างอาคารสูง",
        certifications: [
          "IRATA Rope Access Level 3 Supervisor",
          "Working at Height & Rescue Instructor",
          "Scaffolding Inspector & Safety Supervisor"
        ],
        courseIds: ["crs-wah-basic", "crs-irata", "crs-scaffold"],
        customSections: [
          {
            title: "ประวัติการศึกษาและวุฒิบัตรสากล",
            content: "ปริญญาตรี วิศวกรรมศาสตร์\nIRATA Rope Access Level 3 Supervisor (ผู้ควบคุมงานเชือกระดับสากล)"
          },
          {
            title: "ประสบการณ์ภาคสนาม",
            content: "ออกแบบแผนกู้ภัยบนที่สูงและตรวจสอบโครงสร้างนั่งร้านในโรงกลั่นน้ำมันและโรงไฟฟ้าทั่วประเทศ"
          }
        ],
        photoUrl: "",
        active: true,
        order: 2
      },
      {
        id: "ins-03",
        name: "อาจารย์ปิยะพงษ์ เจริญกิจ",
        title: "วิทยากรงานอันตรายเฉพาะทาง ที่อับอากาศ อัคคีภัย และเครื่องจักร",
        specialty: "ที่อับอากาศ 4 ผู้ / ดับเพลิงขั้นต้น / ไฟฟ้า / ปั้นจั่น / สารเคมี",
        licenseNo: "วิทยากรที่อับอากาศ & ดับเพลิงขึ้นทะเบียนถูกต้อง",
        experienceYears: 12,
        bio: "วิทยากรหลักสูตรงานอันตรายเฉพาะทางและทีมตอบโต้เหตุฉุกเฉินในโรงงานอุตสาหกรรม ชำนาญการฝึกภาคปฏิบัติในที่อับอากาศ การดับเพลิง และความปลอดภัยไฟฟ้า (LOTO)",
        certifications: [
          "วิทยากรฝึกอบรมความปลอดภัยในการทำงานในที่อับอากาศ (ครบ 4 ผู้)",
          "ครูฝึกดับเพลิงขั้นต้นและการอพยพหนีไฟตามกฎหมาย",
          "Electrical Safety (LOTO) & Hazardous Material Response Trainer"
        ],
        courseIds: ["crs-confined", "crs-fire", "crs-electric", "crs-crane", "crs-forklift", "crs-chem-firstaid"],
        customSections: [
          {
            title: "ความเชี่ยวชาญภาคสนามและอุปกรณ์ฝึก",
            content: "ออกแบบสถานีฝึกจำลองที่อับอากาศ (4 ผู้) แผนซ้อมดับเพลิงและอพยพหนีไฟประจำปี และระบบ Lockout/Tagout (LOTO) สำหรับงานซ่อมบำรุง"
          }
        ],
        photoUrl: "",
        active: true,
        order: 3
      }
    ]
  };
})();
