(function () {
  const { escapeHtml, formatMoney, formatThaiDateRange, getScheduleStatusMeta, showToast } = window.SafesiriUI;

  const REG_STATUS_LABELS = {
    pending: "รอดำเนินการ",
    contacted: "ติดต่อแล้ว",
    confirmed: "ยืนยันที่นั่ง",
    cancelled: "ยกเลิก"
  };

  let activeTab = "courses";
  let adminCourseFilter = "";
  let editingScheduleId = null;
  let editingCategoryId = null;
  let editingLawId = null;
  let editingFactorId = null;

  function updateTabCounts(db) {
    document.getElementById("tab-count-courses").textContent = String(db.courses.length);
    document.getElementById("tab-count-schedules").textContent = String(db.schedules.length);
    document.getElementById("tab-count-categories").textContent = String(db.categories.length);
    document.getElementById("tab-count-laws").textContent = String((db.safetyLaws || []).length);
    document.getElementById("tab-count-factors").textContent = String((db.complianceFactors || []).length);
    document.getElementById("tab-count-registrations").textContent = String(db.registrations.length);
    document.getElementById("tab-count-members").textContent = String((db.members || []).length);
  }

  function renderCoursesTab(db) {
    const q = adminCourseFilter.trim().toLowerCase();
    const list = db.courses.filter((c) => {
      if (!q) return true;
      return `${c.code} ${c.title} ${c.summary}`.toLowerCase().includes(q);
    });

    const rows = list
      .map((c) => {
        const cat = db.categories.find((ct) => ct.id === c.categoryId);
        return `
          <tr>
            <td><strong>${escapeHtml(c.code)}</strong></td>
            <td>
              <strong>${escapeHtml(c.title)}</strong><br>
              <small class="muted-sub">${escapeHtml(cat ? cat.name : "-")} • ${escapeHtml(c.duration)}</small>
            </td>
            <td>${formatMoney(c.pricePublic)} บ.</td>
            <td>${(c.formats || []).map((f) => `<span class="badge">${escapeHtml(f)}</span>`).join(" ")}</td>
            <td>
              ${c.active === false ? `<span class="badge badge-danger">ซ่อนอยู่</span>` : `<span class="badge badge-teal">แสดงผล</span>`}
              ${c.featured ? `<span class="badge badge-amber">แนะนำ</span>` : ""}
            </td>
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-course" data-id="${escapeHtml(c.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="toggle-course" data-id="${escapeHtml(c.id)}">${c.active === false ? "เปิด" : "ซ่อน"}</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-course" data-id="${escapeHtml(c.id)}">ลบ</button>
              </div>
            </td>
          </tr>`;
      })
      .join("");

    return `
      <div class="admin-toolbar">
        <div class="search-box search-box-compact">
          <input id="admin-course-search" type="search" value="${escapeHtml(adminCourseFilter)}" placeholder="ค้นหาหลักสูตรในระบบ...">
        </div>
        <button type="button" class="btn btn-accent btn-sm" data-admin-action="add-course">+ เพิ่มหลักสูตรใหม่</button>
      </div>
      <div class="table-card">
        <table class="admin-table">
          <thead>
            <tr>
              <th>รหัส</th>
              <th>ชื่อหลักสูตร</th>
              <th>ราคา Public</th>
              <th>รูปแบบ</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="6" class="table-empty-cell">ไม่พบหลักสูตร</td></tr>`}</tbody>
        </table>
      </div>
    `;
  }

  function renderSchedulesTab(db) {
    const editingSch = editingScheduleId ? db.schedules.find((s) => s.id === editingScheduleId) : null;
    const courseOptions = db.courses
      .map((c) => `<option value="${escapeHtml(c.id)}" ${editingSch && editingSch.courseId === c.id ? "selected" : ""}>${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`)
      .join("");

    const rows = db.schedules
      .slice()
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .map((sch) => {
        const course = db.courses.find((c) => c.id === sch.courseId);
        const st = getScheduleStatusMeta(sch);
        return `
          <tr>
            <td>
              <strong>${escapeHtml(formatThaiDateRange(sch.startDate, sch.endDate))}</strong><br>
              <small class="muted-sub">${escapeHtml(sch.timeRange)}</small>
            </td>
            <td>${escapeHtml(course ? course.title : sch.courseId)}</td>
            <td>${escapeHtml(sch.location)}<br><small class="muted-sub">${escapeHtml(sch.province)} • ${escapeHtml(sch.format)}</small></td>
            <td>${Number(sch.seatsLeft)} / ${Number(sch.capacity)}</td>
            <td><span class="${st.cls}">${st.label}</span></td>
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-schedule" data-id="${escapeHtml(sch.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-schedule" data-id="${escapeHtml(sch.id)}">ลบ</button>
              </div>
            </td>
          </tr>`;
      })
      .join("");

    return `
      <div class="admin-card">
        <h3>${editingSch ? "แก้ไขรอบอบรม" : "เพิ่มรอบอบรมใหม่"}</h3>
        <form id="admin-schedule-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(editingSch ? editingSch.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label for="sch-course">หลักสูตร <span class="req">*</span></label>
              <select id="sch-course" name="courseId" required>${courseOptions}</select>
            </div>
            <div class="form-group">
              <label for="sch-format">รูปแบบ</label>
              <select id="sch-format" name="format">
                <option value="Public" ${editingSch && editingSch.format === "Public" ? "selected" : ""}>Public</option>
                <option value="Online" ${editingSch && editingSch.format === "Online" ? "selected" : ""}>Online</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="sch-start">วันที่เริ่มอบรม <span class="req">*</span></label>
              <input id="sch-start" name="startDate" type="date" required value="${escapeHtml(editingSch ? editingSch.startDate : "")}">
            </div>
            <div class="form-group">
              <label for="sch-end">วันที่สิ้นสุด <span class="req">*</span></label>
              <input id="sch-end" name="endDate" type="date" required value="${escapeHtml(editingSch ? editingSch.endDate : "")}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="sch-time">เวลา</label>
              <input id="sch-time" name="timeRange" type="text" value="${escapeHtml(editingSch ? editingSch.timeRange : "09:00 - 16:00 น.")}">
            </div>
            <div class="form-group">
              <label for="sch-province">จังหวัด / ช่องทาง <span class="req">*</span></label>
              <input id="sch-province" name="province" type="text" required placeholder="เช่น ปทุมธานี, ชลบุรี, Online" value="${escapeHtml(editingSch ? editingSch.province : "ปทุมธานี")}">
            </div>
          </div>
          <div class="form-group">
            <label for="sch-location">สถานที่จัดอบรม <span class="req">*</span></label>
            <input id="sch-location" name="location" type="text" required value="${escapeHtml(editingSch ? editingSch.location : "ศูนย์ฝึกอบรม ทียู โดม พลาซ่า (ม.ธรรมศาสตร์ รังสิต)")}">
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="sch-capacity">จำนวนรับทั้งหมด</label>
              <input id="sch-capacity" name="capacity" type="number" min="1" value="${Number(editingSch ? editingSch.capacity : 30)}">
            </div>
            <div class="form-group">
              <label for="sch-left">ที่นั่งคงเหลือ</label>
              <input id="sch-left" name="seatsLeft" type="number" min="0" value="${Number(editingSch ? editingSch.seatsLeft : 30)}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="sch-status">สถานะรอบอบรม</label>
              <select id="sch-status" name="status">
                <option value="open" ${!editingSch || editingSch.status === "open" ? "selected" : ""}>เปิดรับสมัคร</option>
                <option value="almost_full" ${editingSch && editingSch.status === "almost_full" ? "selected" : ""}>ใกล้เต็ม</option>
                <option value="full" ${editingSch && editingSch.status === "full" ? "selected" : ""}>เต็มแล้ว</option>
                <option value="closed" ${editingSch && editingSch.status === "closed" ? "selected" : ""}>ปิดรับสมัคร</option>
              </select>
            </div>
            <div class="form-group form-group-end">
              <button type="submit" class="btn btn-accent btn-sm">${editingSch ? "บันทึกการแก้ไขรอบ" : "+ เพิ่มรอบอบรม"}</button>
              ${editingSch ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-schedule">ยกเลิก</button>` : ""}
            </div>
          </div>
        </form>
      </div>

      <div class="table-card">
        <table class="admin-table">
          <thead>
            <tr>
              <th>วันที่</th>
              <th>หลักสูตร</th>
              <th>สถานที่</th>
              <th>ที่นั่ง</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="6" class="table-empty-cell">ยังไม่มีรอบอบรม</td></tr>`}</tbody>
        </table>
      </div>
    `;
  }

  function renderCategoriesTab(db) {
    const editingCat = editingCategoryId ? db.categories.find((c) => c.id === editingCategoryId) : null;
    const rows = db.categories
      .slice()
      .sort((a, b) => (a.order || 99) - (b.order || 99))
      .map((cat) => {
        const count = db.courses.filter((c) => c.categoryId === cat.id).length;
        return `
          <tr>
            <td>${Number(cat.order || 0)}</td>
            <td><span class="cat-dot inline-cat-dot" style="background:${escapeHtml(cat.color || "#273142")}"></span><strong>${escapeHtml(cat.name)}</strong></td>
            <td>${escapeHtml(cat.description || "-")}</td>
            <td>${count} หลักสูตร</td>
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-category" data-id="${escapeHtml(cat.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-category" data-id="${escapeHtml(cat.id)}">ลบ</button>
              </div>
            </td>
          </tr>`;
      })
      .join("");

    return `
      <div class="admin-card">
        <h3>${editingCat ? "แก้ไขหมวดหมู่" : "เพิ่มหมวดหมู่ใหม่"}</h3>
        <form id="admin-category-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(editingCat ? editingCat.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label for="cat-name">ชื่อหมวดหมู่ <span class="req">*</span></label>
              <input id="cat-name" name="name" type="text" required value="${escapeHtml(editingCat ? editingCat.name : "")}" placeholder="เช่น งานนั่งร้านและความปลอดภัย">
            </div>
            <div class="form-group">
              <label for="cat-order">ลำดับการแสดงผล</label>
              <input id="cat-order" name="order" type="number" min="1" value="${Number(editingCat ? editingCat.order : db.categories.length + 1)}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="cat-desc">คำอธิบาย</label>
              <input id="cat-desc" name="description" type="text" value="${escapeHtml(editingCat ? editingCat.description : "")}">
            </div>
            <div class="form-group">
              <label for="cat-color">สีประจำหมวด</label>
              <input id="cat-color" name="color" type="color" class="color-picker-input" value="${escapeHtml(editingCat ? editingCat.color : "#273142")}">
            </div>
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-accent btn-sm">${editingCat ? "บันทึกหมวดหมู่" : "+ เพิ่มหมวดหมู่"}</button>
            ${editingCat ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-category">ยกเลิก</button>` : ""}
          </div>
        </form>
      </div>

      <div class="table-card">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ลำดับ</th>
              <th>ชื่อหมวดหมู่</th>
              <th>คำอธิบาย</th>
              <th>จำนวนหลักสูตร</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function renderRegistrationsTab(db) {
    const rows = db.registrations
      .map((reg) => {
        const statusOpts = Object.keys(REG_STATUS_LABELS)
          .map((key) => `<option value="${key}" ${reg.status === key ? "selected" : ""}>${REG_STATUS_LABELS[key]}</option>`)
          .join("");
        return `
          <tr>
            <td>
              <strong>${escapeHtml(reg.fullName)}</strong><br>
              <small class="muted-sub">${escapeHtml(reg.company || "-")}</small><br>
              <small>${escapeHtml(reg.phone)} ${reg.email ? "• " + escapeHtml(reg.email) : ""}</small>
            </td>
            <td>
              <span class="badge">${escapeHtml(reg.type)}</span> <strong>${Number(reg.seats)} ท่าน</strong><br>
              <span>${escapeHtml(reg.courseTitle)}</span><br>
              <small class="muted-sub">${escapeHtml(reg.scheduleLabel || "-")}</small>
            </td>
            <td>${escapeHtml(reg.notes || "-")}</td>
            <td>
              <select class="select-input" data-admin-action="reg-status" data-id="${escapeHtml(reg.id)}">
                ${statusOpts}
              </select>
            </td>
            <td>
              <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-reg" data-id="${escapeHtml(reg.id)}">ลบ</button>
            </td>
          </tr>`;
      })
      .join("");

    return `
      <div class="admin-toolbar">
        <strong>รายการลงทะเบียนและขอใบเสนอราคาทั้งหมด (${db.registrations.length} รายการ)</strong>
        <button type="button" class="btn btn-navy btn-sm" data-admin-action="export-reg-csv">ส่งออกเป็น CSV (Excel)</button>
      </div>
      <div class="table-card">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ผู้ติดต่อ / บริษัท</th>
              <th>หลักสูตร &amp; รอบอบรม</th>
              <th>หมายเหตุ</th>
              <th>สถานะติดตาม</th>
              <th>ลบ</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="5" class="table-empty-cell">ยังไม่มีรายการลงทะเบียน</td></tr>`}</tbody>
        </table>
      </div>
    `;
  }

  function renderSettingsTab(db) {
    const s = db.siteSettings;
    const statsInputs = (s.stats || [0, 1, 2, 3])
      .map(
        (st, idx) => `
        <div class="form-row">
          <div class="form-group">
            <label>สถิติ ${idx + 1} (หัวข้อ)</label>
            <input name="statLabel${idx}" type="text" value="${escapeHtml(st.label || "")}">
          </div>
          <div class="form-group">
            <label>สถิติ ${idx + 1} (ค่าแสดงผล)</label>
            <input name="statValue${idx}" type="text" value="${escapeHtml(st.value || "")}">
          </div>
        </div>`
      )
      .join("");

    return `
      <div class="admin-card">
        <h3>ข้อมูลหน้าเว็บ &amp; ช่องทางติดต่อ (อัปเดตสดทันที)</h3>
        <form id="admin-settings-form" class="form-stack">
          <div class="form-row">
            <div class="form-group">
              <label for="set-brand">ชื่อแบรนด์</label>
              <input id="set-brand" name="brandName" type="text" required value="${escapeHtml(s.brandName)}">
            </div>
            <div class="form-group">
              <label for="set-subtitle">คำอธิบายใต้โลโก้</label>
              <input id="set-subtitle" name="brandSubtitle" type="text" value="${escapeHtml(s.brandSubtitle)}">
            </div>
          </div>

          <div class="form-group">
            <label for="set-logo-url">ที่อยู่ไฟล์ / URL โลโก้บริษัท</label>
            <input id="set-logo-url" name="logoUrl" type="text" value="${escapeHtml(s.logoUrl || "assets/the-one-logo.jpg")}">
          </div>

          <div class="form-group">
            <label><input type="checkbox" name="announcementEnabled" ${s.announcementEnabled ? "checked" : ""}> แสดงแถบประกาศด้านบน</label>
            <input name="announcementText" type="text" value="${escapeHtml(s.announcementText)}">
          </div>

          <div class="form-group">
            <label for="set-eyebrow">ข้อความใบอนุญาต / Eyebrow</label>
            <input id="set-eyebrow" name="heroEyebrow" type="text" value="${escapeHtml(s.heroEyebrow)}">
          </div>

          <div class="form-group">
            <label for="set-hero-title">หัวข้อใหญ่หน้าแรก (Hero Title)</label>
            <input id="set-hero-title" name="heroTitle" type="text" required value="${escapeHtml(s.heroTitle)}">
          </div>

          <div class="form-group">
            <label for="set-hero-desc">คำอธิบายหน้าแรก</label>
            <textarea id="set-hero-desc" name="heroDescription" rows="2">${escapeHtml(s.heroDescription)}</textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="set-phone-pub">เบอร์โทร Public Training</label>
              <input id="set-phone-pub" name="primaryPhone" type="text" value="${escapeHtml(s.primaryPhone)}">
            </div>
            <div class="form-group">
              <label for="set-phone-inh">เบอร์โทร In-House Training</label>
              <input id="set-phone-inh" name="inhousePhone" type="text" value="${escapeHtml(s.inhousePhone)}">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="set-phone-irata">เบอร์โทร IRATA / ที่สูง</label>
              <input id="set-phone-irata" name="irataPhone" type="text" value="${escapeHtml(s.irataPhone)}">
            </div>
            <div class="form-group">
              <label for="set-email">อีเมลติดต่อ</label>
              <input id="set-email" name="email" type="email" value="${escapeHtml(s.email)}">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="set-line">LINE Official ID</label>
              <input id="set-line" name="lineId" type="text" value="${escapeHtml(s.lineId)}">
            </div>
            <div class="form-group">
              <label for="set-tax">ข้อความสิทธิลดหย่อนภาษี</label>
              <input id="set-tax" name="taxBenefitNote" type="text" value="${escapeHtml(s.taxBenefitNote)}">
            </div>
          </div>

          <div class="form-group">
            <label for="set-address">ที่อยู่ศูนย์ฝึกอบรม</label>
            <textarea id="set-address" name="address" rows="2">${escapeHtml(s.address)}</textarea>
          </div>

          ${statsInputs}

          <div>
            <button type="submit" class="btn btn-accent">บันทึกการตั้งค่าเว็บไซต์</button>
          </div>
        </form>
      </div>

      <div class="admin-card">
        <h3>เปลี่ยนรหัสผ่าน Admin</h3>
        <form id="admin-password-form" class="form-stack">
          <div class="form-row">
            <div class="form-group">
              <label for="pw-current">รหัสผ่านปัจจุบัน</label>
              <input id="pw-current" name="currentPassword" type="password" required>
            </div>
            <div class="form-group">
              <label for="pw-new">รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)</label>
              <input id="pw-new" name="newPassword" type="password" minlength="6" required>
            </div>
          </div>
          <div>
            <button type="submit" class="btn btn-navy btn-sm">อัปเดตรหัสผ่าน</button>
          </div>
        </form>
      </div>

      <div class="admin-card">
        <h3>เชื่อมต่อ Google Sheets เป็น Database (Google Apps Script Web App)</h3>
        <p class="admin-sync-note">
          โหมดปัจจุบัน: <strong>${escapeHtml(window.SafesiriStorage.mode === "gas" ? "Google Sheets API" : (window.SafesiriStorage.mode === "server" ? "Local Server (db.json)" : "Local Browser"))}</strong>
          • คู่มือติดตั้งดูได้ที่ไฟล์ <code>gas/README-GOOGLE-SHEETS.md</code> และสคริปต์ <code>gas/Code.gs</code>
        </p>
        <form id="admin-gas-form" class="form-stack">
          <div class="form-group">
            <label for="gas-url-input">Google Apps Script Web App URL (เว้นว่างเพื่อใช้ระบบในเครื่อง)</label>
            <input id="gas-url-input" name="gasUrl" type="url" value="${escapeHtml(window.SafesiriStorage.getGasUrl())}" placeholder="https://script.google.com/macros/s/.../exec">
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-navy btn-sm">บันทึกการเชื่อมต่อและโหลดข้อมูลใหม่</button>
            <button type="button" class="btn btn-accent btn-sm" data-admin-action="sync-to-gas">ซิงก์ข้อมูลทั้งหมดขึ้น Google Sheets</button>
          </div>
        </form>
      </div>

      <div class="admin-card">
        <h3>สำรองและกู้คืนข้อมูล (JSON Backup / Reset)</h3>
        <div class="inline-actions">
          <button type="button" class="btn btn-outline btn-sm" data-admin-action="export-json">ดาวน์โหลดไฟล์ Backup (.json)</button>
          <label class="btn btn-outline btn-sm">
            นำเข้าไฟล์ Backup (.json)
            <input id="import-json-input" type="file" accept="application/json" hidden>
          </label>
          <button type="button" class="btn btn-danger-outline btn-sm" data-admin-action="reset-default">รีเซ็ตเป็นข้อมูลเริ่มต้น</button>
        </div>
      </div>
    `;
  }

  function renderLawsTab(db) {
    const laws = db.safetyLaws || [];
    const editingLaw = editingLawId ? laws.find((l) => l.id === editingLawId) : null;
    const lawCats = ["บุคลากร จป./คปอ.", "งานอันตรายเฉพาะทาง", "เครื่องจักร/ไฟฟ้า/อัคคีภัย", "สภาพแวดล้อม/สารเคมี"];

    const courseCheckboxes = db.courses
      .map((c) => {
        const checked = editingLaw && (editingLaw.courseIds || []).includes(c.id);
        return `<label><input type="checkbox" name="lawCourseIds" value="${escapeHtml(c.id)}" ${checked ? "checked" : ""}> ${escapeHtml(c.code)} — ${escapeHtml(c.title)}</label>`;
      })
      .join("");

    const rows = laws
      .map(
        (l) => `
          <tr>
            <td><strong>${escapeHtml(l.code)}</strong><br><small class="muted-sub">${escapeHtml(l.category)}</small></td>
            <td><strong>${escapeHtml(l.title)}</strong><br><small class="muted-sub">${escapeHtml(l.summary)}</small></td>
            <td>${(l.actions || []).length} ข้อ / ตรวจ ${(l.inspections || []).length} รายการ</td>
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-law" data-id="${escapeHtml(l.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-law" data-id="${escapeHtml(l.id)}">ลบ</button>
              </div>
            </td>
          </tr>`
      )
      .join("");

    return `
      <div class="admin-card">
        <h3>${editingLaw ? "แก้ไขข้อมูลกฎหมายความปลอดภัย" : "เพิ่มกฎหมายความปลอดภัยใหม่"}</h3>
        <form id="admin-law-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(editingLaw ? editingLaw.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label for="law-code">รหัส/ชื่อย่อกฎหมาย <span class="req">*</span></label>
              <input id="law-code" name="code" type="text" required placeholder="เช่น ที่อับอากาศ 2562" value="${escapeHtml(editingLaw ? editingLaw.code : "")}">
            </div>
            <div class="form-group">
              <label for="law-cat">หมวดหมู่กฎหมาย <span class="req">*</span></label>
              <select id="law-cat" name="category" required>
                ${lawCats.map((c) => `<option value="${escapeHtml(c)}" ${editingLaw && editingLaw.category === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="law-title">ชื่อกฎหมายฉบับเต็ม <span class="req">*</span></label>
              <input id="law-title" name="title" type="text" required value="${escapeHtml(editingLaw ? editingLaw.title : "")}">
            </div>
            <div class="form-group">
              <label for="law-year">ปี พ.ศ.</label>
              <input id="law-year" name="yearBE" type="text" value="${escapeHtml(editingLaw ? editingLaw.yearBE : "2565")}">
            </div>
          </div>
          <div class="form-group">
            <label for="law-summary">สาระสำคัญ <span class="req">*</span></label>
            <textarea id="law-summary" name="summary" rows="2" required>${escapeHtml(editingLaw ? editingLaw.summary : "")}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="law-actions">สิ่งที่ต้องดำเนินการ (แยกบรรทัดละ 1 ข้อ)</label>
              <textarea id="law-actions" name="actions" rows="3">${escapeHtml(editingLaw ? (editingLaw.actions || []).join("\n") : "")}</textarea>
            </div>
            <div class="form-group">
              <label for="law-inspections">การตรวจสอบความปลอดภัย / ตรวจวัด (แยกบรรทัดละ 1 ข้อ)</label>
              <textarea id="law-inspections" name="inspections" rows="3">${escapeHtml(editingLaw ? (editingLaw.inspections || []).join("\n") : "")}</textarea>
            </div>
          </div>
          <div class="form-group">
            <label for="law-keywords">คำค้นหา (Keywords)</label>
            <input id="law-keywords" name="keywords" type="text" value="${escapeHtml(editingLaw ? (editingLaw.keywords || "") : "")}" placeholder="เช่น เครน ปจ.1 ปจ.2 Load Test">
          </div>
          <div class="form-group">
            <label>หลักสูตรอบรมที่เกี่ยวข้อง</label>
            <div class="checkbox-row checkbox-scroll-box">${courseCheckboxes}</div>
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-accent btn-sm">${editingLaw ? "บันทึกกฎหมาย" : "+ เพิ่มกฎหมาย"}</button>
            ${editingLaw ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-law">ยกเลิก</button>` : ""}
          </div>
        </form>
      </div>

      <div class="table-card">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ชื่อย่อ / หมวด</th>
              <th>ชื่อกฎหมาย &amp; สาระสำคัญ</th>
              <th>ข้อกำหนด</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="4" class="table-empty-cell">ยังไม่มีข้อมูลกฎหมาย</td></tr>`}</tbody>
        </table>
      </div>
    `;
  }

  function renderFactorsTab(db) {
    const factors = db.complianceFactors || [];
    const editingFactor = editingFactorId ? factors.find((f) => f.id === editingFactorId) : null;

    const lawCheckboxes = (db.safetyLaws || [])
      .map((l) => {
        const checked = editingFactor && (editingFactor.lawIds || []).includes(l.id);
        return `<label><input type="checkbox" name="facLawIds" value="${escapeHtml(l.id)}" ${checked ? "checked" : ""}> ${escapeHtml(l.code)}</label>`;
      })
      .join("");

    const courseCheckboxes = db.courses
      .map((c) => {
        const checked = editingFactor && (editingFactor.courseIds || []).includes(c.id);
        return `<label><input type="checkbox" name="facCourseIds" value="${escapeHtml(c.id)}" ${checked ? "checked" : ""}> ${escapeHtml(c.code)} — ${escapeHtml(c.title)}</label>`;
      })
      .join("");

    const rows = factors
      .map(
        (f) => `
          <tr>
            <td><strong>${escapeHtml(f.label)}</strong><br><small class="muted-sub">${escapeHtml(f.description || "")}</small></td>
            <td>${(f.lawIds || []).length} กฎหมาย / ${(f.courseIds || []).length} หลักสูตร</td>
            <td>${(f.inspections || []).length} รายการตรวจ</td>
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-factor" data-id="${escapeHtml(f.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-factor" data-id="${escapeHtml(f.id)}">ลบ</button>
              </div>
            </td>
          </tr>`
      )
      .join("");

    return `
      <div class="admin-card">
        <h3>${editingFactor ? "แก้ไขตัวเลือกในแบบประเมินโรงงาน" : "เพิ่มตัวเลือกหน้างาน/เครื่องจักรในแบบประเมินโรงงาน"}</h3>
        <form id="admin-factor-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(editingFactor ? editingFactor.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label for="fac-label">ชื่อหัวข้อหน้างาน / เครื่องจักร <span class="req">*</span></label>
              <input id="fac-label" name="label" type="text" required placeholder="เช่น มีการใช้รถโฟล์คลิฟท์ในคลังสินค้า" value="${escapeHtml(editingFactor ? editingFactor.label : "")}">
            </div>
            <div class="form-group">
              <label for="fac-desc">คำอธิบายเพิ่มเติม</label>
              <input id="fac-desc" name="description" type="text" value="${escapeHtml(editingFactor ? (editingFactor.description || "") : "")}">
            </div>
          </div>
          <div class="form-group">
            <label><input type="checkbox" name="defaultChecked" ${editingFactor && editingFactor.defaultChecked ? "checked" : ""}> ติ๊กเลือกไว้เป็นค่าเริ่มต้น</label>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="fac-actions">สิ่งที่โรงงานต้องทำ (แยกบรรทัดละ 1 ข้อ)</label>
              <textarea id="fac-actions" name="actions" rows="3">${escapeHtml(editingFactor ? (editingFactor.actions || []).join("\n") : "")}</textarea>
            </div>
            <div class="form-group">
              <label for="fac-inspections">การตรวจสอบความปลอดภัยที่ต้องทำ (แยกบรรทัดละ 1 ข้อ)</label>
              <textarea id="fac-inspections" name="inspections" rows="3">${escapeHtml(editingFactor ? (editingFactor.inspections || []).join("\n") : "")}</textarea>
            </div>
          </div>
          <div class="form-group">
            <label>เข้าข่ายกฎหมายใดบ้าง</label>
            <div class="checkbox-row">${lawCheckboxes}</div>
          </div>
          <div class="form-group">
            <label>หลักสูตรที่แนะนำให้เข้าอบรม</label>
            <div class="checkbox-row checkbox-scroll-box">${courseCheckboxes}</div>
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-accent btn-sm">${editingFactor ? "บันทึกตัวเลือก" : "+ เพิ่มตัวเลือกแบบประเมิน"}</button>
            ${editingFactor ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-factor">ยกเลิก</button>` : ""}
          </div>
        </form>
      </div>

      <div class="table-card">
        <table class="admin-table">
          <thead>
            <tr>
              <th>หัวข้อในแบบประเมิน</th>
              <th>ความเชื่อมโยง</th>
              <th>รายการตรวจสอบ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function renderMembersTab(db) {
    const members = db.members || [];
    const assessments = db.assessments || [];

    const memberRows = members
      .map(
        (m) => `
          <tr>
            <td><strong>${escapeHtml(m.fullName)}</strong><br><small class="muted-sub">${escapeHtml(m.company || "-")}</small></td>
            <td>${escapeHtml(m.email)}</td>
            <td>${escapeHtml(m.phone)}</td>
            <td>${escapeHtml(String(m.createdAt || "").slice(0, 10))}</td>
          </tr>`
      )
      .join("");

    const assessmentRows = assessments
      .map(
        (a) => `
          <tr>
            <td><strong>${escapeHtml(a.company || "-")}</strong><br><small class="muted-sub">${escapeHtml(a.fullName)} (${escapeHtml(a.phone || "-")})</small></td>
            <td>บัญชี ${escapeHtml(a.businessType)} • ${Number(a.headcount)} คน</td>
            <td>${escapeHtml(a.lawsSummary || "-")}</td>
            <td>${escapeHtml(a.coursesSummary || "-")}</td>
            <td>${escapeHtml(String(a.createdAt || "").slice(0, 10))}</td>
          </tr>`
      )
      .join("");

    return `
      <div class="admin-card">
        <h3>รายชื่อสมาชิกที่ลงทะเบียน (${members.length} ราย)</h3>
        <div class="table-card">
          <table class="admin-table">
            <thead>
              <tr>
                <th>ชื่อผู้ติดต่อ / บริษัท</th>
                <th>อีเมล</th>
                <th>เบอร์โทร</th>
                <th>วันที่สมัคร</th>
              </tr>
            </thead>
            <tbody>${memberRows || `<tr><td colspan="4" class="table-empty-cell">ยังไม่มีสมาชิกสมัครเข้ามา</td></tr>`}</tbody>
          </table>
        </div>
      </div>

      <div class="admin-card">
        <h3>ประวัติการทำแบบทดสอบประเมินโรงงานของลูกค้า (${assessments.length} รายการ)</h3>
        <div class="table-card">
          <table class="admin-table">
            <thead>
              <tr>
                <th>บริษัท / ผู้ติดต่อ</th>
                <th>ขนาดกิจการ</th>
                <th>กฎหมายที่เข้าข่าย</th>
                <th>หลักสูตรที่แนะนำ</th>
                <th>วันที่ประเมิน</th>
              </tr>
            </thead>
            <tbody>${assessmentRows || `<tr><td colspan="5" class="table-empty-cell">ยังไม่มีประวัติการประเมิน</td></tr>`}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAdminConsole(db) {
    updateTabCounts(db);
    document.querySelectorAll(".admin-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.adminTab === activeTab);
    });

    const body = document.getElementById("admin-console-body");
    if (activeTab === "courses") body.innerHTML = renderCoursesTab(db);
    else if (activeTab === "schedules") body.innerHTML = renderSchedulesTab(db);
    else if (activeTab === "categories") body.innerHTML = renderCategoriesTab(db);
    else if (activeTab === "laws") body.innerHTML = renderLawsTab(db);
    else if (activeTab === "factors") body.innerHTML = renderFactorsTab(db);
    else if (activeTab === "registrations") body.innerHTML = renderRegistrationsTab(db);
    else if (activeTab === "members") body.innerHTML = renderMembersTab(db);
    else body.innerHTML = renderSettingsTab(db);
  }

  function openCourseEditor(db, courseId) {
    const course = courseId ? db.courses.find((c) => c.id === courseId) : null;
    document.getElementById("course-editor-title").textContent = course ? `แก้ไขหลักสูตร: ${course.code}` : "เพิ่มหลักสูตรใหม่";
    document.getElementById("edit-course-id").value = course ? course.id : "";
    document.getElementById("edit-course-code").value = course ? course.code : `SS-${String(db.courses.length + 1).padStart(3, "0")}`;

    const catSelect = document.getElementById("edit-course-category");
    catSelect.innerHTML = db.categories
      .slice()
      .sort((a, b) => (a.order || 99) - (b.order || 99))
      .map((c) => `<option value="${escapeHtml(c.id)}" ${course && course.categoryId === c.id ? "selected" : ""}>${escapeHtml(c.name)}</option>`)
      .join("");

    document.getElementById("edit-course-title").value = course ? course.title : "";
    document.getElementById("edit-course-duration").value = course ? course.duration : "1 วัน (6 ชั่วโมง)";
    document.getElementById("edit-course-price").value = course ? Number(course.pricePublic) : 1800;
    document.getElementById("edit-course-inhouse-note").value = course ? (course.priceInhouseNote || "") : "เริ่มต้น 15,000 บาท / รุ่น";
    document.getElementById("edit-course-summary").value = course ? (course.summary || "") : "";
    document.getElementById("edit-course-legal").value = course ? (course.legalRef || "") : "";
    document.getElementById("edit-course-audience").value = course ? (course.targetAudience || "") : "";
    document.getElementById("edit-course-syllabus").value = course ? (course.syllabus || []).join("\n") : "";
    document.getElementById("edit-course-deliverables").value = course ? (course.deliverables || []).join("\n") : "";
    document.getElementById("edit-course-image-url").value = course ? (course.imageUrl || "") : "";
    document.getElementById("edit-course-image-file").value = "";
    document.getElementById("edit-course-active").checked = course ? course.active !== false : true;
    document.getElementById("edit-course-featured").checked = course ? Boolean(course.featured) : false;

    const formats = course ? (course.formats || []) : ["Public", "In-House"];
    document.querySelectorAll('input[name="edit-format"]').forEach((cb) => {
      cb.checked = formats.includes(cb.value);
    });

    document.getElementById("course-editor-dialog").showModal();
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function initAdminHandlers(getState, commitDb) {
    const consoleDialog = document.getElementById("admin-console-dialog");
    const editorDialog = document.getElementById("course-editor-dialog");
    const body = document.getElementById("admin-console-body");

    document.querySelectorAll(".admin-tab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        activeTab = tabBtn.dataset.adminTab;
        renderAdminConsole(getState().db);
      });
    });

    document.getElementById("edit-course-image-file").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 900 * 1024) {
        showToast("รูปภาพมีขนาดใหญ่กว่า 900KB อาจทำให้การบันทึกช้า", "error");
      }
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById("edit-course-image-url").value = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("course-editor-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const { db } = getState();
      const existingId = document.getElementById("edit-course-id").value;
      const formats = Array.from(document.querySelectorAll('input[name="edit-format"]:checked')).map((el) => el.value);

      const courseData = {
        id: existingId || window.SafesiriStorage.generateId("crs"),
        code: document.getElementById("edit-course-code").value.trim(),
        categoryId: document.getElementById("edit-course-category").value,
        title: document.getElementById("edit-course-title").value.trim(),
        duration: document.getElementById("edit-course-duration").value.trim(),
        pricePublic: Number(document.getElementById("edit-course-price").value || 0),
        priceInhouseNote: document.getElementById("edit-course-inhouse-note").value.trim(),
        formats: formats.length ? formats : ["Public"],
        active: document.getElementById("edit-course-active").checked,
        featured: document.getElementById("edit-course-featured").checked,
        summary: document.getElementById("edit-course-summary").value.trim(),
        legalRef: document.getElementById("edit-course-legal").value.trim(),
        targetAudience: document.getElementById("edit-course-audience").value.trim(),
        syllabus: document.getElementById("edit-course-syllabus").value.split("\n").map((s) => s.trim()).filter(Boolean),
        deliverables: document.getElementById("edit-course-deliverables").value.split("\n").map((s) => s.trim()).filter(Boolean),
        imageUrl: document.getElementById("edit-course-image-url").value.trim()
      };

      const nextDb = JSON.parse(JSON.stringify(db));
      const idx = nextDb.courses.findIndex((c) => c.id === courseData.id);
      if (idx >= 0) nextDb.courses[idx] = courseData;
      else nextDb.courses.unshift(courseData);

      try {
        await commitDb(nextDb);
        editorDialog.close();
        if (consoleDialog.open) renderAdminConsole(getState().db);
        showToast(existingId ? "อัปเดตหลักสูตรเรียบร้อยแล้ว" : "เพิ่มหลักสูตรใหม่เรียบร้อยแล้ว");
      } catch (err) {
        showToast(`บันทึกข้อมูลหลักสูตรไม่สำเร็จ: ${err.message}`, "error");
      }
    });

    body.addEventListener("input", (e) => {
      if (e.target.id === "admin-course-search") {
        adminCourseFilter = e.target.value;
        const caret = e.target.selectionStart;
        renderAdminConsole(getState().db);
        const reInput = document.getElementById("admin-course-search");
        if (reInput) {
          reInput.focus();
          reInput.setSelectionRange(caret, caret);
        }
      }
    });

    body.addEventListener("change", async (e) => {
      const action = e.target.dataset.adminAction;
      if (action === "reg-status") {
        const id = e.target.dataset.id;
        const nextDb = JSON.parse(JSON.stringify(getState().db));
        const reg = nextDb.registrations.find((r) => r.id === id);
        if (reg) {
          reg.status = e.target.value;
          try {
            await commitDb(nextDb);
            showToast("อัปเดตสถานะผู้สมัครแล้ว");
          } catch (err) {
            showToast(`อัปเดตสถานะไม่สำเร็จ: ${err.message}`, "error");
          }
        }
      }
      if (e.target.id === "import-json-input") {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          if (!parsed.courses || !parsed.categories) throw new Error("โครงสร้างไฟล์ไม่ถูกต้อง");
          await commitDb(parsed);
          renderAdminConsole(getState().db);
          showToast("นำเข้าข้อมูลจากไฟล์ JSON สำเร็จ");
        } catch (err) {
          showToast(`นำเข้าไฟล์ไม่สำเร็จ: ${err.message}`, "error");
        }
      }
    });

    body.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-admin-action]");
      if (!btn) return;
      const action = btn.dataset.adminAction;
      const id = btn.dataset.id;
      const { db } = getState();

      try {
        if (action === "add-course") {
          openCourseEditor(db, null);
        } else if (action === "edit-course") {
          openCourseEditor(db, id);
        } else if (action === "toggle-course") {
          const nextDb = JSON.parse(JSON.stringify(db));
          const course = nextDb.courses.find((c) => c.id === id);
          if (course) {
            course.active = course.active === false;
            await commitDb(nextDb);
            renderAdminConsole(getState().db);
            showToast(course.active ? "เปิดแสดงหลักสูตรแล้ว" : "ซ่อนหลักสูตรจากหน้าเว็บแล้ว");
          }
        } else if (action === "delete-course") {
          if (!window.confirm("ต้องการลบหลักสูตรนี้ใช่หรือไม่?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.courses = nextDb.courses.filter((c) => c.id !== id);
          nextDb.schedules = nextDb.schedules.filter((s) => s.courseId !== id);
          await commitDb(nextDb);
          renderAdminConsole(getState().db);
          showToast("ลบหลักสูตรเรียบร้อยแล้ว");
        } else if (action === "edit-schedule") {
          editingScheduleId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-schedule") {
          editingScheduleId = null;
          renderAdminConsole(db);
        } else if (action === "delete-schedule") {
          if (!window.confirm("ต้องการลบรอบอบรมนี้ใช่หรือไม่?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.schedules = nextDb.schedules.filter((s) => s.id !== id);
          await commitDb(nextDb);
          if (editingScheduleId === id) editingScheduleId = null;
          renderAdminConsole(getState().db);
          showToast("ลบรอบอบรมแล้ว");
        } else if (action === "edit-category") {
          editingCategoryId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-category") {
          editingCategoryId = null;
          renderAdminConsole(db);
        } else if (action === "delete-category") {
          if (db.courses.some((c) => c.categoryId === id)) {
            showToast("ไม่สามารถลบหมวดหมู่ที่มีหลักสูตรอยู่ได้ กรุณาย้ายหลักสูตรก่อน", "error");
            return;
          }
          if (!window.confirm("ต้องการลบหมวดหมู่นี้ใช่หรือไม่?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.categories = nextDb.categories.filter((c) => c.id !== id);
          await commitDb(nextDb);
          if (editingCategoryId === id) editingCategoryId = null;
          renderAdminConsole(getState().db);
          showToast("ลบหมวดหมู่เรียบร้อยแล้ว");
        } else if (action === "edit-law") {
          editingLawId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-law") {
          editingLawId = null;
          renderAdminConsole(db);
        } else if (action === "delete-law") {
          if (!window.confirm("ต้องการลบข้อมูลกฎหมายนี้ใช่หรือไม่?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.safetyLaws = (nextDb.safetyLaws || []).filter((l) => l.id !== id);
          await commitDb(nextDb);
          if (editingLawId === id) editingLawId = null;
          renderAdminConsole(getState().db);
          showToast("ลบข้อมูลกฎหมายแล้ว");
        } else if (action === "edit-factor") {
          editingFactorId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-factor") {
          editingFactorId = null;
          renderAdminConsole(db);
        } else if (action === "delete-factor") {
          if (!window.confirm("ต้องการลบตัวเลือกประเมินโรงงานนี้ใช่หรือไม่?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.complianceFactors = (nextDb.complianceFactors || []).filter((f) => f.id !== id);
          await commitDb(nextDb);
          if (editingFactorId === id) editingFactorId = null;
          renderAdminConsole(getState().db);
          showToast("ลบตัวเลือกแบบประเมินแล้ว");
        } else if (action === "delete-reg") {
          if (!window.confirm("ลบรายการลงทะเบียนนี้?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.registrations = nextDb.registrations.filter((r) => r.id !== id);
          await commitDb(nextDb);
          renderAdminConsole(getState().db);
          showToast("ลบรายการลงทะเบียนแล้ว");
        } else if (action === "export-reg-csv") {
          const header = ["ID", "วันที่ส่ง", "รูปแบบ", "หลักสูตร", "รอบอบรม", "จำนวนท่าน", "ชื่อผู้ติดต่อ", "บริษัท", "เบอร์โทร", "อีเมล", "หมายเหตุ", "สถานะ"];
          const csvCell = (val) => `"${String(val == null ? "" : val).replace(/"/g, '""')}"`;
          const lines = [header.map(csvCell).join(",")];
          db.registrations.forEach((r) => {
            lines.push([
              r.id, r.createdAt, r.type, r.courseTitle, r.scheduleLabel,
              r.seats, r.fullName, r.company, r.phone, r.email, r.notes,
              REG_STATUS_LABELS[r.status] || r.status
            ].map(csvCell).join(","));
          });
          downloadFile("safesiri-registrations.csv", "\uFEFF" + lines.join("\n"), "text/csv;charset=utf-8");
        } else if (action === "sync-to-gas") {
          if (!window.SafesiriStorage.getGasUrl()) {
            showToast("กรุณากรอกและบันทึก Google Apps Script Web App URL ก่อน", "error");
            return;
          }
          await window.SafesiriStorage.syncToGas(db);
          showToast("ซิงก์ข้อมูลทั้งหมดขึ้น Google Sheets เรียบร้อยแล้ว");
        } else if (action === "export-json") {
          downloadFile("safesiri-backup.json", JSON.stringify(db, null, 2), "application/json;charset=utf-8");
        } else if (action === "reset-default") {
          if (!window.confirm("รีเซ็ตข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้น?")) return;
          const resetDb = await window.SafesiriStorage.resetToDefault();
          await commitDb(resetDb, true);
          renderAdminConsole(getState().db);
          showToast("รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้นแล้ว");
        }
      } catch (err) {
        showToast(`ดำเนินการไม่สำเร็จ: ${err.message}`, "error");
      }
    });

    body.addEventListener("submit", async (e) => {
      e.preventDefault();
      const { db } = getState();

      try {
        if (e.target.id === "admin-schedule-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const startDate = String(fd.get("startDate") || "");
          const endDate = String(fd.get("endDate") || "");
          if (startDate && endDate && endDate < startDate) {
            showToast("วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มอบรม", "error");
            return;
          }
          const item = {
            id: existingId || window.SafesiriStorage.generateId("sch"),
            courseId: String(fd.get("courseId")),
            format: String(fd.get("format") || "Public"),
            startDate,
            endDate,
            timeRange: String(fd.get("timeRange") || "09:00 - 16:00 น.").trim(),
            province: String(fd.get("province") || "").trim(),
            location: String(fd.get("location") || "").trim(),
            capacity: Number(fd.get("capacity") || 30),
            seatsLeft: Number(fd.get("seatsLeft") || 0),
            status: String(fd.get("status") || "open")
          };
          const nextDb = JSON.parse(JSON.stringify(db));
          const idx = nextDb.schedules.findIndex((s) => s.id === item.id);
          if (idx >= 0) nextDb.schedules[idx] = item;
          else nextDb.schedules.push(item);
          await commitDb(nextDb);
          editingScheduleId = null;
          renderAdminConsole(getState().db);
          showToast("บันทึกตารางอบรมเรียบร้อยแล้ว");
        } else if (e.target.id === "admin-category-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const name = String(fd.get("name") || "").trim();
          const item = {
            id: existingId || window.SafesiriStorage.generateId("cat"),
            name,
            slug: name.toLowerCase().replace(/\s+/g, "-"),
            order: Number(fd.get("order") || 99),
            description: String(fd.get("description") || "").trim(),
            color: String(fd.get("color") || "#273142")
          };
          const nextDb = JSON.parse(JSON.stringify(db));
          const idx = nextDb.categories.findIndex((c) => c.id === item.id);
          if (idx >= 0) nextDb.categories[idx] = item;
          else nextDb.categories.push(item);
          await commitDb(nextDb);
          editingCategoryId = null;
          renderAdminConsole(getState().db);
          showToast("บันทึกหมวดหมู่เรียบร้อยแล้ว");
        } else if (e.target.id === "admin-settings-form") {
          const fd = new FormData(e.target);
          const nextDb = JSON.parse(JSON.stringify(db));
          const s = nextDb.siteSettings;
          s.brandName = String(fd.get("brandName") || "").trim();
          s.brandSubtitle = String(fd.get("brandSubtitle") || "").trim();
          s.logoUrl = String(fd.get("logoUrl") || "assets/the-one-logo.jpg").trim();
          s.announcementEnabled = fd.get("announcementEnabled") === "on";
          s.announcementText = String(fd.get("announcementText") || "").trim();
          s.heroEyebrow = String(fd.get("heroEyebrow") || "").trim();
          s.heroTitle = String(fd.get("heroTitle") || "").trim();
          s.heroDescription = String(fd.get("heroDescription") || "").trim();
          s.primaryPhone = String(fd.get("primaryPhone") || "").trim();
          s.inhousePhone = String(fd.get("inhousePhone") || "").trim();
          s.irataPhone = String(fd.get("irataPhone") || "").trim();
          s.email = String(fd.get("email") || "").trim();
          s.lineId = String(fd.get("lineId") || "").trim();
          s.taxBenefitNote = String(fd.get("taxBenefitNote") || "").trim();
          s.address = String(fd.get("address") || "").trim();
          s.stats = [0, 1, 2, 3].map((idx) => ({
            label: String(fd.get(`statLabel${idx}`) || "").trim(),
            value: String(fd.get(`statValue${idx}`) || "").trim()
          }));
          await commitDb(nextDb);
          renderAdminConsole(getState().db);
          showToast("อัปเดตข้อมูลหน้าเว็บไซต์เรียบร้อยแล้ว");
        } else if (e.target.id === "admin-password-form") {
          const fd = new FormData(e.target);
          const currentPw = String(fd.get("currentPassword") || "");
          const newPw = String(fd.get("newPassword") || "");
          const updatedDb = await window.SafesiriStorage.changeAdminPassword(db, currentPw, newPw);
          await commitDb(updatedDb, true);
          e.target.reset();
          showToast("เปลี่ยนรหัสผ่าน Admin เรียบร้อยแล้ว");
        } else if (e.target.id === "admin-law-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const courseIds = Array.from(e.target.querySelectorAll('input[name="lawCourseIds"]:checked')).map((el) => el.value);
          const item = {
            id: existingId || window.SafesiriStorage.generateId("law"),
            code: String(fd.get("code") || "").trim(),
            category: String(fd.get("category") || "งานอันตรายเฉพาะทาง"),
            title: String(fd.get("title") || "").trim(),
            yearBE: String(fd.get("yearBE") || "").trim(),
            summary: String(fd.get("summary") || "").trim(),
            actions: String(fd.get("actions") || "").split("\n").map((s) => s.trim()).filter(Boolean),
            inspections: String(fd.get("inspections") || "").split("\n").map((s) => s.trim()).filter(Boolean),
            keywords: String(fd.get("keywords") || "").trim(),
            courseIds
          };
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.safetyLaws = nextDb.safetyLaws || [];
          const idx = nextDb.safetyLaws.findIndex((l) => l.id === item.id);
          if (idx >= 0) nextDb.safetyLaws[idx] = item;
          else nextDb.safetyLaws.unshift(item);
          await commitDb(nextDb);
          editingLawId = null;
          renderAdminConsole(getState().db);
          showToast("บันทึกข้อมูลกฎหมายเรียบร้อยแล้ว");
        } else if (e.target.id === "admin-factor-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const lawIds = Array.from(e.target.querySelectorAll('input[name="facLawIds"]:checked')).map((el) => el.value);
          const courseIds = Array.from(e.target.querySelectorAll('input[name="facCourseIds"]:checked')).map((el) => el.value);
          const item = {
            id: existingId || window.SafesiriStorage.generateId("fac"),
            label: String(fd.get("label") || "").trim(),
            description: String(fd.get("description") || "").trim(),
            defaultChecked: fd.get("defaultChecked") === "on",
            actions: String(fd.get("actions") || "").split("\n").map((s) => s.trim()).filter(Boolean),
            inspections: String(fd.get("inspections") || "").split("\n").map((s) => s.trim()).filter(Boolean),
            lawIds,
            courseIds
          };
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.complianceFactors = nextDb.complianceFactors || [];
          const idx = nextDb.complianceFactors.findIndex((f) => f.id === item.id);
          if (idx >= 0) nextDb.complianceFactors[idx] = item;
          else nextDb.complianceFactors.push(item);
          await commitDb(nextDb);
          editingFactorId = null;
          renderAdminConsole(getState().db);
          showToast("บันทึกเกณฑ์ประเมินโรงงานเรียบร้อยแล้ว");
        } else if (e.target.id === "admin-gas-form") {
          const fd = new FormData(e.target);
          const url = String(fd.get("gasUrl") || "").trim();
          window.SafesiriStorage.setGasUrl(url);
          const reloaded = await window.SafesiriStorage.load();
          await commitDb(reloaded, true);
          renderAdminConsole(getState().db);
          if (url && window.SafesiriStorage.mode !== "gas") {
            showToast("ไม่สามารถเชื่อมต่อ Google Sheets URL ที่ระบุได้ (ระบบกลับไปใช้โหมดเดิม)", "error");
          } else {
            showToast(url ? "บันทึก GAS URL และเชื่อมต่อ Google Sheets แล้ว" : "สลับกลับไปใช้ฐานข้อมูลในเครื่องแล้ว");
          }
        }
      } catch (err) {
        showToast(err.message || "บันทึกข้อมูลไม่สำเร็จ", "error");
      }
    });
  }

  window.SafesiriAdmin = {
    openConsole(db) {
      renderAdminConsole(db);
      document.getElementById("admin-console-dialog").showModal();
    },
    openCourseEditor,
    initAdminHandlers
  };
})();
