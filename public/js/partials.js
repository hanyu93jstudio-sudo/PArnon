(function () {
  const PAGE = document.body.dataset.page || "home";
  const BASE = document.body.dataset.base || "";

  function href(path) {
    return `${BASE}${path}`;
  }

  function isActive(target) {
    if (target === "about" && (PAGE === "about" || PAGE === "services" || PAGE === "projects")) return "is-active";
    if (target === "courses" && (PAGE === "courses" || PAGE === "course-detail")) return "is-active";
    return PAGE === target ? "is-active" : "";
  }

  const HEADER_HTML = `
  <div class="site-watermark" aria-hidden="true">
    <img id="site-watermark-img" src="${href("assets/the-one-logo.jpg?v=20261226c")}" alt="" loading="eager" decoding="async">
  </div>

  <div id="admin-session-bar" class="admin-session-bar" hidden>
    <div class="container admin-session-inner">
      <div class="admin-session-status">
        <span class="admin-dot" aria-hidden="true"></span>
        <strong data-i18n="adminBar.title">โหมดผู้ดูแลระบบ (Admin Mode)</strong>
        <span class="admin-session-hint" data-i18n="adminBar.hint">สามารถแก้ไขหลักสูตร ตารางอบรม ผลงาน ลูกค้า และข้อมูลหน้าเว็บได้ทันที</span>
      </div>
      <div class="admin-session-controls">
        <button id="open-admin-console-btn" type="button" class="btn btn-sm btn-accent" data-i18n="adminBar.openConsole">จัดการข้อมูลทั้งหมด (Admin Console)</button>
        <button id="quick-add-course-btn" type="button" class="btn btn-sm btn-outline-light" data-i18n="adminBar.addCourse">+ เพิ่มหลักสูตร</button>
        <button id="quick-add-gallery-btn" type="button" class="btn btn-sm btn-outline-light" data-i18n="adminBar.addGallery">+ เพิ่มภาพสไลด์</button>
        <button id="admin-logout-btn" type="button" class="btn btn-sm btn-ghost-light" data-i18n="adminBar.logout">ออกจากระบบ</button>
      </div>
    </div>
  </div>

  <header class="site-header">
    <div class="container header-shell">
      <a href="${href("index.html")}" class="brand" aria-label="หน้าแรก THE ONE SAFETY TRAINING">
        <span class="brand-seal">
          <img id="brand-logo-img" src="${href("assets/the-one-logo.jpg?v=20261226c")}" alt="THE ONE Safety Training">
        </span>
        <span class="brand-text">
          <strong id="brand-name">THE ONE</strong>
          <small id="brand-subtitle">SAFETY TRAINING CO., LTD.</small>
        </span>
        <span class="brand-divider" aria-hidden="true"></span>
        <span class="brand-company-stack">
          <strong id="header-company-th">บริษัท เดอะ วัน เซฟตี้ เทรนนิ่ง จำกัด</strong>
          <small id="header-company-en">THE ONE SAFETY TRAINING CO., LTD.</small>
        </span>
      </a>

      <button id="mobile-nav-toggle" type="button" class="mobile-nav-toggle" aria-expanded="false" aria-controls="primary-nav" aria-label="เปิดเมนูนำทาง">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>

      <div class="header-right-stack">
        <div class="header-lang-row">
          <div id="lang-switcher" class="lang-switcher" role="group" aria-label="เลือกภาษา / Language">
            <button type="button" class="lang-btn is-active" data-set-lang="th" aria-pressed="true">
              <span class="lang-flag" aria-hidden="true">
                <svg width="18" height="12" viewBox="0 0 18 12"><rect width="18" height="12" rx="1.5" fill="#A51931"/><rect y="2" width="18" height="8" fill="#F4F5F8"/><rect y="4" width="18" height="4" fill="#2D2A4A"/></svg>
              </span>
              <span>TH</span>
            </button>
            <button type="button" class="lang-btn" data-set-lang="en" aria-pressed="false">
              <span class="lang-flag" aria-hidden="true">
                <svg width="18" height="12" viewBox="0 0 18 12"><rect width="18" height="12" rx="1.5" fill="#012169"/><path d="M0 0L18 12M18 0L0 12" stroke="#FFF" stroke-width="2.2"/><path d="M0 0L18 12M18 0L0 12" stroke="#C8102E" stroke-width="1.2"/><path d="M9 0V12M0 6H18" stroke="#FFF" stroke-width="3.2"/><path d="M9 0V12M0 6H18" stroke="#C8102E" stroke-width="1.8"/></svg>
              </span>
              <span>EN</span>
            </button>
            <button type="button" class="lang-btn" data-set-lang="zh" aria-pressed="false">
              <span class="lang-flag" aria-hidden="true">
                <svg width="18" height="12" viewBox="0 0 18 12"><rect width="18" height="12" rx="1.5" fill="#DE2910"/><circle cx="4" cy="4" r="1.4" fill="#FFDE00"/><circle cx="6.8" cy="2.1" r="0.45" fill="#FFDE00"/><circle cx="7.8" cy="3.6" r="0.45" fill="#FFDE00"/><circle cx="7.5" cy="5.4" r="0.45" fill="#FFDE00"/><circle cx="6.2" cy="6.6" r="0.45" fill="#FFDE00"/></svg>
              </span>
              <span>中文</span>
            </button>
          </div>
        </div>

        <nav id="primary-nav" class="primary-nav" aria-label="เมนูหลัก">
          <a href="${href("index.html")}" class="nav-link ${isActive("home")}" data-i18n="nav.home">หน้าแรก</a>
          <div class="nav-dropdown" data-menu-key="about">
            <a href="${href("about.html")}" class="nav-link nav-dropdown-trigger ${isActive("about")}" data-i18n="nav.about">เกี่ยวกับเรา</a>
            <div class="nav-dropdown-menu" role="menu">
              <a href="${href("about.html")}" data-i18n="nav.aboutCompany" role="menuitem">ข้อมูลบริษัท / เกี่ยวกับเรา</a>
              <a href="${href("services.html")}" data-menu-key="services" data-i18n="nav.servicesFull" role="menuitem">บริการฝึกอบรมสำหรับองค์กร</a>
              <a href="${href("projects.html")}" data-menu-key="projects" data-i18n="nav.projectsFull" role="menuitem">ผลงานและลูกค้าของเรา</a>
            </div>
          </div>
          <div class="nav-dropdown" data-menu-key="courses">
            <a href="${href("courses.html")}" class="nav-link nav-dropdown-trigger ${isActive("courses")}" data-i18n="nav.courses">หลักสูตรอบรม</a>
            <div class="nav-dropdown-menu" role="menu">
              <a href="${href("courses.html")}" data-i18n="nav.courseCategories" role="menuitem">หมวดหมู่หลักสูตรอบรม</a>
              <a href="${href("courses.html#catalog")}" data-i18n="nav.allCourses" role="menuitem">ดูหลักสูตรทั้งหมด</a>
              <a href="${href("courses/")}" data-i18n="nav.courseDirectory" role="menuitem">รวมหลักสูตรทั้งหมด (สารบัญ)</a>
            </div>
          </div>
          <a href="${href("schedule.html")}" class="nav-link ${isActive("schedule")}" data-menu-key="schedule" data-i18n="nav.schedule">ตารางอบรม</a>
          <div id="knowledge-nav-dropdown" class="nav-dropdown">
            <a href="${href("knowledge.html")}" class="nav-link nav-dropdown-trigger ${isActive("knowledge")}" data-i18n="nav.knowledge">คลังความรู้</a>
            <div class="nav-dropdown-menu" role="menu">
              <a href="${href("knowledge.html#assessment")}" data-menu-key="assessment" data-i18n="nav.assessment" role="menuitem">ประเมินกฎหมายโรงงาน</a>
              <a href="${href("knowledge.html#laws")}" data-menu-key="laws" data-i18n="nav.lawsFull" role="menuitem">ค้นหากฎหมายความปลอดภัย</a>
              <a href="${href("knowledge.html#instructors")}" data-menu-key="instructors" data-i18n="nav.instructorsFull" role="menuitem">ทีมวิทยากรผู้ทรงคุณวุฒิ</a>
            </div>
          </div>
          <a href="${href("contact.html")}" class="nav-link ${isActive("contact")}" data-menu-key="contact" data-i18n="nav.contact">ติดต่อเรา</a>
          <button id="header-register-btn" type="button" class="btn btn-accent btn-sm header-cta-btn" data-menu-key="headerRegister">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span data-i18n="nav.registerCta">สมัครอบรม</span>
          </button>
        </nav>
      </div>
    </div>
  </header>

  <div id="announcement-bar" class="announcement-bar" role="region" aria-label="ประกาศ" hidden>
    <div class="container announcement-inner">
      <span class="announcement-tag" data-i18n="ann.tag">ประกาศ</span>
      <p id="announcement-text"></p>
    </div>
  </div>
  `;

  const FOOTER_HTML = `
  <footer id="contact-section" class="site-footer">
    <div class="container footer-mockup-grid" data-menu-section="contact">
      <div class="footer-col footer-col-brand">
        <a href="${href("index.html")}" class="footer-brand-lockup">
          <img id="footer-logo-img" src="${href("assets/the-one-logo.jpg?v=20261226c")}" alt="THE ONE SAFETY TRAINING">
          <div>
            <h3 id="footer-brand-name">THE ONE</h3>
            <small>SAFETY TRAINING CO., LTD.</small>
          </div>
        </a>
        <div class="footer-company-info">
          <strong id="footer-company-th">บริษัท เดอะ วัน เซฟตี้ เทรนนิ่ง จำกัด</strong>
          <small id="footer-company-en">THE ONE SAFETY TRAINING CO., LTD.</small>
          <p id="footer-address" class="footer-text"></p>
          <div id="footer-licenses-list" class="footer-licenses-list" hidden></div>
        </div>
      </div>

      <div class="footer-col">
        <h4 data-i18n="footer.aboutHeading">เกี่ยวกับเรา</h4>
        <ul class="footer-list">
          <li><a href="${href("about.html")}" data-i18n="footer.aboutCompany">ข้อมูลบริษัท</a></li>
          <li><a href="${href("about.html#vision")}" data-i18n="footer.aboutVision">วิสัยทัศน์และพันธกิจ</a></li>
          <li><a href="${href("about.html#standards")}" data-i18n="footer.aboutStandards">มาตรฐานและการรับรอง</a></li>
          <li><a href="${href("services.html")}" data-i18n="footer.aboutServices">บริการสำหรับองค์กร</a></li>
          <li><a href="${href("projects.html")}" data-i18n="footer.aboutProjects">ผลงานและลูกค้าของเรา</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4 data-i18n="footer.coursesHeading">หลักสูตรอบรม</h4>
        <ul class="footer-list">
          <li><a href="${href("course-detail.html?id=crs-jorpor-sup")}" data-i18n="footer.courseSup">จป. หัวหน้างาน</a></li>
          <li><a href="${href("course-detail.html?id=crs-jorpor-mgmt")}" data-i18n="footer.courseMgmt">จป. บริหาร</a></li>
          <li><a href="${href("course-detail.html?id=crs-kpo")}" data-i18n="footer.courseKpo">คปอ.</a></li>
          <li><a href="${href("course-detail.html?id=crs-wah-basic")}" data-i18n="footer.courseHeight">ทำงานบนที่สูง / IRATA</a></li>
          <li><a href="${href("courses.html")}" data-i18n="footer.courseAll">หลักสูตรอื่น ๆ (ทั้งหมด)</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4 data-i18n="footer.knowledgeHeading">คลังความรู้</h4>
        <ul class="footer-list">
          <li><a href="${href("knowledge.html#assessment")}" data-i18n="footer.knowledgeQuiz">ประเมินกฎหมายโรงงาน</a></li>
          <li><a href="${href("knowledge.html#laws")}" data-i18n="footer.knowledgeLaws">กฎหมายและมาตรฐาน</a></li>
          <li><a href="${href("knowledge.html#instructors")}" data-i18n="footer.knowledgeInstructors">ทีมวิทยากรผู้ทรงคุณวุฒิ</a></li>
          <li><a href="${href("schedule.html")}" data-i18n="footer.knowledgeSchedule">ตารางอบรมประจำเดือน</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4 data-i18n="footer.contactHeading">ติดต่อเรา</h4>
        <ul class="footer-list footer-contact-list">
          <li>Public: <strong id="footer-phone-public">091-887-5136</strong></li>
          <li>In-House: <strong id="footer-phone-inhouse">083-939-9514</strong></li>
          <li><span data-i18n="footer.irataLabel">IRATA / ที่สูง:</span> <strong id="footer-phone-irata">082-838-9541</strong></li>
          <li><span id="footer-email">contact@theonesafety.com</span></li>
          <li>LINE: <a id="footer-line-link" href="https://lin.ee/yveIJSZ" target="_blank" rel="noopener noreferrer" class="footer-social-link"><strong id="footer-line">@theonesafety</strong></a></li>
          <li id="footer-facebook-row" hidden>Facebook: <a id="footer-facebook-link" href="#" target="_blank" rel="noopener noreferrer" class="footer-social-link"></a></li>
        </ul>
        <div id="footer-social-icons" class="footer-social-icons"></div>
      </div>
    </div>

    <div class="container footer-bottom">
      <small>© <span id="footer-year"></span> <span id="footer-copyright-brand">THE ONE SAFETY</span>. <span data-i18n="footer.copyrightSuffix">ระบบจัดการหลักสูตรอบรมความปลอดภัยในการทำงาน</span></small>
      <div class="footer-meta-actions">
        <div id="member-utility-slot" class="member-utility-slot" data-menu-key="memberAuth"></div>
        <span id="storage-mode-badge" class="mode-pill" title="สถานะการจัดเก็บข้อมูล">กำลังเชื่อมต่อ...</span>
        <button id="admin-entry-btn" type="button" class="footer-admin-link">
          <span data-i18n="utility.adminLogin">เข้าสู่ระบบ Admin</span>
        </button>
        <button id="footer-admin-link" type="button" class="footer-admin-link" hidden>Admin</button>
      </div>
    </div>
  </footer>
  `;

  const MODALS_HTML = `
  <span id="tax-benefit-text" hidden></span>
  <span id="inhouse-phone-display" hidden></span>
  <button id="open-inhouse-quote-btn" type="button" hidden></button>
  <form id="hero-search-form" hidden><input id="hero-search-input" type="search"></form>

  <dialog id="course-detail-dialog" class="modal modal-lg" aria-labelledby="detail-course-title">
    <div class="modal-header">
      <div>
        <span id="detail-course-badge" class="badge"></span>
        <h2 id="detail-course-title" class="modal-title"></h2>
      </div>
      <button type="button" class="icon-close-btn" data-close-dialog="course-detail-dialog" aria-label="ปิดหน้าต่าง">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div id="course-detail-body" class="modal-body"></div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" data-close-dialog="course-detail-dialog" data-i18n="modal.close">ปิด</button>
      <button id="detail-register-btn" type="button" class="btn btn-accent" data-i18n="modal.registerCourse">สมัครอบรม / ขอใบเสนอราคา</button>
    </div>
  </dialog>

  <dialog id="instructor-detail-dialog" class="modal modal-lg" aria-labelledby="detail-instructor-title">
    <div class="modal-header">
      <div>
        <span id="detail-instructor-code" class="badge badge-amber">INSTRUCTOR</span>
        <h2 id="detail-instructor-title" class="modal-title">ประวัติวิทยากร</h2>
      </div>
      <button type="button" class="icon-close-btn" data-close-dialog="instructor-detail-dialog" aria-label="ปิดหน้าต่าง">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div id="instructor-detail-body" class="modal-body"></div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline" data-close-dialog="instructor-detail-dialog" data-i18n="modal.close">ปิด</button>
    </div>
  </dialog>

  <dialog id="registration-dialog" class="modal" aria-labelledby="reg-dialog-title">
    <div class="modal-header">
      <h2 id="reg-dialog-title" class="modal-title" data-i18n="reg.title">สมัครอบรม / ขอใบเสนอราคา</h2>
      <button type="button" class="icon-close-btn" data-close-dialog="registration-dialog" aria-label="ปิดหน้าต่าง">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <form id="registration-form" class="modal-body form-stack">
      <div class="form-row">
        <div class="form-group">
          <label for="reg-type" data-i18n="reg.type">รูปแบบที่สนใจ</label>
          <select id="reg-type" name="type" required>
            <option value="Public" data-i18n="reg.typePublic">Public Training (ส่งพนักงานเข้าอบรม)</option>
            <option value="In-House" data-i18n="reg.typeInhouse">In-House Training (จัดอบรมภายในองค์กร)</option>
            <option value="Online" data-i18n="reg.typeOnline">Online / Zoom Training</option>
          </select>
        </div>
        <div class="form-group">
          <label for="reg-seats" data-i18n="reg.seats">จำนวนผู้เข้าอบรม (ท่าน)</label>
          <input id="reg-seats" name="seats" type="number" min="1" max="500" value="1" required>
        </div>
      </div>
      <div class="form-group">
        <label for="reg-course" data-i18n="reg.course">หลักสูตร</label>
        <select id="reg-course" name="courseId" required></select>
      </div>
      <div id="reg-schedule-wrap" class="form-group">
        <label for="reg-schedule" data-i18n="reg.schedule">เลือกรอบอบรมที่ต้องการ (ถ้ามี)</label>
        <select id="reg-schedule" name="scheduleId"><option value="" data-i18n="reg.scheduleNone">-- ยังไม่ระบุรอบ / ให้เจ้าหน้าที่แนะนำ --</option></select>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="reg-fullname"><span data-i18n="reg.fullname">ชื่อ-นามสกุล ผู้ติดต่อ</span> <span class="req">*</span></label>
          <input id="reg-fullname" name="fullName" type="text" required data-i18n-placeholder="reg.fullnamePlaceholder" placeholder="เช่น คุณสมชาย ใจดี">
        </div>
        <div class="form-group">
          <label for="reg-company" data-i18n="reg.company">ชื่อบริษัท / หน่วยงาน</label>
          <input id="reg-company" name="company" type="text" data-i18n-placeholder="reg.companyPlaceholder" placeholder="เช่น บริษัท ตัวอย่าง จำกัด">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="reg-phone"><span data-i18n="reg.phone">เบอร์โทรศัพท์ติดต่อ</span> <span class="req">*</span></label>
          <input id="reg-phone" name="phone" type="tel" required placeholder="08X-XXX-XXXX">
        </div>
        <div class="form-group">
          <label for="reg-email" data-i18n="reg.email">อีเมล</label>
          <input id="reg-email" name="email" type="email" placeholder="name@company.co.th">
        </div>
      </div>
      <div class="form-group">
        <label for="reg-notes" data-i18n="reg.notes">หมายเหตุเพิ่มเติม (เช่น วันที่สะดวก สถานที่ หรือข้อมูลออกใบกำกับภาษี)</label>
        <textarea id="reg-notes" name="notes" rows="3" data-i18n-placeholder="reg.notesPlaceholder" placeholder="ระบุรายละเอียดเพิ่มเติม..."></textarea>
      </div>
      <div class="modal-footer modal-footer-inline">
        <button type="button" class="btn btn-outline" data-close-dialog="registration-dialog" data-i18n="modal.cancel">ยกเลิก</button>
        <button type="submit" class="btn btn-accent" data-i18n="reg.submit">ส่งข้อมูลการลงทะเบียน</button>
      </div>
    </form>
  </dialog>

  <dialog id="booking-receipt-dialog" class="modal modal-lg" aria-labelledby="receipt-dialog-title">
    <div class="modal-header no-print">
      <div>
        <h2 id="receipt-dialog-title" class="modal-title" data-i18n="receipt.title">สรุปใบยืนยันคำขอ &amp; ประมาณการค่าใช้จ่าย</h2>
        <p class="muted-note" data-i18n="receipt.subtitle">โปรดบันทึกรหัสอ้างอิงหรือสั่งพิมพ์เป็นเอกสารประกอบการขออนุมัติ</p>
      </div>
      <button type="button" class="icon-close-btn" data-close-dialog="booking-receipt-dialog" aria-label="ปิดหน้าต่าง">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div id="booking-receipt-body" class="modal-body"></div>
    <div class="modal-footer no-print">
      <button type="button" class="btn btn-outline" id="copy-booking-ref-btn" data-i18n="receipt.copyRef">คัดลอกรหัสอ้างอิง</button>
      <button type="button" class="btn btn-navy" id="print-booking-receipt-btn" data-i18n="receipt.printBtn">พิมพ์ใบยืนยัน / ใบเสนอราคาเบื้องต้น</button>
      <button type="button" class="btn btn-accent" data-close-dialog="booking-receipt-dialog" data-i18n="modal.close">ปิดหน้าต่าง</button>
    </div>
  </dialog>

  <dialog id="admin-login-dialog" class="modal modal-sm" aria-labelledby="login-dialog-title">
    <div class="modal-header">
      <h2 id="login-dialog-title" class="modal-title" data-i18n="adminLogin.title">เข้าสู่ระบบผู้ดูแล (Admin)</h2>
      <button type="button" class="icon-close-btn" data-close-dialog="admin-login-dialog" aria-label="ปิดหน้าต่าง">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <form id="admin-login-form" class="modal-body form-stack">
      <p class="helper-box" data-i18n="adminLogin.hint">ค่าเริ่มต้นสำหรับทดสอบ: ชื่อผู้ใช้ admin / รหัสผ่าน admin123</p>
      <div class="form-group">
        <label for="login-username" data-i18n="adminLogin.username">ชื่อผู้ใช้</label>
        <input id="login-username" type="text" value="admin" required autocomplete="username">
      </div>
      <div class="form-group">
        <label for="login-password" data-i18n="adminLogin.password">รหัสผ่าน</label>
        <input id="login-password" type="password" required autocomplete="current-password" data-i18n-placeholder="auth.loginPwPlaceholder" placeholder="กรอกรหัสผ่าน">
      </div>
      <p id="login-error" class="form-error" hidden></p>
      <div class="modal-footer modal-footer-inline">
        <button type="button" class="btn btn-outline" data-close-dialog="admin-login-dialog" data-i18n="modal.cancel">ยกเลิก</button>
        <button type="submit" class="btn btn-navy" data-i18n="adminLogin.submit">เข้าสู่ระบบ</button>
      </div>
    </form>
  </dialog>

  <dialog id="admin-console-dialog" class="modal modal-xl" aria-labelledby="admin-console-title">
    <div class="modal-header admin-console-header">
      <div>
        <h2 id="admin-console-title" class="modal-title">ระบบจัดการหลังบ้านผ่านหน้าเว็บ (Admin Console)</h2>
        <p class="modal-subtitle">ทุกการแก้ไขจะอัปเดตหน้าเว็บไซต์ทันทีและบันทึกลงฐานข้อมูล</p>
      </div>
      <button type="button" class="icon-close-btn" data-close-dialog="admin-console-dialog" aria-label="ปิดหน้าต่าง">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="admin-tabs" role="tablist" aria-label="เมนูจัดการข้อมูล">
      <button type="button" class="admin-tab is-active" data-admin-tab="courses">หลักสูตร (<span id="tab-count-courses">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="gallery">ภาพการอบรม (<span id="tab-count-gallery">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="schedules">ตารางอบรม (<span id="tab-count-schedules">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="categories">หมวดหมู่ (<span id="tab-count-categories">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="projects">ผลงาน &amp; ลูกค้า (<span id="tab-count-projects">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="contacts">ข้อความติดต่อ (<span id="tab-count-contacts">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="laws">กฎหมาย (<span id="tab-count-laws">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="instructors">ผู้สอน/วิทยากร (<span id="tab-count-instructors">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="factors">เกณฑ์ประเมินโรงงาน (<span id="tab-count-factors">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="registrations">ผู้สมัคร/ขอราคา (<span id="tab-count-registrations">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="roster">รายชื่ออบรม/วุฒิบัตร (<span id="tab-count-roster">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="members">สมาชิก &amp; ผลประเมิน (<span id="tab-count-members">0</span>)</button>
      <button type="button" class="admin-tab" data-admin-tab="settings">เมนู, หน้าเว็บ &amp; ตั้งค่า</button>
    </div>
    <div id="admin-console-body" class="modal-body admin-console-body"></div>
  </dialog>

  <dialog id="course-editor-dialog" class="modal modal-lg" aria-labelledby="course-editor-title">
    <div class="modal-header">
      <h2 id="course-editor-title" class="modal-title">เพิ่ม / แก้ไขหลักสูตร</h2>
      <button type="button" class="icon-close-btn" data-close-dialog="course-editor-dialog" aria-label="ปิดหน้าต่าง">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <form id="course-editor-form" class="modal-body form-stack">
      <input type="hidden" id="edit-course-id">
      <div class="form-row">
        <div class="form-group">
          <label for="edit-course-code">รหัสหลักสูตร <span class="req">*</span></label>
          <input id="edit-course-code" type="text" required placeholder="เช่น SS-JP01">
        </div>
        <div class="form-group">
          <label for="edit-course-category">หมวดหมู่ <span class="req">*</span></label>
          <select id="edit-course-category" required></select>
        </div>
      </div>
      <div class="form-group">
        <label for="edit-course-title">ชื่อหลักสูตร <span class="req">*</span></label>
        <input id="edit-course-title" type="text" required placeholder="ชื่อหลักสูตรอบรม">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="edit-course-duration">ระยะเวลาอบรม <span class="req">*</span></label>
          <input id="edit-course-duration" type="text" required placeholder="เช่น 2 วัน (12 ชั่วโมง)">
        </div>
        <div class="form-group">
          <label for="edit-course-price">ราคา Public (บาท/ท่าน) <span class="req">*</span></label>
          <input id="edit-course-price" type="number" min="0" step="50" required>
        </div>
      </div>
      <div class="form-group">
        <label for="edit-course-inhouse-note">ราคา / เงื่อนไข In-House</label>
        <input id="edit-course-inhouse-note" type="text" placeholder="เช่น เริ่มต้น 18,500 บาท / รุ่น (ไม่เกิน 30 ท่าน)">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>รูปแบบการจัดอบรมที่เปิดสอน</label>
          <div class="checkbox-row">
            <label><input type="checkbox" name="edit-format" value="Public"> Public</label>
            <label><input type="checkbox" name="edit-format" value="In-House"> In-House</label>
            <label><input type="checkbox" name="edit-format" value="Online"> Online</label>
          </div>
        </div>
        <div class="form-group">
          <label>สถานะการแสดงผล</label>
          <div class="checkbox-row">
            <label><input type="checkbox" id="edit-course-active" checked> เปิดแสดงหน้าเว็บ</label>
            <label><input type="checkbox" id="edit-course-featured"> ปักหมุดแนะนำ (Featured)</label>
          </div>
        </div>
      </div>
      <div class="form-group">
        <label for="edit-course-summary">คำอธิบายย่อหลักสูตร <span class="req">*</span></label>
        <textarea id="edit-course-summary" rows="2" required></textarea>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="edit-course-legal">กฎหมาย / มาตรฐานอ้างอิง</label>
          <input id="edit-course-legal" type="text" placeholder="เช่น กฎกระทรวง... พ.ศ. 2565">
        </div>
        <div class="form-group">
          <label for="edit-course-audience">กลุ่มเป้าหมาย / คุณสมบัติผู้เข้าอบรม</label>
          <input id="edit-course-audience" type="text" placeholder="เช่น หัวหน้างาน, ช่างเทคนิค">
        </div>
      </div>
      <div class="form-group">
        <label for="edit-course-syllabus">หัวข้อการอบรม (แยกบรรทัดละ 1 หัวข้อ)</label>
        <textarea id="edit-course-syllabus" rows="4"></textarea>
      </div>
      <div class="form-group">
        <label for="edit-course-deliverables">สิ่งที่ผู้เข้าอบรมจะได้รับ (แยกบรรทัดละ 1 รายการ)</label>
        <textarea id="edit-course-deliverables" rows="3"></textarea>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="edit-course-image-url">ลิงก์รูปภาพหลักสูตร</label>
          <input id="edit-course-image-url" type="text" placeholder="https://... หรือ assets/...">
        </div>
        <div class="form-group">
          <label for="edit-course-image-file">หรืออัปโหลดรูปจากเครื่อง</label>
          <input id="edit-course-image-file" type="file" accept="image/*">
        </div>
      </div>
      <div id="edit-course-image-preview-wrap" class="image-preview-box" hidden>
        <img id="edit-course-image-preview" alt="ตัวอย่างรูปภาพหลักสูตร" referrerpolicy="no-referrer">
        <div class="image-preview-actions">
          <span id="edit-course-image-status" class="muted-note">ตัวอย่างรูปภาพที่จะแสดงบนการ์ดหลักสูตร</span>
          <button type="button" id="clear-course-image-btn" class="btn btn-sm btn-danger-outline">ลบรูปภาพ</button>
        </div>
      </div>
      <div class="modal-footer modal-footer-inline">
        <button type="button" class="btn btn-outline" data-close-dialog="course-editor-dialog">ยกเลิก</button>
        <button type="submit" id="course-editor-submit-btn" class="btn btn-accent">บันทึกข้อมูลหลักสูตร</button>
      </div>
    </form>
  </dialog>

  <dialog id="member-auth-dialog" class="modal modal-sm" aria-labelledby="member-auth-title">
    <div class="modal-header">
      <div>
        <h2 id="member-auth-title" class="modal-title" data-i18n="auth.title">บัญชีสมาชิกสถานประกอบการ</h2>
        <p class="muted-note" data-i18n="auth.subtitle">สมัครสมาชิกฟรีเพื่อดูผลประเมินกฎหมายฉบับเต็มและบันทึกประวัติของบริษัท</p>
      </div>
      <button type="button" class="icon-close-btn" data-close-dialog="member-auth-dialog" aria-label="ปิดหน้าต่าง">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="auth-mode-tabs auth-mode-tabs-3" role="tablist">
      <button type="button" class="auth-mode-tab is-active" data-auth-mode="register" data-i18n="auth.tabRegister">สมัครสมาชิกใหม่</button>
      <button type="button" class="auth-mode-tab" data-auth-mode="login" data-i18n="auth.tabLogin">เข้าสู่ระบบ</button>
      <button type="button" class="auth-mode-tab" data-auth-mode="forgot" data-i18n="auth.tabForgot">ลืมรหัสผ่าน</button>
    </div>
    <form id="member-register-form" class="modal-body form-stack">
      <div class="form-group">
        <label for="mem-reg-name"><span data-i18n="auth.fullname">ชื่อ-นามสกุล ผู้ติดต่อ</span> <span class="req">*</span></label>
        <input id="mem-reg-name" name="fullName" type="text" required data-i18n-placeholder="reg.fullnamePlaceholder" placeholder="เช่น คุณสมชาย ใจดี">
      </div>
      <div class="form-group">
        <label for="mem-reg-company"><span data-i18n="auth.company">ชื่อบริษัท / โรงงาน / สถานประกอบการ</span> <span class="req">*</span></label>
        <input id="mem-reg-company" name="company" type="text" required data-i18n-placeholder="auth.companyPlaceholder" placeholder="เช่น บริษัท ตัวอย่างอุตสาหกรรม จำกัด">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="mem-reg-phone"><span data-i18n="auth.phone">เบอร์โทรศัพท์</span> <span class="req">*</span></label>
          <input id="mem-reg-phone" name="phone" type="tel" required placeholder="08X-XXX-XXXX">
        </div>
        <div class="form-group">
          <label for="mem-reg-email"><span data-i18n="auth.emailLogin">อีเมล (ใช้เข้าสู่ระบบ)</span> <span class="req">*</span></label>
          <input id="mem-reg-email" name="email" type="email" required placeholder="name@company.co.th">
        </div>
      </div>
      <div class="form-group">
        <label for="mem-reg-password"><span data-i18n="auth.passwordMin">รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)</span> <span class="req">*</span></label>
        <input id="mem-reg-password" name="password" type="password" minlength="6" required data-i18n-placeholder="auth.passwordPlaceholder" placeholder="ตั้งรหัสผ่าน">
      </div>
      <p id="mem-reg-error" class="form-error" hidden></p>
      <div class="modal-footer modal-footer-inline">
        <button type="button" class="btn btn-outline" data-close-dialog="member-auth-dialog" data-i18n="modal.cancel">ยกเลิก</button>
        <button type="submit" class="btn btn-accent" data-i18n="auth.submitRegister">สมัครสมาชิกและใช้งานทันที</button>
      </div>
    </form>
    <form id="member-login-form" class="modal-body form-stack" hidden>
      <div class="form-group">
        <label for="mem-login-id"><span data-i18n="auth.identifier">อีเมล หรือ เบอร์โทรศัพท์</span> <span class="req">*</span></label>
        <input id="mem-login-id" name="identifier" type="text" required placeholder="name@company.co.th">
      </div>
      <div class="form-group">
        <label for="mem-login-password"><span data-i18n="auth.password">รหัสผ่าน</span> <span class="req">*</span></label>
        <input id="mem-login-password" name="password" type="password" required data-i18n-placeholder="auth.loginPwPlaceholder" placeholder="กรอกรหัสผ่าน">
      </div>
      <p id="mem-login-error" class="form-error" hidden></p>
      <div class="modal-footer modal-footer-inline">
        <button type="button" class="btn btn-outline" data-close-dialog="member-auth-dialog" data-i18n="modal.cancel">ยกเลิก</button>
        <button type="submit" class="btn btn-navy" data-i18n="auth.submitLogin">เข้าสู่ระบบ</button>
      </div>
    </form>
    <form id="member-forgot-form" class="modal-body form-stack" hidden>
      <p id="forgot-mode-hint" class="helper-box"></p>
      <div class="form-group">
        <label for="forgot-email"><span data-i18n="auth.forgotEmail">อีเมลที่ใช้สมัครสมาชิก</span> <span class="req">*</span></label>
        <input id="forgot-email" name="email" type="email" required placeholder="name@company.co.th">
      </div>
      <div id="forgot-otp-row" class="form-group" hidden>
        <label for="forgot-otp"><span data-i18n="auth.forgotOtp">รหัส OTP 6 หลัก (ส่งไปยังอีเมล)</span> <span class="req">*</span></label>
        <div style="display:flex;gap:0.5rem">
          <input id="forgot-otp" name="code" type="text" placeholder="6-digit OTP">
          <button type="button" id="send-forgot-otp-btn" class="btn btn-outline btn-sm" style="white-space:nowrap" data-i18n="auth.requestOtp">ขอรหัส OTP</button>
        </div>
      </div>
      <div id="forgot-phone-row" class="form-group">
        <label for="forgot-phone"><span data-i18n="auth.forgotPhone">เบอร์โทรศัพท์ที่ลงทะเบียนไว้</span> <span class="req">*</span></label>
        <input id="forgot-phone" name="phone" type="tel" placeholder="08X-XXX-XXXX">
      </div>
      <div class="form-group">
        <label for="forgot-new-pw"><span data-i18n="auth.newPassword">รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)</span> <span class="req">*</span></label>
        <input id="forgot-new-pw" name="newPassword" type="password" minlength="6" required data-i18n-placeholder="auth.newPwPlaceholder" placeholder="ตั้งรหัสผ่านใหม่">
      </div>
      <p id="mem-forgot-error" class="form-error" hidden></p>
      <p id="mem-forgot-success" class="helper-box" hidden></p>
      <div class="modal-footer modal-footer-inline">
        <button type="button" class="btn btn-outline" data-close-dialog="member-auth-dialog" data-i18n="modal.cancel">ยกเลิก</button>
        <button type="submit" class="btn btn-accent" data-i18n="auth.submitForgot">ยืนยันตั้งรหัสผ่านใหม่</button>
      </div>
    </form>
  </dialog>

  <dialog id="member-portal-dialog" class="modal modal-xl" aria-labelledby="member-portal-title">
    <div class="modal-header">
      <div>
        <h2 id="member-portal-title" class="modal-title" data-i18n="portal.title">ศูนย์สมาชิกสถานประกอบการ</h2>
        <p id="member-portal-subtitle" class="muted-note"></p>
      </div>
      <button type="button" class="icon-close-btn" data-close-dialog="member-portal-dialog" aria-label="ปิดหน้าต่าง">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="admin-tabs" id="member-portal-tabs" role="tablist">
      <button type="button" class="admin-tab is-active" data-member-tab="overview" data-i18n="portal.tabOverview">ประวัติประเมิน &amp; ลงทะเบียน</button>
      <button type="button" class="admin-tab" data-member-tab="roster" data-i18n="portal.tabRoster">รายชื่อผู้เข้าอบรม &amp; วุฒิบัตร</button>
      <button type="button" class="admin-tab" data-member-tab="profile" data-i18n="portal.tabProfile">ข้อมูลบริษัท &amp; เปลี่ยนรหัสผ่าน</button>
    </div>
    <div id="member-portal-body" class="modal-body"></div>
  </dialog>

  <dialog id="welcome-course-popup-dialog" class="modal course-popup-dialog" aria-labelledby="course-popup-heading">
    <div class="modal-header course-popup-header">
      <div>
        <div class="gallery-lightbox-meta-row">
          <span id="course-popup-counter" class="badge badge-gold-counter tabular-nums">01 / 04</span>
          <span class="badge badge-amber" data-i18n="coursePopup.badge">แนะนำหลักสูตรยอดนิยม</span>
        </div>
        <h2 id="course-popup-heading" class="modal-title" data-i18n="coursePopup.heading">เลือกหลักสูตรอบรมความปลอดภัยที่ต้องการ</h2>
      </div>
      <div class="inline-actions-compact">
        <button id="course-popup-admin-btn" type="button" class="btn btn-outline btn-sm course-popup-admin-btn" data-action="open-courses-admin" data-i18n="coursePopup.adminBtn">⚙ จัดการคอร์ส</button>
        <button type="button" class="icon-close-btn" data-close-dialog="welcome-course-popup-dialog" aria-label="ปิดหน้าต่าง">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
    </div>
    <div id="course-popup-body" class="modal-body course-popup-body"></div>
  </dialog>

  <dialog id="gallery-lightbox-dialog" class="modal gallery-lightbox-dialog" aria-labelledby="lightbox-title">
    <div class="modal-header gallery-lightbox-header">
      <div>
        <div class="gallery-lightbox-meta-row">
          <span id="lightbox-counter" class="badge badge-gold-counter tabular-nums">01 / 03</span>
          <span id="lightbox-meta" class="badge badge-amber"></span>
        </div>
        <h2 id="lightbox-title" class="modal-title"></h2>
      </div>
      <button type="button" class="icon-close-btn" data-close-dialog="gallery-lightbox-dialog" aria-label="ปิดหน้าต่าง">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body gallery-lightbox-body">
      <div class="gallery-lightbox-stage">
        <button id="lightbox-prev-btn" type="button" class="slider-nav-btn slider-nav-prev" aria-label="ภาพก่อนหน้า">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <img id="lightbox-image" src="" alt="">
        <button id="lightbox-next-btn" type="button" class="slider-nav-btn slider-nav-next" aria-label="ภาพถัดไป">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </div>
      <p id="lightbox-caption" class="gallery-lightbox-caption"></p>
      <div id="lightbox-thumbs" class="gallery-lightbox-thumbs" role="tablist" aria-label="เลือกดูภาพสไลด์"></div>
      <div class="gallery-lightbox-footer">
        <button id="lightbox-autoplay-btn" type="button" class="slider-pill-btn" data-action="gallery-toggle-autoplay">⏸ หยุดชั่วคราว</button>
        <div class="gallery-lightbox-footer-cta">
          <button id="lightbox-course-btn" type="button" class="btn btn-accent btn-sm" data-action="lightbox-view-course" hidden>ดูรายละเอียดหลักสูตร</button>
          <button type="button" class="btn btn-outline btn-sm gallery-lightbox-enter-btn" data-close-dialog="gallery-lightbox-dialog" data-i18n="gallery.enterSite">เข้าสู่หน้าเว็บไซต์ →</button>
        </div>
      </div>
    </div>
  </dialog>

  <div id="floating-facebook-wrap" class="floating-facebook-wrap" data-menu-key="floatingFacebook"></div>
  <div id="toast-container" class="toast-container" aria-live="polite" aria-atomic="true"></div>
  `;

  const headerSlot = document.getElementById("site-header-slot");
  if (headerSlot) headerSlot.outerHTML = HEADER_HTML;

  const footerSlot = document.getElementById("site-footer-slot");
  if (footerSlot) footerSlot.outerHTML = FOOTER_HTML;

  if (!document.getElementById("registration-dialog")) {
    document.body.insertAdjacentHTML("beforeend", MODALS_HTML);
  }
})();
