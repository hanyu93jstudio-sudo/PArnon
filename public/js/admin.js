(function () {
  const {
    escapeHtml,
    formatMoney,
    formatThaiDate,
    formatThaiDateRange,
    getScheduleStatusMeta,
    getRosterExpiryMeta,
    ATTENDANCE_LABELS,
    openDialog,
    closeDialog,
    showToast
  } = window.TheOneSafetyUI;

  const REG_STATUS_LABELS = {
    pending: "รอดำเนินการ",
    contacted: "ติดต่อแล้ว",
    confirmed: "ยืนยันที่นั่ง",
    cancelled: "ยกเลิก"
  };

  let activeTab = "courses";
  let adminCourseFilter = "";
  let rosterSearchFilter = "";
  let rosterExpiryFilter = "ALL";
  let rosterPrefill = null;
  let editingGalleryId = null;
  let editingScheduleId = null;
  let editingCategoryId = null;
  let editingLawId = null;
  let editingInstructorId = null;
  let editingFactorId = null;
  let editingRosterId = null;
  let editingRegId = null;
  let editingMemberId = null;
  let editingAssessmentId = null;
  let editingProjectId = null;
  let editingClientId = null;
  let editingTestimonialId = null;

  const CONTACT_STATUS_LABELS = {
    new: "ข้อความใหม่",
    contacted: "ติดต่อกลับแล้ว",
    closed: "ปิดงานแล้ว"
  };

  // TODO (Next Task — Method 1): In GAS mode, compressGalleryImageFile squeezes photos down to <=45KB Base64
  // (falling back to 480px @ q=0.45) for Google Sheets' 50k-char cell limit, causing blurry images.
  // Upgrade gallery, projects, clients, and testimonials file inputs to use resizeImageFile(file, 1440, 0.86)
  // + uploadCourseImage(...) to Google Drive (and bump Code.gs upload_image thumbnail to sz=w1600).
  function compressGalleryImageFile(file, isGasMode) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("ไม่สามารถอ่านไฟล์รูปภาพได้"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("ไฟล์รูปภาพไม่ถูกต้อง"));
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          const attempts = isGasMode
            ? [
                { maxW: 960, q: 0.78 },
                { maxW: 760, q: 0.68 },
                { maxW: 600, q: 0.56 },
                { maxW: 480, q: 0.45 }
              ]
            : [{ maxW: 1440, q: 0.85 }];

          let resultUrl = "";
          for (let i = 0; i < attempts.length; i += 1) {
            const { maxW, q } = attempts[i];
            const scale = img.width > maxW ? maxW / img.width : 1;
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            canvas.width = w;
            canvas.height = h;
            ctx.clearRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            resultUrl = canvas.toDataURL("image/jpeg", q);
            if (!isGasMode || resultUrl.length <= 45000) break;
          }
          resolve(resultUrl);
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  function updateTabCounts(db) {
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    set("tab-count-courses", db.courses.length);
    set("tab-count-gallery", (db.trainingGallery || []).length);
    set("tab-count-schedules", db.schedules.length);
    set("tab-count-categories", db.categories.length);
    set("tab-count-laws", (db.safetyLaws || []).length);
    set("tab-count-projects", (db.projects || []).length + (db.clients || []).length + (db.testimonials || []).length);
    set("tab-count-contacts", (db.contactMessages || []).length);
    set("tab-count-instructors", (db.instructors || []).length);
    set("tab-count-factors", (db.complianceFactors || []).length);
    set("tab-count-registrations", db.registrations.length);
    set("tab-count-roster", (db.roster || []).length);
    set("tab-count-members", (db.members || []).length);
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
        const fallbackImg = (c.categoryId === "cat-height" || /สูง|irata|โรย|scaffold|นั่งร้าน|height/i.test(`${c.code} ${c.title}`))
          ? "assets/training-height.jpg"
          : ((c.categoryId === "cat-confined" || c.categoryId === "cat-electrical" || /ไฟ|เพลิง|ดับเพลิง|เครน|forklift|โฟล์คลิฟ|อับอากาศ|boiler|หม้อน้ำ/i.test(`${c.code} ${c.title}`))
            ? "assets/training-fire.jpg"
            : "assets/training-classroom.jpg");
        const hasCustomImg = Boolean(c.imageUrl && String(c.imageUrl).trim());
        const thumbSrc = hasCustomImg ? c.imageUrl : fallbackImg;
        const thumb = `<img src="${escapeHtml(thumbSrc)}" alt="" class="admin-course-thumb" referrerpolicy="no-referrer">`;
        const imgTag = hasCustomImg
          ? `<span class="badge badge-teal">รูปอัปโหลดเอง</span>`
          : `<span class="badge">ภาพมาตรฐาน</span>`;
        return `
          <tr>
            <td><strong>${escapeHtml(c.code)}</strong></td>
            <td>
              <div style="display:flex;align-items:center;gap:0.65rem">
                ${thumb}
                <div>
                  <strong>${escapeHtml(c.title)}</strong><br>
                  <small class="muted-sub">${escapeHtml(cat ? cat.name : "-")} • ${escapeHtml(c.duration)} • ${imgTag}</small>
                </div>
              </div>
            </td>
            <td>${formatMoney(c.pricePublic)} บ.</td>
            <td>${(c.formats || []).map((f) => `<span class="badge">${escapeHtml(f)}</span>`).join(" ")}</td>
            <td>
              ${c.active === false ? `<span class="badge badge-danger">ซ่อนอยู่</span>` : `<span class="badge badge-teal">แสดงผล</span>`}
              ${c.featured ? `<span class="badge badge-amber">แนะนำ</span>` : ""}
            </td>
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-course" data-id="${escapeHtml(c.id)}">🖼 เพิ่ม/แก้รูป &amp; ข้อมูล</button>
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

  function renderGalleryTab(db) {
    const slides = (db.trainingGallery || [])
      .slice()
      .sort((a, b) => Number(a.order || 999) - Number(b.order || 999));
    const editingItem = editingGalleryId ? slides.find((g) => g.id === editingGalleryId) : null;
    const previewUrl = editingItem ? editingItem.imageUrl : "";

    const courseOptions =
      `<option value="">-- ไม่ระบุหลักสูตร --</option>` +
      db.courses
        .map((c) => `<option value="${escapeHtml(c.id)}" ${editingItem && editingItem.courseId === c.id ? "selected" : ""}>${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`)
        .join("");

    const rows = slides
      .map((item, idx) => {
        const linkedCourse = item.courseId ? db.courses.find((c) => c.id === item.courseId) : null;
        return `
          <tr>
            <td>
              <img class="admin-gallery-thumb" src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title || "")}" referrerpolicy="no-referrer">
            </td>
            <td>
              <strong>#${Number(item.order || idx + 1)}</strong>
              <div class="inline-actions-compact" style="margin-top:0.25rem;">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="move-gallery-up" data-id="${escapeHtml(item.id)}" ${idx === 0 ? "disabled" : ""} aria-label="เลื่อนขึ้น">↑</button>
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="move-gallery-down" data-id="${escapeHtml(item.id)}" ${idx === slides.length - 1 ? "disabled" : ""} aria-label="เลื่อนลง">↓</button>
              </div>
            </td>
            <td>
              <strong>${escapeHtml(item.title)}</strong><br>
              <small class="muted-sub">${escapeHtml(item.caption || "-")}</small>
              ${linkedCourse ? `<br><span class="badge badge-subtle">${escapeHtml(linkedCourse.code)}</span>` : ""}
            </td>
            <td>
              <span>${escapeHtml(item.dateLabel || "-")}</span><br>
              <small class="muted-sub">${escapeHtml(item.location || "-")}</small>
            </td>
            <td>
              ${item.active === false ? `<span class="badge badge-danger">ซ่อนอยู่</span>` : `<span class="badge badge-teal">แสดงผล</span>`}
            </td>
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-gallery" data-id="${escapeHtml(item.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="toggle-gallery" data-id="${escapeHtml(item.id)}">${item.active === false ? "เปิด" : "ซ่อน"}</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-gallery" data-id="${escapeHtml(item.id)}">ลบ</button>
              </div>
            </td>
          </tr>`;
      })
      .join("");

    return `
      <div class="admin-card">
        <h3>${editingItem ? "แก้ไขภาพสไลด์การอบรม" : "เพิ่มภาพสไลด์การอบรมที่ผ่านมา"}</h3>
        <form id="admin-gallery-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(editingItem ? editingItem.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label for="gal-title">หัวข้อภาพ / ชื่อกิจกรรมการอบรม <span class="req">*</span></label>
              <input id="gal-title" name="title" type="text" required placeholder="เช่น อบรมการทำงานบนที่สูง และกู้ภัยภาคปฏิบัติ" value="${escapeHtml(editingItem ? editingItem.title : "")}">
            </div>
            <div class="form-group">
              <label for="gal-course">เชื่อมโยงหลักสูตร (ถ้ามี)</label>
              <select id="gal-course" name="courseId">${courseOptions}</select>
            </div>
          </div>

          <div class="form-group">
            <label for="gal-caption">คำบรรยายใต้ภาพ / รายละเอียดรุ่นอบรม</label>
            <textarea id="gal-caption" name="caption" rows="2" placeholder="เช่น ฝึกปฏิบัติการใช้อุปกรณ์กันตก Full Body Harness ณ บริษัท ตัวอย่าง จำกัด">${escapeHtml(editingItem ? (editingItem.caption || "") : "")}</textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="gal-date">ช่วงเวลา / เดือน-ปี ที่อบรม</label>
              <input id="gal-date" name="dateLabel" type="text" placeholder="เช่น ธ.ค. 2569" value="${escapeHtml(editingItem ? (editingItem.dateLabel || "") : "")}">
            </div>
            <div class="form-group">
              <label for="gal-location">สถานที่ / จังหวัด</label>
              <input id="gal-location" name="location" type="text" placeholder="เช่น จ.ชลบุรี / ศูนย์รังสิต" value="${escapeHtml(editingItem ? (editingItem.location || "") : "")}">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="gal-image-url">ลิงก์รูปภาพ (URL, path หรืออัปโหลด) <span class="req">*</span></label>
              <input id="gal-image-url" name="imageUrl" type="text" required placeholder="https://... หรือ assets/..." value="${escapeHtml(previewUrl)}">
            </div>
            <div class="form-group">
              <label for="admin-gallery-file">อัปโหลดรูปจากเครื่อง (ย่อขนาดอัตโนมัติ)</label>
              <input id="admin-gallery-file" type="file" accept="image/*">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>ตัวอย่างภาพที่จะแสดงในสไลด์</label>
              <div id="admin-gallery-preview-wrap" class="admin-gallery-preview-wrap">
                ${previewUrl ? `<img src="${escapeHtml(previewUrl)}" alt="ตัวอย่างภาพ">` : `<span>ยังไม่ได้เลือกรูปภาพ</span>`}
              </div>
            </div>
            <div class="form-group">
              <label for="gal-order">ลำดับการแสดงผล</label>
              <input id="gal-order" name="order" type="number" min="1" value="${Number(editingItem ? editingItem.order : slides.length + 1)}">
              <div style="margin-top:0.75rem;">
                <label><input type="checkbox" name="active" ${!editingItem || editingItem.active !== false ? "checked" : ""}> เปิดแสดงในสไลด์หน้าเว็บ</label>
              </div>
            </div>
          </div>

          <div class="inline-actions">
            <button type="submit" id="admin-gallery-submit-btn" class="btn btn-accent btn-sm">${editingItem ? "บันทึกการแก้ไขภาพ" : "+ เพิ่มภาพสไลด์"}</button>
            ${editingItem ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-gallery">ยกเลิก</button>` : ""}
          </div>
        </form>
      </div>

      <div class="admin-toolbar">
        <strong>รายการภาพสไลด์การอบรมทั้งหมด (${slides.length} ภาพ)</strong>
        <label class="btn btn-navy btn-sm">
          + อัปโหลดหลายภาพพร้อมกัน
          <input id="admin-gallery-multi-file" type="file" accept="image/*" multiple hidden>
        </label>
      </div>

      <div class="table-card">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ภาพตัวอย่าง</th>
              <th>ลำดับ</th>
              <th>หัวข้อและคำบรรยาย</th>
              <th>วันที่ / สถานที่</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="6" class="table-empty-cell">ยังไม่มีภาพสไลด์การอบรม</td></tr>`}</tbody>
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
    const editingReg = editingRegId ? db.registrations.find((r) => r.id === editingRegId) : null;
    const courseOptions = db.courses
      .map((c) => `<option value="${escapeHtml(c.id)}" ${editingReg && editingReg.courseId === c.id ? "selected" : ""}>${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`)
      .join("");
    const scheduleOptions = [
      `<option value="">-- ไม่ระบุรอบ / กำหนดเอง --</option>`,
      ...db.schedules
        .slice()
        .sort((a, b) => a.startDate.localeCompare(b.startDate))
        .map((sch) => {
          const c = db.courses.find((crs) => crs.id === sch.courseId);
          const label = `${c ? c.code + " • " : ""}${formatThaiDateRange(sch.startDate, sch.endDate)} (${sch.province})`;
          return `<option value="${escapeHtml(sch.id)}" ${editingReg && editingReg.scheduleId === sch.id ? "selected" : ""}>${escapeHtml(label)}</option>`;
        })
    ].join("");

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
              <span class="badge">${escapeHtml(reg.type)}</span> <strong>${Number(reg.seats)} ท่าน</strong>
              ${reg.bookingRef ? `<br><small style="color:var(--color-accent);font-weight:600">${escapeHtml(reg.bookingRef)}</small>` : ""}<br>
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
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-reg" data-id="${escapeHtml(reg.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="reg-to-roster" data-id="${escapeHtml(reg.id)}">+ Roster</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-reg" data-id="${escapeHtml(reg.id)}">ลบ</button>
              </div>
            </td>
          </tr>`;
      })
      .join("");

    return `
      <div class="admin-card">
        <h3>${editingReg ? "แก้ไขข้อมูลผู้สมัคร / ขอใบเสนอราคา" : "เพิ่มรายการผู้สมัคร / ขอใบเสนอราคา (โดย Admin)"}</h3>
        <form id="admin-reg-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(editingReg ? editingReg.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label for="adm-reg-type">รูปแบบ <span class="req">*</span></label>
              <select id="adm-reg-type" name="type">
                <option value="Public" ${!editingReg || editingReg.type === "Public" ? "selected" : ""}>Public</option>
                <option value="In-House" ${editingReg && editingReg.type === "In-House" ? "selected" : ""}>In-House</option>
                <option value="Online" ${editingReg && editingReg.type === "Online" ? "selected" : ""}>Online</option>
              </select>
            </div>
            <div class="form-group">
              <label for="adm-reg-seats">จำนวนท่าน <span class="req">*</span></label>
              <input id="adm-reg-seats" name="seats" type="number" min="1" max="500" required value="${Number(editingReg ? editingReg.seats : 1)}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="adm-reg-course">หลักสูตร <span class="req">*</span></label>
              <select id="adm-reg-course" name="courseId" required>${courseOptions}</select>
            </div>
            <div class="form-group">
              <label for="adm-reg-schedule">รอบอบรม</label>
              <select id="adm-reg-schedule" name="scheduleId">${scheduleOptions}</select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="adm-reg-fullname">ชื่อ-นามสกุล ผู้ติดต่อ <span class="req">*</span></label>
              <input id="adm-reg-fullname" name="fullName" type="text" required value="${escapeHtml(editingReg ? editingReg.fullName : "")}" placeholder="เช่น คุณสมชาย ใจดี">
            </div>
            <div class="form-group">
              <label for="adm-reg-company">บริษัท / หน่วยงาน</label>
              <input id="adm-reg-company" name="company" type="text" value="${escapeHtml(editingReg ? (editingReg.company || "") : "")}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="adm-reg-phone">เบอร์โทรศัพท์ <span class="req">*</span></label>
              <input id="adm-reg-phone" name="phone" type="tel" required value="${escapeHtml(editingReg ? (editingReg.phone || "") : "")}" placeholder="08X-XXX-XXXX">
            </div>
            <div class="form-group">
              <label for="adm-reg-email">อีเมล</label>
              <input id="adm-reg-email" name="email" type="email" value="${escapeHtml(editingReg ? (editingReg.email || "") : "")}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="adm-reg-status">สถานะติดตาม</label>
              <select id="adm-reg-status" name="status">
                ${Object.keys(REG_STATUS_LABELS).map((k) => `<option value="${k}" ${(editingReg ? editingReg.status : "pending") === k ? "selected" : ""}>${REG_STATUS_LABELS[k]}</option>`).join("")}
              </select>
            </div>
            <div class="form-group">
              <label for="adm-reg-notes">หมายเหตุ</label>
              <input id="adm-reg-notes" name="notes" type="text" value="${escapeHtml(editingReg ? (editingReg.notes || "") : "")}" placeholder="หมายเหตุเพิ่มเติม...">
            </div>
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-accent btn-sm">${editingReg ? "บันทึกการแก้ไขรายการ" : "+ เพิ่มรายการลงทะเบียน"}</button>
            ${editingReg ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-reg">ยกเลิก</button>` : ""}
          </div>
        </form>
      </div>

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
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="5" class="table-empty-cell">ยังไม่มีรายการลงทะเบียน</td></tr>`}</tbody>
        </table>
      </div>
    `;
  }

  const MENU_VISIBILITY_ITEMS = [
    { key: "announcement", label: "แถบประกาศด่วนด้านบน (ปิดไว้เป็นค่าเริ่มต้น)", desc: "แถบข้อความประกาศสีทองด้านล่างเมนูหลัก" },
    { key: "gallery", label: "ภาพการอบรม (สไลด์โชว์บนหน้าแรก)", desc: "เมนูด้านบน และกรอบสไลด์ภาพกิจกรรมการอบรมที่ผ่านมาในส่วนบนของหน้าแรก" },
    { key: "coursePopup", label: "Pop-up แนะนำคอร์สเมื่อเข้าเว็บ (ปิดไว้เป็นค่าเริ่มต้น)", desc: "เลือกเปิดได้เมื่อต้องการโปรโมตหลักสูตรแบบ Pop-up ทันทีที่เข้าหน้าเว็บ" },
    { key: "galleryPopup", label: "ป๊อปอัปภาพกิจกรรมอัตโนมัติเมื่อเข้าเว็บ", desc: "ปิดไว้เป็นค่าเริ่มต้น (ใช้ Pop-up เลือกคอร์สเรียนแทน)" },
    { key: "courses", label: "หลักสูตรอบรม", desc: "เมนูด้านบน ช่องค้นหา Hero และแค็ตตาล็อกหลักสูตร" },
    { key: "schedule", label: "ตารางอบรมประจำเดือน", desc: "เมนูด้านบน ลิงก์ดูทั้งหมด และตารางรอบอบรม" },
    { key: "assessment", label: "ประเมินกฎหมายโรงงาน", desc: "เมนูด้านบน ปุ่มใน Hero และแบบทดสอบประเมินโรงงาน" },
    { key: "laws", label: "ค้นหากฎหมาย", desc: "เมนูด้านบน ลิงก์ใน Hero และคลังสืบค้นกฎหมาย" },
    { key: "instructors", label: "ประวัติผู้สอน", desc: "เมนูด้านบน และการ์ดแนะนำทีมวิทยากรผู้เชี่ยวชาญ" },
    { key: "about", label: "เกี่ยวกับเรา & มาตรฐานศูนย์ฝึก", desc: "เมนูด้านบน และหน้าข้อมูลเกี่ยวกับบริษัท/ISO 9001:2015" },
    { key: "services", label: "บริการองค์กร (Corporate Services)", desc: "เมนูด้านบน และหน้าบริการฝึกอบรมสำหรับองค์กร" },
    { key: "projects", label: "ผลงานและลูกค้า", desc: "เมนูด้านบน และหน้าผลงานฝึกอบรม/ลูกค้า/คำนิยม" },
    { key: "inhouse", label: "บริการ In-House & ลดหย่อนภาษี", desc: "แบนเนอร์แนะนำการจัดอบรมภายในองค์กร" },
    { key: "contact", label: "ติดต่อเรา (Footer)", desc: "เมนูด้านบน และข้อมูลที่อยู่/เบอร์โทรด้านล่าง" },
    { key: "headerRegister", label: "ปุ่ม \"สมัครอบรม / ขอใบเสนอราคา\"", desc: "ปุ่ม CTA บนแถบเมนูนำทางหลัก" },
    { key: "memberAuth", label: "ระบบสมาชิก (สมัคร/เข้าสู่ระบบ)", desc: "ปุ่มสมัครสมาชิกและเข้าสู่ระบบบนแถบบนสุด" },
    { key: "heroLicenses", label: "กรอบใบอนุญาตบน Hero", desc: "ป้ายเลขที่ใบอนุญาตสีเงินเมทัลลิคในส่วนบนหน้าแรก" },
    { key: "floatingFacebook", label: "ปุ่มโลโก้ Facebook มุมขวาล่าง", desc: "ปุ่มโลโก้ลอยมุมขวาล่างสำหรับแนบลิงก์เพจ Facebook" }
  ];

  function renderProjectsAdminTab(db) {
    const projects = (db.projects || []).slice().sort((a, b) => Number(a.order || 999) - Number(b.order || 999));
    const clients = (db.clients || []).slice().sort((a, b) => Number(a.order || 999) - Number(b.order || 999));
    const testimonials = (db.testimonials || []).slice().sort((a, b) => Number(a.order || 999) - Number(b.order || 999));

    const edPrj = editingProjectId ? projects.find((p) => p.id === editingProjectId) : null;
    const edCli = editingClientId ? clients.find((c) => c.id === editingClientId) : null;
    const edTes = editingTestimonialId ? testimonials.find((t) => t.id === editingTestimonialId) : null;

    const projectRows = projects
      .map((p) => `
        <tr>
          <td><img src="${escapeHtml(p.imageUrl || "assets/training-classroom.jpg")}" alt="" class="admin-course-thumb" referrerpolicy="no-referrer"></td>
          <td><strong>${escapeHtml(p.title)}</strong><br><small class="muted-sub">${escapeHtml(p.category || "-")} • ${escapeHtml(p.location || "-")} (${escapeHtml(p.dateLabel || "-")})</small></td>
          <td>${p.active === false ? `<span class="badge badge-danger">ซ่อน</span>` : `<span class="badge badge-teal">แสดง</span>`}</td>
          <td>
            <div class="admin-actions-cell">
              <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-project" data-id="${escapeHtml(p.id)}">แก้ไข</button>
              <button type="button" class="btn btn-sm btn-outline" data-admin-action="toggle-project" data-id="${escapeHtml(p.id)}">${p.active === false ? "เปิด" : "ซ่อน"}</button>
              <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-project" data-id="${escapeHtml(p.id)}">ลบ</button>
            </div>
          </td>
        </tr>`)
      .join("");

    const clientRows = clients
      .map((c) => `
        <tr>
          <td>${c.logoUrl ? `<img src="${escapeHtml(c.logoUrl)}" alt="" class="admin-course-thumb" referrerpolicy="no-referrer">` : `<span class="badge">กลุ่มอุตสาหกรรม</span>`}</td>
          <td><strong>${escapeHtml(c.name)}</strong><br><small class="muted-sub">${escapeHtml(c.sector || "-")}</small></td>
          <td>${c.active === false ? `<span class="badge badge-danger">ซ่อน</span>` : `<span class="badge badge-teal">แสดง</span>`}</td>
          <td>
            <div class="admin-actions-cell">
              <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-client" data-id="${escapeHtml(c.id)}">แก้ไข</button>
              <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-client" data-id="${escapeHtml(c.id)}">ลบ</button>
            </div>
          </td>
        </tr>`)
      .join("");

    const testimonialRows = testimonials
      .map((tItem) => `
        <tr>
          <td><img src="${escapeHtml(tItem.imageUrl || "assets/training-classroom.jpg")}" alt="" class="admin-course-thumb" referrerpolicy="no-referrer"></td>
          <td><strong>${escapeHtml(tItem.authorRole)}</strong> (${escapeHtml(tItem.companyType || "-")})<br><small class="muted-sub">“${escapeHtml(tItem.quote)}” • ${Number(tItem.rating || 5)}★</small></td>
          <td>${tItem.active === false ? `<span class="badge badge-danger">ซ่อน</span>` : `<span class="badge badge-teal">แสดง</span>`}</td>
          <td>
            <div class="admin-actions-cell">
              <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-testimonial" data-id="${escapeHtml(tItem.id)}">แก้ไข</button>
              <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-testimonial" data-id="${escapeHtml(tItem.id)}">ลบ</button>
            </div>
          </td>
        </tr>`)
      .join("");

    return `
      <div class="admin-card">
        <h3>${edPrj ? "แก้ไขผลงานการฝึกอบรม" : "1. เพิ่มตัวอย่างผลงานการฝึกอบรม (Projects)"}</h3>
        <form id="admin-project-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(edPrj ? edPrj.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label>ชื่อผลงาน / โครงการอบรม <span class="req">*</span></label>
              <input name="title" type="text" required value="${escapeHtml(edPrj ? edPrj.title : "")}" placeholder="เช่น อบรม จป. หัวหน้างาน (In-House)">
            </div>
            <div class="form-group">
              <label>หมวดหมู่</label>
              <input name="category" type="text" value="${escapeHtml(edPrj ? (edPrj.category || "") : "")}" placeholder="เช่น จป. และ คปอ.">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>สถานที่ / จังหวัด</label>
              <input name="location" type="text" value="${escapeHtml(edPrj ? (edPrj.location || "") : "")}" placeholder="เช่น จ.ชลบุรี">
            </div>
            <div class="form-group">
              <label>ช่วงเวลา</label>
              <input name="dateLabel" type="text" value="${escapeHtml(edPrj ? (edPrj.dateLabel || "") : "")}" placeholder="เช่น ธ.ค. 2569">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>ลิงก์รูปภาพ (URL หรืออัปโหลด) <span class="req">*</span></label>
              <input id="prj-image-url" name="imageUrl" type="text" required value="${escapeHtml(edPrj ? edPrj.imageUrl : "assets/training-classroom.jpg")}">
            </div>
            <div class="form-group">
              <label>อัปโหลดรูปภาพ</label>
              <input id="prj-image-file" type="file" accept="image/*">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>ลำดับแสดงผล</label>
              <input name="order" type="number" min="1" value="${Number(edPrj ? edPrj.order : projects.length + 1)}">
            </div>
            <div class="form-group" style="align-self:end">
              <label><input type="checkbox" name="active" ${!edPrj || edPrj.active !== false ? "checked" : ""}> แสดงหน้าเว็บ</label>
            </div>
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-accent btn-sm">${edPrj ? "บันทึกผลงาน" : "+ เพิ่มผลงานใหม่"}</button>
            ${edPrj ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-project">ยกเลิก</button>` : ""}
          </div>
        </form>
        <div class="table-card" style="margin-top:0.85rem">
          <table class="admin-table">
            <thead><tr><th>ภาพ</th><th>รายละเอียด</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
            <tbody>${projectRows || `<tr><td colspan="4" class="table-empty-cell">ยังไม่มีข้อมูลผลงาน</td></tr>`}</tbody>
          </table>
        </div>
      </div>

      <div class="admin-card">
        <h3>${edCli ? "แก้ไขข้อมูลองค์กรลูกค้า" : "2. จัดการองค์กร / กลุ่มอุตสาหกรรมลูกค้าที่ไว้วางใจ"}</h3>
        <form id="admin-client-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(edCli ? edCli.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label>ชื่อองค์กร / กลุ่มอุตสาหกรรม <span class="req">*</span></label>
              <input name="name" type="text" required value="${escapeHtml(edCli ? edCli.name : "")}" placeholder="เช่น บริษัท ตัวอย่าง จำกัด">
            </div>
            <div class="form-group">
              <label>ประเภทอุตสาหกรรม</label>
              <input name="sector" type="text" value="${escapeHtml(edCli ? (edCli.sector || "") : "")}" placeholder="เช่น ปิโตรเคมี / ยานยนต์">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>URL โลโก้ลูกค้า (เว้นว่างเพื่อแสดงเป็นป้ายชื่อกลุ่ม)</label>
              <input id="cli-logo-url" name="logoUrl" type="text" value="${escapeHtml(edCli ? (edCli.logoUrl || "") : "")}" placeholder="https://... หรือ assets/...">
            </div>
            <div class="form-group">
              <label>อัปโหลดไฟล์โลโก้</label>
              <input id="cli-logo-file" type="file" accept="image/*">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>ลำดับแสดงผล</label>
              <input name="order" type="number" min="1" value="${Number(edCli ? edCli.order : clients.length + 1)}">
            </div>
            <div class="form-group" style="align-self:end">
              <label><input type="checkbox" name="active" ${!edCli || edCli.active !== false ? "checked" : ""}> แสดงหน้าเว็บ</label>
            </div>
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-accent btn-sm">${edCli ? "บันทึกข้อมูลลูกค้า" : "+ เพิ่มลูกค้าใหม่"}</button>
            ${edCli ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-client">ยกเลิก</button>` : ""}
          </div>
        </form>
        <div class="table-card" style="margin-top:0.85rem">
          <table class="admin-table">
            <thead><tr><th>โลโก้</th><th>ชื่อองค์กร</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
            <tbody>${clientRows || `<tr><td colspan="4" class="table-empty-cell">ยังไม่มีข้อมูลลูกค้า</td></tr>`}</tbody>
          </table>
        </div>
      </div>

      <div class="admin-card">
        <h3>${edTes ? "แก้ไขเสียงจากลูกค้า" : "3. จัดการเสียงจากลูกค้า (Testimonials)"}</h3>
        <form id="admin-testimonial-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(edTes ? edTes.id : "")}">
          <div class="form-group">
            <label>ข้อความรีวิวจากลูกค้า <span class="req">*</span></label>
            <textarea name="quote" rows="2" required placeholder="ความประทับใจหลังการอบรม...">${escapeHtml(edTes ? edTes.quote : "")}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>ตำแหน่งผู้ให้สัมภาษณ์ <span class="req">*</span></label>
              <input name="authorRole" type="text" required value="${escapeHtml(edTes ? edTes.authorRole : "")}" placeholder="เช่น ผู้จัดการฝ่ายความปลอดภัย">
            </div>
            <div class="form-group">
              <label>ประเภทบริษัท / องค์กร</label>
              <input name="companyType" type="text" value="${escapeHtml(edTes ? (edTes.companyType || "") : "")}" placeholder="เช่น โรงงานอุตสาหกรรมยานยนต์">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>รูปภาพประกอบ (URL หรืออัปโหลด)</label>
              <input id="tes-image-url" name="imageUrl" type="text" value="${escapeHtml(edTes ? (edTes.imageUrl || "assets/training-classroom.jpg") : "assets/training-classroom.jpg")}">
            </div>
            <div class="form-group">
              <label>อัปโหลดรูปภาพ</label>
              <input id="tes-image-file" type="file" accept="image/*">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>คะแนน (1–5 ดาว)</label>
              <input name="rating" type="number" min="1" max="5" value="${Number(edTes ? (edTes.rating || 5) : 5)}">
            </div>
            <div class="form-group">
              <label>ลำดับแสดงผล</label>
              <input name="order" type="number" min="1" value="${Number(edTes ? edTes.order : testimonials.length + 1)}">
            </div>
          </div>
          <div class="form-group">
            <label><input type="checkbox" name="active" ${!edTes || edTes.active !== false ? "checked" : ""}> แสดงหน้าเว็บ</label>
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-accent btn-sm">${edTes ? "บันทึกรีวิว" : "+ เพิ่มรีวิวลูกค้า"}</button>
            ${edTes ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-testimonial">ยกเลิก</button>` : ""}
          </div>
        </form>
        <div class="table-card" style="margin-top:0.85rem">
          <table class="admin-table">
            <thead><tr><th>ภาพ</th><th>คำนิยม &amp; ผู้รีวิว</th><th>สถานะ</th><th>จัดการ</th></tr></thead>
            <tbody>${testimonialRows || `<tr><td colspan="4" class="table-empty-cell">ยังไม่มีเสียงจากลูกค้า</td></tr>`}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderContactsAdminTab(db) {
    const msgs = db.contactMessages || [];
    const rows = msgs
      .map((m) => {
        const opts = Object.keys(CONTACT_STATUS_LABELS)
          .map((k) => `<option value="${k}" ${(m.status || "new") === k ? "selected" : ""}>${CONTACT_STATUS_LABELS[k]}</option>`)
          .join("");
        return `
          <tr>
            <td>
              <strong>${escapeHtml(m.fullName)}</strong><br>
              <small class="muted-sub">${escapeHtml(m.company || "-")} • ${escapeHtml(m.phone || "-")}</small>
              ${m.email ? `<br><small class="muted-sub">${escapeHtml(m.email)}</small>` : ""}
            </td>
            <td>
              <strong>${escapeHtml(m.courseTitle || "สอบถามข้อมูลทั่วไป")}</strong><br>
              <small class="muted-sub">${escapeHtml(m.message || "-")}</small>
            </td>
            <td>${escapeHtml(String(m.createdAt || "").slice(0, 10))}</td>
            <td>
              <select class="select-input" data-admin-action="contact-status" data-id="${escapeHtml(m.id)}">${opts}</select>
            </td>
            <td>
              <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-contact" data-id="${escapeHtml(m.id)}">ลบ</button>
            </td>
          </tr>`;
      })
      .join("");

    return `
      <div class="admin-toolbar">
        <strong>ข้อความติดต่อจากหน้า "ติดต่อเรา" (${msgs.length} รายการ)</strong>
        <button type="button" class="btn btn-navy btn-sm" data-admin-action="export-contacts-csv">ส่งออก CSV (Excel)</button>
      </div>
      <div class="table-card">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ผู้ติดต่อ / บริษัท</th>
              <th>หลักสูตร &amp; ข้อความ</th>
              <th>วันที่ส่ง</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="5" class="table-empty-cell">ยังไม่มีข้อความติดต่อเข้ามา</td></tr>`}</tbody>
        </table>
      </div>
    `;
  }

  const ICON_OPTION_CHOICES = [
    { value: "helmet", label: "หมวกนิรภัย (จป.)" },
    { value: "committee", label: "คณะกรรมการ / ทีม (คปอ.)" },
    { value: "iso", label: "ลูกโลกมาตรฐาน (ISO)" },
    { value: "chemical", label: "สารเคมีอันตราย" },
    { value: "fire", label: "อัคคีภัย / ดับเพลิง" },
    { value: "special", label: "เฟือง / เฉพาะทาง" },
    { value: "public", label: "กลุ่มผู้เรียน (Public)" },
    { value: "inhouse", label: "อาคาร / โรงงาน (In-House)" },
    { value: "online", label: "หน้าจอ (Online)" },
    { value: "clipboard", label: "เอกสาร / ที่ปรึกษา" },
    { value: "risk", label: "เตือนภัย / ประเมินความเสี่ยง" },
    { value: "book", label: "คู่มือ / หลักสูตร" },
    { value: "shield", label: "โล่รับรอง / มาตรฐาน" },
    { value: "growth", label: "กราฟเติบโต / พัฒนา" },
    { value: "pin", label: "หมุดสถานที่ / ทั่วประเทศ" },
    { value: "instructors", label: "วิทยากร / ผู้เชี่ยวชาญ" },
    { value: "gear", label: "ยืดหยุ่น / ปรับแต่งได้" }
  ];

  const BANNER_PAGE_META = [
    { key: "about", label: "หน้าเกี่ยวกับเรา (about.html)" },
    { key: "courses", label: "หน้าหลักสูตรอบรม (courses.html)" },
    { key: "schedule", label: "หน้าตารางอบรม (schedule.html)" },
    { key: "services", label: "หน้าบริการองค์กร (services.html)" },
    { key: "knowledge", label: "หน้าคลังความรู้ (knowledge.html)" },
    { key: "projects", label: "หน้าผลงานและลูกค้า (projects.html)" },
    { key: "contact", label: "หน้าติดต่อเรา (contact.html)" }
  ];

  function buildIconSelectHtml(fieldAttr, selectedVal) {
    const val = String(selectedVal || "shield");
    const opts = ICON_OPTION_CHOICES.map(
      (c) => `<option value="${escapeHtml(c.value)}" ${c.value === val ? "selected" : ""}>${escapeHtml(c.label)}</option>`
    ).join("");
    return `<select ${fieldAttr}>${opts}</select>`;
  }

  function buildExpertiseRowHtml(item) {
    const x = item || {};
    return `
      <div class="admin-license-row" data-expertise-row>
        <div class="form-group">
          <label>ไอคอน</label>
          ${buildIconSelectHtml('data-exp-field="icon"', x.icon || "helmet")}
        </div>
        <div class="form-group">
          <label>หัวข้อความเชี่ยวชาญ</label>
          <input type="text" data-exp-field="title" value="${escapeHtml(x.title || "")}" placeholder="เช่น การฝึกอบรม จป. ทุกระดับ">
        </div>
        <div class="form-group">
          <label>คำอธิบายย่อย</label>
          <input type="text" data-exp-field="subtitle" value="${escapeHtml(x.subtitle || "")}" placeholder="เช่น จป.หัวหน้างาน / จป.บริหาร">
        </div>
        <div class="admin-license-remove-cell">
          <button type="button" class="btn btn-sm btn-danger-outline" data-row-remove>ลบ</button>
        </div>
      </div>`;
  }

  function buildServiceFormatRowHtml(item) {
    const x = item || {};
    const targetChoices = [
      { value: "schedule", label: "ลิงก์ไปตารางอบรม (schedule.html)" },
      { value: "quote-inhouse", label: "เปิดฟอร์มขอใบเสนอราคา In-House" },
      { value: "courses-online", label: "ลิงก์ไปหลักสูตรออนไลน์" }
    ];
    const targetOpts = targetChoices.map(
      (t) => `<option value="${t.value}" ${(x.targetView || "schedule") === t.value ? "selected" : ""}>${t.label}</option>`
    ).join("");
    return `
      <div class="admin-sub-card" data-svcformat-row>
        <input type="hidden" data-sf-field="id" value="${escapeHtml(x.id || "")}">
        <div class="form-row">
          <div class="form-group">
            <label>ไอคอน</label>
            ${buildIconSelectHtml('data-sf-field="icon"', x.icon || "public")}
          </div>
          <div class="form-group">
            <label>ชื่อรูปแบบบริการ</label>
            <input type="text" data-sf-field="title" value="${escapeHtml(x.title || "")}" placeholder="เช่น Public Training">
          </div>
          <div class="form-group">
            <label>คำอธิบายย่อ</label>
            <input type="text" data-sf-field="subtitle" value="${escapeHtml(x.subtitle || "")}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>รูปภาพประกอบ (Path / URL)</label>
            <input type="text" data-sf-field="imageUrl" value="${escapeHtml(x.imageUrl || "assets/training-classroom.jpg")}">
          </div>
          <div class="form-group">
            <label>ข้อความปุ่ม</label>
            <input type="text" data-sf-field="ctaText" value="${escapeHtml(x.ctaText || "ดูรายละเอียด")}">
          </div>
          <div class="form-group">
            <label>การทำงานเมื่อกดปุ่ม</label>
            <select data-sf-field="targetView">${targetOpts}</select>
          </div>
        </div>
        <div class="form-group">
          <label>รายการจุดเด่น (แยกบรรทัดละ 1 ข้อ)</label>
          <textarea data-sf-field="bullets" rows="3">${escapeHtml((x.bullets || []).join("\n"))}</textarea>
        </div>
        <div style="text-align:right">
          <button type="button" class="btn btn-sm btn-danger-outline" data-row-remove>ลบรูปแบบบริการนี้</button>
        </div>
      </div>`;
  }

  function buildAddServiceRowHtml(item) {
    const x = item || {};
    return `
      <div class="admin-license-row admin-row-2col-rm" data-addsvc-row>
        <div class="form-group">
          <label>ไอคอน</label>
          ${buildIconSelectHtml('data-addsvc-field="icon"', x.icon || "clipboard")}
        </div>
        <div class="form-group" style="grid-column:span 2">
          <label>รายละเอียดบริการเพิ่มเติม</label>
          <input type="text" data-addsvc-field="text" value="${escapeHtml(x.text || "")}" placeholder="เช่น ที่ปรึกษาด้านระบบความปลอดภัย...">
        </div>
        <div class="admin-license-remove-cell">
          <button type="button" class="btn btn-sm btn-danger-outline" data-row-remove>ลบ</button>
        </div>
      </div>`;
  }

  function buildServiceAdvantageRowHtml(item) {
    const x = item || {};
    return `
      <div class="admin-license-row" data-adv-row>
        <div class="form-group">
          <label>ไอคอน</label>
          ${buildIconSelectHtml('data-adv-field="icon"', x.icon || "shield")}
        </div>
        <div class="form-group">
          <label>หัวข้อจุดเด่น</label>
          <input type="text" data-adv-field="title" value="${escapeHtml(x.title || "")}">
        </div>
        <div class="form-group">
          <label>คำอธิบาย</label>
          <input type="text" data-adv-field="subtitle" value="${escapeHtml(x.subtitle || "")}">
        </div>
        <div class="admin-license-remove-cell">
          <button type="button" class="btn btn-sm btn-danger-outline" data-row-remove>ลบ</button>
        </div>
      </div>`;
  }

  function buildServiceProcessRowHtml(item) {
    const x = item || {};
    return `
      <div class="admin-license-row" data-process-row>
        <div class="form-group">
          <label>ลำดับขั้น</label>
          <input type="text" data-proc-field="step" value="${escapeHtml(x.step || "")}" placeholder="1">
        </div>
        <div class="form-group">
          <label>ชื่อขั้นตอน</label>
          <input type="text" data-proc-field="title" value="${escapeHtml(x.title || "")}">
        </div>
        <div class="form-group">
          <label>คำอธิบายขั้นตอน</label>
          <input type="text" data-proc-field="subtitle" value="${escapeHtml(x.subtitle || "")}">
        </div>
        <div class="admin-license-remove-cell">
          <button type="button" class="btn btn-sm btn-danger-outline" data-row-remove>ลบ</button>
        </div>
      </div>`;
  }

  function buildProjectStatRowHtml(item) {
    const x = item || {};
    const statIcons = [
      { value: "courses", label: "หลักสูตร / กลุ่มผู้เรียน" },
      { value: "formats", label: "รูปแบบการอบรม" },
      { value: "iso", label: "มาตรฐาน ISO" },
      { value: "nationwide", label: "ทั่วประเทศ (หมุด)" }
    ];
    const opts = statIcons.map(
      (i) => `<option value="${i.value}" ${(x.icon || "courses") === i.value ? "selected" : ""}>${i.label}</option>`
    ).join("");
    return `
      <div class="admin-license-row" data-projstat-row>
        <div class="form-group">
          <label>ไอคอน</label>
          <select data-ps-field="icon">${opts}</select>
        </div>
        <div class="form-group">
          <label>ค่าตัวเลข / ข้อความเด่น</label>
          <input type="text" data-ps-field="value" value="${escapeHtml(x.value || "")}" placeholder="เช่น 16+ หลักสูตร">
        </div>
        <div class="form-group">
          <label>คำอธิบายใต้ตัวเลข</label>
          <input type="text" data-ps-field="label" value="${escapeHtml(x.label || "")}">
        </div>
        <div class="admin-license-remove-cell">
          <button type="button" class="btn btn-sm btn-danger-outline" data-row-remove>ลบ</button>
        </div>
      </div>`;
  }

  function renderSettingsTab(db) {
    const s = db.siteSettings || {};
    const vm = Object.assign({
      announcement: false,
      gallery: true,
      galleryPopup: false,
      coursePopup: false,
      about: true,
      courses: true,
      schedule: true,
      services: true,
      assessment: true,
      laws: true,
      instructors: true,
      projects: true,
      inhouse: true,
      contact: true,
      headerRegister: true,
      memberAuth: true,
      heroLicenses: true,
      floatingFacebook: true
    }, s.visibleMenus || {});

    const menuCardsHtml = MENU_VISIBILITY_ITEMS.map((item) => {
      const checked = vm[item.key] !== false;
      return `
        <label class="admin-menu-toggle-card ${checked ? "is-enabled" : "is-disabled"}">
          <input type="checkbox" name="menu_${escapeHtml(item.key)}" data-menu-toggle="${escapeHtml(item.key)}" ${checked ? "checked" : ""}>
          <div class="admin-menu-toggle-copy">
            <div class="admin-menu-toggle-head">
              <strong>${escapeHtml(item.label)}</strong>
              <span class="badge ${checked ? "badge-teal" : "badge-danger"}">${checked ? "แสดงหน้าเว็บ" : "ซ่อนอยู่"}</span>
            </div>
            <small class="muted-sub">${escapeHtml(item.desc)}</small>
          </div>
        </label>`;
    }).join("");

    const statsList = Array.isArray(s.stats) ? s.stats : [];
    const statsInputs = statsList
      .map(
        (st, idx) => `
        <div class="admin-license-row" data-stat-row>
          <div class="form-group">
            <label>สถิติ ${idx + 1} (หัวข้อ)</label>
            <input data-stat-field="label" type="text" value="${escapeHtml(st.label || "")}" placeholder="เช่น หลักสูตรมาตรฐาน">
          </div>
          <div class="form-group">
            <label>สถิติ ${idx + 1} (ค่าแสดงผล)</label>
            <input data-stat-field="value" type="text" value="${escapeHtml(st.value || "")}" placeholder="เช่น 30+ หลักสูตร">
          </div>
          <div class="admin-license-remove-cell">
            <button type="button" class="btn btn-sm btn-danger-outline" data-stat-remove>ลบ</button>
          </div>
        </div>`
      )
      .join("");

    const licensesList = Array.isArray(s.licenses) ? s.licenses : [];
    const licensesRowsHtml = licensesList
      .map(
        (lic, idx) => `
        <div class="admin-license-row" data-license-row>
          <input type="hidden" data-lic-field="id" value="${escapeHtml(lic.id || `lic-${idx + 1}`)}">
          <div class="form-group">
            <label>ชื่อใบอนุญาต / มาตรฐาน</label>
            <input type="text" data-lic-field="label" value="${escapeHtml(lic.label || "")}" placeholder="เช่น ใบอนุญาตศูนย์ฝึกอบรม จป.">
          </div>
          <div class="form-group">
            <label>เลขที่ใบอนุญาต <span class="req">*</span></label>
            <input type="text" data-lic-field="number" required value="${escapeHtml(lic.number || "")}" placeholder="เช่น จป. 13-66-043">
          </div>
          <div class="form-group">
            <label>หน่วยงานรับรอง / หมายเหตุ</label>
            <input type="text" data-lic-field="issuer" value="${escapeHtml(lic.issuer || "")}" placeholder="เช่น กรมสวัสดิการและคุ้มครองแรงงาน">
          </div>
          <div class="admin-license-remove-cell">
            <button type="button" class="btn btn-sm btn-danger-outline" data-license-remove>ลบ</button>
          </div>
        </div>`
      )
      .join("");

    const currentLogo = s.logoUrl || "assets/the-one-logo.jpg";

    return `
      <div class="admin-card">
        <h3>จัดการเลขที่ใบอนุญาตและการรับรอง (${licensesList.length} รายการ • เพิ่มได้ไม่จำกัด)</h3>
        <p class="admin-sync-note">แต่ละใบอนุญาตจะถูกแยกแสดงเป็นการ์ดขอบเงินเมทัลลิคบนหน้าแรก แถบบน และส่วนท้ายเว็บ</p>
        <form id="admin-licenses-form" class="form-stack">
          <div id="admin-licenses-list" class="admin-licenses-list">
            ${licensesRowsHtml}
          </div>
          <div class="inline-actions">
            <button type="button" id="admin-add-license-row-btn" class="btn btn-navy btn-sm">+ เพิ่มใบอนุญาตใหม่</button>
            <button type="submit" id="admin-licenses-submit-btn" class="btn btn-accent btn-sm">บันทึกเลขที่ใบอนุญาต</button>
          </div>
        </form>
      </div>

      <div class="admin-card">
        <h3>เลือกเมนูและส่วนที่ต้องการแสดงบนหน้าเว็บ (Admin Menu Control)</h3>
        <p class="admin-sync-note">ติ๊กเลือกเมนูและเซกชันที่ต้องการให้ผู้เยี่ยมชมเห็นบนหน้าเว็บไซต์ เมื่อกดบันทึกจะซ่อนหรือแสดงทันที</p>
        <form id="admin-menus-form" class="form-stack">
          <div class="admin-menu-visibility-grid">
            ${menuCardsHtml}
          </div>
          <div class="inline-actions">
            <button type="submit" id="admin-menus-submit-btn" class="btn btn-accent btn-sm">บันทึกการแสดงเมนู</button>
            <button type="button" id="admin-menus-show-all-btn" class="btn btn-outline btn-sm">เปิดแสดงทุกเมนู</button>
            <button type="button" id="admin-menus-hide-all-btn" class="btn btn-danger-outline btn-sm">ซ่อนทุกเมนู</button>
          </div>
        </form>
      </div>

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

          <div class="form-row">
            <div class="form-group">
              <label for="set-comp-th">ชื่อบริษัทเต็ม (ภาษาไทย)</label>
              <input id="set-comp-th" name="companyFullNameTh" type="text" value="${escapeHtml(s.companyFullNameTh || "บริษัท เดอะ วัน เซฟตี้ เทรนนิ่ง จำกัด")}">
            </div>
            <div class="form-group">
              <label for="set-comp-en">ชื่อบริษัทเต็ม (ภาษาอังกฤษ)</label>
              <input id="set-comp-en" name="companyFullNameEn" type="text" value="${escapeHtml(s.companyFullNameEn || "THE ONE SAFETY TRAINING CO., LTD.")}">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="set-slogan-th">สโลแกนหน้าแรก (ไทย)</label>
              <input id="set-slogan-th" name="heroSloganTh" type="text" value="${escapeHtml(s.heroSloganTh || "จากความรู้สู่แนวคิด จากแนวคิดสู่ความปลอดภัย")}">
            </div>
            <div class="form-group">
              <label for="set-slogan-en">สโลแกนหน้าแรก (อังกฤษ)</label>
              <input id="set-slogan-en" name="heroSloganEn" type="text" value="${escapeHtml(s.heroSloganEn || "From Knowledge to Mindset. From Mindset to Safety.")}">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="set-logo-url">ที่อยู่ไฟล์ / URL โลโก้บริษัท</label>
              <input id="set-logo-url" name="logoUrl" type="text" value="${escapeHtml(currentLogo)}">
            </div>
            <div class="form-group">
              <label for="set-logo-file">หรืออัปโหลดรูปโลโก้จากเครื่อง</label>
              <input id="set-logo-file" type="file" accept="image/*">
            </div>
          </div>
          <div class="image-preview-box image-preview-box--logo">
            <img id="set-logo-preview" src="${escapeHtml(currentLogo)}" alt="ตัวอย่างโลโก้" referrerpolicy="no-referrer">
            <div class="image-preview-actions">
              <span id="set-logo-status" class="muted-note">ตัวอย่างโลโก้ที่จะแสดงบนแถบเมนูและปุ่มมุมขวาล่าง</span>
              <button type="button" class="btn btn-outline btn-sm" data-admin-action="reset-logo">ใช้โลโก้เริ่มต้น</button>
            </div>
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
              <label for="set-line-url">ลิงก์เพิ่มเพื่อน LINE Official (URL)</label>
              <input id="set-line-url" name="lineUrl" type="url" value="${escapeHtml(s.lineUrl || "https://lin.ee/yveIJSZ")}" placeholder="https://lin.ee/...">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="set-line-qr">รูปภาพ LINE QR Code (Path / URL)</label>
              <input id="set-line-qr" name="lineQrUrl" type="text" value="${escapeHtml(s.lineQrUrl || "assets/line-qr.jpg")}" placeholder="assets/line-qr.jpg">
            </div>
            <div class="form-group">
              <label for="set-tax">ข้อความสิทธิลดหย่อนภาษี</label>
              <input id="set-tax" name="taxBenefitNote" type="text" value="${escapeHtml(s.taxBenefitNote)}">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="set-facebook-url">ลิงก์ Facebook Page (โลโก้มุมขวาล่าง &amp; Footer)</label>
              <input id="set-facebook-url" name="facebookUrl" type="text" value="${escapeHtml(s.facebookUrl || "")}" placeholder="https://www.facebook.com/yourpage (เว้นว่างไว้เติมทีหลังได้)">
            </div>
            <div class="form-group">
              <label for="set-facebook-label">ข้อความปุ่ม Facebook</label>
              <input id="set-facebook-label" name="facebookLabel" type="text" value="${escapeHtml(s.facebookLabel || "ติดตามเพจ Facebook")}" placeholder="ติดตามเพจ Facebook">
            </div>
          </div>

          <div class="form-group">
            <label><input type="checkbox" name="floatingLogoEnabled" ${s.floatingLogoEnabled !== false ? "checked" : ""}> แสดงปุ่มโลโก้ลอยมุมขวาล่าง (ลิงก์ไป Facebook)</label>
          </div>

          <div class="form-group">
            <label for="set-address">ที่อยู่ศูนย์ฝึกอบรม</label>
            <textarea id="set-address" name="address" rows="2">${escapeHtml(s.address)}</textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="set-youtube">ลิงก์ YouTube Channel (ถ้ามี)</label>
              <input id="set-youtube" name="youtubeUrl" type="text" value="${escapeHtml(s.youtubeUrl || "")}" placeholder="https://www.youtube.com/...">
            </div>
            <div class="form-group">
              <label for="set-map-url">ลิงก์แผนที่ Google Maps</label>
              <input id="set-map-url" name="mapUrl" type="text" value="${escapeHtml(s.mapUrl || "")}" placeholder="https://maps.google.com/...">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="set-hours-weekday">เวลาทำการปกติ (หน้าติดต่อเรา)</label>
              <input id="set-hours-weekday" name="officeHoursWeekday" type="text" value="${escapeHtml(s.officeHoursWeekday || "วันจันทร์ – วันศุกร์ เวลา 08:30 – 17:30 น.")}">
            </div>
            <div class="form-group">
              <label for="set-hours-weekend">วันหยุดทำการ</label>
              <input id="set-hours-weekend" name="officeHoursWeekend" type="text" value="${escapeHtml(s.officeHoursWeekend || "หยุดวันเสาร์ – วันอาทิตย์ และวันหยุดนักขัตฤกษ์")}">
            </div>
          </div>

          <div class="form-group">
            <label for="set-contact-hours-img">รูปอาคารหน้าติดต่อเรา (Path / URL)</label>
            <input id="set-contact-hours-img" name="contactHoursImageUrl" type="text" value="${escapeHtml(s.contactHoursImageUrl || "assets/office-building.jpg")}">
          </div>

          <div class="form-group">
            <label for="set-home-highlights">หน้าแรก: จุดเด่น 3 ข้อใต้ "ผลงานและประสบการณ์" (แยกบรรทัดละ 1 ข้อ)</label>
            <textarea id="set-home-highlights" name="homeProjectsHighlights" rows="3">${escapeHtml((s.homeProjectsHighlights || ["ประสบการณ์จัดอบรมให้กับองค์กรอุตสาหกรรมหลากหลาย", "เน้นการเรียนรู้จากการปฏิบัติจริง (Practical Training)", "ปรับหลักสูตรตามลักษณะงานและความเสี่ยงขององค์กร"]).join("\n"))}</textarea>
          </div>

          <hr style="border:0;border-top:1px solid var(--color-border);margin:0.5rem 0">
          <h4 style="margin:0;color:var(--color-navy)">เนื้อหาหน้า "เกี่ยวกับเรา (About Us)"</h4>
          <div class="form-row">
            <div class="form-group">
              <label for="set-about-who-img">รูปภาพบล็อก "เราเป็นใคร" (Path / URL)</label>
              <input id="set-about-who-img" name="aboutWhoImageUrl" type="text" value="${escapeHtml(s.aboutWhoImageUrl || "assets/training-classroom.jpg")}">
            </div>
            <div class="form-group">
              <label for="set-about-cert-img">รูปใบรับรอง ISO / มาตรฐาน (Path / URL)</label>
              <input id="set-about-cert-img" name="aboutCertImageUrl" type="text" value="${escapeHtml(s.aboutCertImageUrl || "assets/iso-certificate.jpg")}">
            </div>
          </div>
          <div class="form-group">
            <label for="set-about-who">เราเป็นใคร (Who We Are)</label>
            <textarea id="set-about-who" name="aboutWhoWeAre" rows="2">${escapeHtml(s.aboutWhoWeAre || "")}</textarea>
          </div>
          <div class="form-group">
            <label for="set-about-vision">วิสัยทัศน์ (Vision)</label>
            <textarea id="set-about-vision" name="aboutVision" rows="2">${escapeHtml(s.aboutVision || "")}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="set-about-mission">พันธกิจ (Mission — แยกบรรทัดละ 1 ข้อ)</label>
              <textarea id="set-about-mission" name="aboutMission" rows="4">${escapeHtml((s.aboutMission || []).join("\n"))}</textarea>
            </div>
            <div class="form-group">
              <label for="set-about-why">ทำไมต้องเลือกเรา (Why Choose Us — แยกบรรทัดละ 1 ข้อ)</label>
              <textarea id="set-about-why" name="aboutWhyChooseUs" rows="4">${escapeHtml((s.aboutWhyChooseUs || []).join("\n"))}</textarea>
            </div>
          </div>
          <div class="form-group">
            <label for="set-about-certs">รายการมาตรฐานและการรับรอง (แยกบรรทัดละ 1 ข้อ)</label>
            <textarea id="set-about-certs" name="aboutCertifications" rows="3">${escapeHtml((s.aboutCertifications || []).join("\n"))}</textarea>
          </div>

          <details class="admin-settings-collapsible">
            <summary>ความเชี่ยวชาญของเรา (About Us — ${(s.aboutExpertise || []).length} การ์ด)</summary>
            <div class="admin-collapsible-body">
              <div id="admin-expertise-list" class="admin-licenses-list">
                ${(s.aboutExpertise || []).map((x) => buildExpertiseRowHtml(x)).join("")}
              </div>
              <div class="inline-actions" style="margin-top:0.5rem">
                <button type="button" class="btn btn-outline btn-sm" data-expertise-add>+ เพิ่มความเชี่ยวชาญ</button>
              </div>
            </div>
          </details>

          <details class="admin-settings-collapsible">
            <summary>เนื้อหาหน้า "บริการองค์กร (services.html)" — รูปแบบ, บริการเพิ่มเติม, จุดเด่น, ขั้นตอน</summary>
            <div class="admin-collapsible-body">
              <h5 style="margin:0 0 0.4rem">รูปแบบบริการ (${(s.serviceFormats || []).length} การ์ด — แสดงหน้าแรกและหน้าบริการองค์กร)</h5>
              <div id="admin-svcformats-list" class="admin-licenses-list">
                ${(s.serviceFormats || []).map((x) => buildServiceFormatRowHtml(x)).join("")}
              </div>
              <div class="inline-actions" style="margin:0.5rem 0 1rem">
                <button type="button" class="btn btn-outline btn-sm" data-svcformat-add>+ เพิ่มรูปแบบบริการ</button>
              </div>

              <h5 style="margin:0 0 0.4rem">บริการเพิ่มเติม (Additional Services — ${(s.additionalServices || []).length} รายการ)</h5>
              <div id="admin-addsvc-list" class="admin-licenses-list">
                ${(s.additionalServices || []).map((x) => buildAddServiceRowHtml(x)).join("")}
              </div>
              <div class="inline-actions" style="margin:0.5rem 0 1rem">
                <button type="button" class="btn btn-outline btn-sm" data-addsvc-add>+ เพิ่มบริการเพิ่มเติม</button>
              </div>

              <h5 style="margin:0 0 0.4rem">จุดเด่นของบริการเรา (Our Advantages — ${(s.serviceAdvantages || []).length} รายการ)</h5>
              <div id="admin-adv-list" class="admin-licenses-list">
                ${(s.serviceAdvantages || []).map((x) => buildServiceAdvantageRowHtml(x)).join("")}
              </div>
              <div class="inline-actions" style="margin:0.5rem 0 1rem">
                <button type="button" class="btn btn-outline btn-sm" data-adv-add>+ เพิ่มจุดเด่นบริการ</button>
              </div>

              <h5 style="margin:0 0 0.4rem">ขั้นตอนการให้บริการ (Service Process — ${(s.serviceProcess || []).length} ขั้น)</h5>
              <div id="admin-process-list" class="admin-licenses-list">
                ${(s.serviceProcess || []).map((x) => buildServiceProcessRowHtml(x)).join("")}
              </div>
              <div class="inline-actions" style="margin-top:0.5rem">
                <button type="button" class="btn btn-outline btn-sm" data-process-add>+ เพิ่มขั้นตอนบริการ</button>
              </div>
            </div>
          </details>

          <details class="admin-settings-collapsible">
            <summary>สถิติหน้า "ผลงานและลูกค้า (projects.html)" (${(s.projectStats || []).length} ช่อง)</summary>
            <div class="admin-collapsible-body">
              <div id="admin-projstats-list" class="admin-licenses-list">
                ${(s.projectStats || []).map((x) => buildProjectStatRowHtml(x)).join("")}
              </div>
              <div class="inline-actions" style="margin-top:0.5rem">
                <button type="button" class="btn btn-outline btn-sm" data-projstat-add>+ เพิ่มสถิติผลงาน</button>
              </div>
            </div>
          </details>

          <details class="admin-settings-collapsible">
            <summary>แบนเนอร์หัวเรื่องแต่ละหน้า (${BANNER_PAGE_META.length} หน้า)</summary>
            <div class="admin-collapsible-body">
              ${BANNER_PAGE_META.map((bp) => {
                const cur = (s.pageBanners && s.pageBanners[bp.key]) || {};
                return `
                  <div class="admin-sub-card" data-banner-key="${escapeHtml(bp.key)}">
                    <strong>${escapeHtml(bp.label)}</strong>
                    <div class="form-row" style="margin-top:0.45rem">
                      <div class="form-group">
                        <label>หัวข้อภาษาไทย</label>
                        <input type="text" data-banner-field="titleTh" value="${escapeHtml(cur.titleTh || "")}">
                      </div>
                      <div class="form-group">
                        <label>หัวข้อภาษาอังกฤษ</label>
                        <input type="text" data-banner-field="titleEn" value="${escapeHtml(cur.titleEn || "")}">
                      </div>
                    </div>
                    <div class="form-row">
                      <div class="form-group">
                        <label>คำโปรยใต้หัวข้อ</label>
                        <input type="text" data-banner-field="subtitle" value="${escapeHtml(cur.subtitle || "")}">
                      </div>
                      <div class="form-group">
                        <label>รูปพื้นหลังแบนเนอร์ (Path / URL)</label>
                        <input type="text" data-banner-field="imageUrl" value="${escapeHtml(cur.imageUrl || "assets/training-classroom.jpg")}">
                      </div>
                    </div>
                  </div>`;
              }).join("")}
            </div>
          </details>

          <hr style="border:0;border-top:1px solid var(--color-border);margin:0.5rem 0">
          <h4 style="margin:0;color:var(--color-navy)">ตั้งค่าการแจ้งเตือนเมื่อมีผู้สมัครอบรม (ใช้ร่วมกับ Google Sheets Backend)</h4>
          <div class="form-row">
            <div class="form-group">
              <label for="set-notify-email">อีเมลรับแจ้งเตือนทีมงาน</label>
              <input id="set-notify-email" name="notifyEmail" type="email" value="${escapeHtml(s.notifyEmail || s.email || "")}" placeholder="team@company.com">
            </div>
            <div class="form-group" style="align-self:end">
              <label><input type="checkbox" name="sendCustomerEmail" ${s.sendCustomerEmail !== false ? "checked" : ""}> ส่งอีเมลยืนยันคำขอให้ลูกค้าอัตโนมัติ (MailApp)</label>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="set-tg-token">Telegram Bot Token (ไม่บังคับ)</label>
              <input id="set-tg-token" name="notifyTelegramToken" type="text" value="${escapeHtml(s.notifyTelegramToken || "")}" placeholder="123456:ABC-DEF...">
            </div>
            <div class="form-group">
              <label for="set-tg-chat">Telegram Chat ID</label>
              <input id="set-tg-chat" name="notifyTelegramChatId" type="text" value="${escapeHtml(s.notifyTelegramChatId || "")}" placeholder="-100123456789">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="set-line-token">LINE Messaging API Channel Access Token (ไม่บังคับ)</label>
              <input id="set-line-token" name="notifyLineToken" type="text" value="${escapeHtml(s.notifyLineToken || "")}" placeholder="Channel Access Token">
            </div>
            <div class="form-group">
              <label for="set-line-target">LINE User / Group ID เป้าหมาย</label>
              <input id="set-line-target" name="notifyLineTargetId" type="text" value="${escapeHtml(s.notifyLineTargetId || "")}" placeholder="Uxxxx / Cxxxx">
            </div>
          </div>

          <div class="form-group">
            <label>สถิติบน Hero (${statsList.length} รายการ • เพิ่ม/ลบได้)</label>
            <div id="admin-stats-list" class="admin-licenses-list">
              ${statsInputs}
            </div>
            <div class="inline-actions" style="margin-top:0.5rem">
              <button type="button" id="admin-add-stat-row-btn" class="btn btn-outline btn-sm" data-stat-add>+ เพิ่มสถิติใหม่</button>
            </div>
          </div>

          <div class="inline-actions">
            <button type="submit" class="btn btn-accent">บันทึกการตั้งค่าเว็บไซต์</button>
            ${window.TheOneSafetyStorage.mode === "gas" ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="test-gas-notify">ทดสอบส่งแจ้งเตือน (Email / Telegram / LINE)</button>` : ""}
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
          โหมดปัจจุบัน: <strong>${escapeHtml(window.TheOneSafetyStorage.mode === "gas" ? "Google Sheets API" : (window.TheOneSafetyStorage.mode === "server" ? "Local Server (db.json)" : "Local Browser"))}</strong>
          • คู่มือติดตั้งดูได้ที่ไฟล์ <code>gas/README-GOOGLE-SHEETS.md</code> และสคริปต์ <code>gas/Code.gs</code>
        </p>
        <form id="admin-gas-form" class="form-stack">
          <div class="form-group">
            <label for="gas-url-input">Google Apps Script Web App URL (เว้นว่างเพื่อใช้ระบบในเครื่อง)</label>
            <input id="gas-url-input" name="gasUrl" type="url" value="${escapeHtml(window.TheOneSafetyStorage.getGasUrl())}" placeholder="https://script.google.com/macros/s/.../exec">
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-navy btn-sm">บันทึกการเชื่อมต่อและโหลดข้อมูลใหม่</button>
            <button type="button" class="btn btn-accent btn-sm" data-admin-action="sync-to-gas">ซิงก์ข้อมูลทั้งหมดขึ้น Google Sheets</button>
            <button type="button" class="btn btn-outline btn-sm" data-admin-action="check-gas-status">ตรวจสอบสถานะชีท</button>
            <button type="button" class="btn btn-outline btn-sm" data-admin-action="copy-gas-config">คัดลอกโค้ดสำหรับ config.js</button>
          </div>
        </form>
        <div id="gas-status-box" style="margin-top:0.75rem;font-size:0.85rem;color:var(--color-muted)">
          <span>เคล็ดลับ: เมื่ออัปเดต <code>gas/Code.gs</code> แล้ว ให้รันฟังก์ชัน <code>setupDatabase</code> ใน Google Apps Script เพื่อสร้างแท็บชีทให้ครบทั้งหมด</span>
        </div>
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

  function updateInstructorPhotoPreview(url, statusText) {
    const wrap = document.getElementById("ins-photo-preview-wrap");
    const img = document.getElementById("ins-photo-preview");
    const status = document.getElementById("ins-photo-status");
    const clean = String(url || "").trim();
    if (status && statusText !== undefined) status.textContent = statusText;
    if (!wrap || !img) return;
    if (clean) {
      img.src = clean;
      wrap.hidden = false;
    } else {
      img.removeAttribute("src");
      wrap.hidden = true;
    }
  }

  function renderCustomSectionRow(sec) {
    const title = sec && sec.title ? sec.title : "";
    const content = sec && sec.content ? sec.content : "";
    return `
      <div class="custom-section-row">
        <div class="custom-section-row-head">
          <input name="customSectionTitle" type="text" placeholder="ชื่อหัวข้อ เช่น ประวัติการศึกษา, รางวัล, องค์กรที่เคยบรรยาย" value="${escapeHtml(title)}">
          <div class="custom-section-row-controls">
            <button type="button" class="btn btn-sm btn-outline" data-admin-action="move-custom-section-up" title="เลื่อนขึ้น">↑</button>
            <button type="button" class="btn btn-sm btn-outline" data-admin-action="move-custom-section-down" title="เลื่อนลง">↓</button>
            <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="remove-custom-section">ลบหัวข้อ</button>
          </div>
        </div>
        <textarea name="customSectionContent" rows="2" placeholder="รายละเอียด (พิมพ์เป็นย่อหน้า หรือขึ้นบรรทัดใหม่ทีละข้อก็ได้)">${escapeHtml(content)}</textarea>
      </div>`;
  }

  function renderInstructorsTab(db) {
    const instructors = [...(db.instructors || [])].sort((a, b) => Number(a.order || 999) - Number(b.order || 999));
    const editingIns = editingInstructorId ? instructors.find((item) => item.id === editingInstructorId) : null;
    const isGas = window.TheOneSafetyStorage.mode === "gas";

    const courseCheckboxes = db.courses
      .map((c) => {
        const checked = editingIns && (editingIns.courseIds || []).includes(c.id);
        return `<label><input type="checkbox" name="insCourseIds" value="${escapeHtml(c.id)}" ${checked ? "checked" : ""}> ${escapeHtml(c.code)} — ${escapeHtml(c.title)}</label>`;
      })
      .join("");

    const rows = instructors
      .map((ins) => {
        const isActive = ins.active !== false;
        const thumb = ins.photoUrl
          ? `<img src="${escapeHtml(ins.photoUrl)}" alt="${escapeHtml(ins.name)}" class="admin-course-thumb" referrerpolicy="no-referrer">`
          : `<span class="badge badge-subtle">ผู้สอน</span>`;
        return `
          <tr>
            <td>
              <div style="display:flex;align-items:center;gap:0.65rem">
                ${thumb}
                <div>
                  <strong>${escapeHtml(ins.name)}</strong><br>
                  <small class="muted-sub">${escapeHtml(ins.title || "-")}</small>
                </div>
              </div>
            </td>
            <td>
              <span>${escapeHtml(ins.licenseNo || "-")}</span><br>
              <small class="muted-sub">ลำดับ ${Number(ins.order || 1)} • ${Number(ins.experienceYears || 0)}+ ปี</small>
            </td>
            <td>
              <span>${(ins.courseIds || []).length} หลักสูตร</span><br>
              <small class="muted-sub">${(ins.customSections || []).length} หัวข้อเพิ่มเติม</small>
            </td>
            <td><span class="badge ${isActive ? "badge-teal" : "badge-danger"}">${isActive ? "แสดง" : "ซ่อน"}</span></td>
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-instructor" data-id="${escapeHtml(ins.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="toggle-instructor" data-id="${escapeHtml(ins.id)}">${isActive ? "ซ่อน" : "แสดง"}</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-instructor" data-id="${escapeHtml(ins.id)}">ลบ</button>
              </div>
            </td>
          </tr>`;
      })
      .join("");

    const currentPhoto = editingIns ? editingIns.photoUrl || "" : "";
    const editingCustomSections = editingIns && Array.isArray(editingIns.customSections) ? editingIns.customSections : [];
    const customSectionRowsHtml = editingCustomSections.length
      ? editingCustomSections.map((sec) => renderCustomSectionRow(sec)).join("")
      : `<p class="custom-sections-empty muted-sub">ยังไม่มีหัวข้อเพิ่มเติม กดปุ่มด้านบนเพื่อเพิ่มหัวข้อใหม่ได้ตามต้องการ</p>`;

    return `
      <div class="admin-card">
        <h3>${editingIns ? "แก้ไขข้อมูลผู้สอน / วิทยากร" : "เพิ่มประวัติผู้สอน / วิทยากรใหม่"}</h3>
        <form id="admin-instructor-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(editingIns ? editingIns.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label for="ins-name">ชื่อ-นามสกุล / ตำแหน่งเรียก <span class="req">*</span></label>
              <input id="ins-name" name="name" type="text" required placeholder="เช่น ชื่อ-นามสกุล วิทยากร" value="${escapeHtml(editingIns ? editingIns.name : "")}">
            </div>
            <div class="form-group">
              <label for="ins-title">ตำแหน่ง / ความเชี่ยวชาญหลัก <span class="req">*</span></label>
              <input id="ins-title" name="title" type="text" required placeholder="เช่น วิทยากรผู้เชี่ยวชาญ จป.วิชาชีพ และกฎหมายความปลอดภัย" value="${escapeHtml(editingIns ? (editingIns.title || "") : "")}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="ins-license">เลขขึ้นทะเบียนวิทยากร / คุณวุฒิ</label>
              <input id="ins-license" name="licenseNo" type="text" placeholder="เช่น ทะเบียนวิทยากร กรมสวัสดิการฯ" value="${escapeHtml(editingIns ? (editingIns.licenseNo || "") : "")}">
            </div>
            <div class="form-group">
              <label for="ins-exp">ประสบการณ์ (ปี)</label>
              <input id="ins-exp" name="experienceYears" type="number" min="0" value="${Number(editingIns ? editingIns.experienceYears || 0 : 10)}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="ins-specialty">สายงานที่เชี่ยวชาญ (Specialty)</label>
              <input id="ins-specialty" name="specialty" type="text" placeholder="เช่น จป.หัวหน้างาน / คปอ. / กฎหมายความปลอดภัย" value="${escapeHtml(editingIns ? (editingIns.specialty || "") : "")}">
            </div>
            <div class="form-group">
              <label for="ins-order">ลำดับการแสดงผล</label>
              <input id="ins-order" name="order" type="number" min="1" value="${Number(editingIns ? editingIns.order || 1 : instructors.length + 1)}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="ins-bio">ประวัติและประสบการณ์โดยย่อ</label>
              <textarea id="ins-bio" name="bio" rows="3">${escapeHtml(editingIns ? (editingIns.bio || "") : "")}</textarea>
            </div>
            <div class="form-group">
              <label for="ins-certs">วุฒิบัตร / ใบรับรอง (แยกบรรทัดละ 1 รายการ)</label>
              <textarea id="ins-certs" name="certifications" rows="3">${escapeHtml(editingIns ? (editingIns.certifications || []).join("\n") : "")}</textarea>
            </div>
          </div>
          <div class="form-group custom-sections-builder">
            <div class="custom-sections-top">
              <div>
                <label>หัวข้อประวัติเพิ่มเติม (Admin กำหนดชื่อหัวข้อและเนื้อหาเองได้ไม่จำกัด)</label>
                <small class="muted-sub">เลือกตัวอย่างหัวข้อด่วน หรือกด "+ เพิ่มหัวข้อใหม่" เพื่อตั้งชื่อหัวข้อเองตามที่ต้องการ</small>
              </div>
              <button type="button" class="btn btn-accent btn-sm" data-admin-action="add-custom-section" data-preset="">+ เพิ่มหัวข้อใหม่</button>
            </div>
            <div class="custom-preset-bar">
              <button type="button" class="custom-preset-btn" data-admin-action="add-custom-section" data-preset="ประวัติการศึกษา">+ ประวัติการศึกษา</button>
              <button type="button" class="custom-preset-btn" data-admin-action="add-custom-section" data-preset="ผลงานและองค์กรที่เคยบรรยาย">+ องค์กรที่เคยบรรยาย</button>
              <button type="button" class="custom-preset-btn" data-admin-action="add-custom-section" data-preset="รางวัลและการรับรอง">+ รางวัล / ผลงานเด่น</button>
              <button type="button" class="custom-preset-btn" data-admin-action="add-custom-section" data-preset="ภาษาที่ใช้บรรยาย">+ ภาษาที่ใช้บรรยาย</button>
            </div>
            <div id="ins-custom-sections-list" class="custom-sections-list">${customSectionRowsHtml}</div>
          </div>
          <div class="form-group">
            <label for="ins-photo-url">รูปถ่ายผู้สอน (อัปโหลดจากเครื่อง หรือวาง URL)</label>
            <div class="upload-row">
              <input id="ins-photo-url" name="photoUrl" type="text" placeholder="https://... (หรือเลือกไฟล์รูปภาพด้านขวา)" value="${escapeHtml(currentPhoto)}">
              <label class="btn btn-outline btn-sm" for="ins-photo-file">อัปโหลดรูปผู้สอน</label>
              <input id="ins-photo-file" type="file" accept="image/*" hidden>
            </div>
            <small id="ins-photo-status" class="muted-sub">${isGas ? "โหมด Google Sheets: รูปที่อัปโหลดจะบันทึกลง Google Drive อัตโนมัติ" : "โหมดออฟไลน์/เซิร์ฟเวอร์: ระบบย่อขนาดรูปภาพให้เหมาะกับการจัดเก็บอัตโนมัติ"}</small>
            <div id="ins-photo-preview-wrap" class="image-preview-box" ${currentPhoto ? "" : "hidden"}>
              <img id="ins-photo-preview" src="${escapeHtml(currentPhoto)}" alt="ตัวอย่างรูปผู้สอน" referrerpolicy="no-referrer">
              <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="clear-instructor-photo">ลบรูปผู้สอน</button>
            </div>
          </div>
          <div class="form-group">
            <label>หลักสูตรที่รับผิดชอบสอน</label>
            <div class="checkbox-row checkbox-scroll-box">${courseCheckboxes}</div>
          </div>
          <div class="form-group">
            <label><input type="checkbox" name="active" ${!editingIns || editingIns.active !== false ? "checked" : ""}> แสดงบนหน้าเว็บไซต์ (Active)</label>
          </div>
          <div class="inline-actions">
            <button id="ins-submit-btn" type="submit" class="btn btn-accent btn-sm">${editingIns ? "บันทึกประวัติผู้สอน" : "+ เพิ่มประวัติผู้สอน"}</button>
            ${editingIns ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-instructor">ยกเลิก</button>` : ""}
          </div>
        </form>
      </div>

      <div class="table-card">
        <table class="admin-table">
          <thead>
            <tr>
              <th>วิทยากร / ตำแหน่ง</th>
              <th>ทะเบียน &amp; ประสบการณ์</th>
              <th>หลักสูตรที่สอน</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="5" class="table-empty-cell">ยังไม่มีข้อมูลผู้สอน</td></tr>`}</tbody>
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

  function renderRosterTab(db) {
    const roster = db.roster || [];
    const editingItem = editingRosterId ? roster.find((r) => r.id === editingRosterId) : null;
    const formSource = editingItem || rosterPrefill || {};

    const passedCount = roster.filter((r) => r.attendance === "passed").length;
    const expiringCount = roster.filter((r) => getRosterExpiryMeta(r.expiryDate).state === "expiring").length;
    const expiredCount = roster.filter((r) => getRosterExpiryMeta(r.expiryDate).state === "expired").length;

    const q = rosterSearchFilter.trim().toLowerCase();
    const filtered = roster.filter((r) => {
      if (rosterExpiryFilter !== "ALL") {
        const st = getRosterExpiryMeta(r.expiryDate).state;
        if (st !== rosterExpiryFilter) return false;
      }
      if (!q) return true;
      return `${r.fullName} ${r.company} ${r.employeeCode} ${r.courseTitle} ${r.certificateNo}`.toLowerCase().includes(q);
    });

    const courseOptions = db.courses
      .map((c) => `<option value="${escapeHtml(c.id)}" ${formSource.courseId === c.id ? "selected" : ""}>${escapeHtml(c.code)} — ${escapeHtml(c.title)}</option>`)
      .join("");

    const rows = filtered
      .map((r) => {
        const exp = getRosterExpiryMeta(r.expiryDate);
        const attOpts = Object.keys(ATTENDANCE_LABELS)
          .map((k) => `<option value="${k}" ${r.attendance === k ? "selected" : ""}>${ATTENDANCE_LABELS[k].label}</option>`)
          .join("");
        return `
          <tr>
            <td>
              <strong>${escapeHtml(r.fullName)}</strong>
              ${r.employeeCode ? `<small style="color:var(--color-muted)"> (${escapeHtml(r.employeeCode)})</small>` : ""}<br>
              <small style="color:var(--color-muted)">${escapeHtml(r.company || "-")}</small>
            </td>
            <td>
              <strong>${escapeHtml(r.courseTitle || "-")}</strong><br>
              <small style="color:var(--color-muted)">อบรม: ${escapeHtml(formatThaiDate(r.trainingDate))}</small>
            </td>
            <td>
              <select class="select-input" data-admin-action="roster-attendance" data-id="${escapeHtml(r.id)}">${attOpts}</select>
            </td>
            <td>
              <strong>${escapeHtml(r.certificateNo || "-")}</strong><br>
              <small style="color:var(--color-muted)">ออก: ${escapeHtml(formatThaiDate(r.issuedDate))}</small>
            </td>
            <td>
              ${r.expiryDate ? `${escapeHtml(formatThaiDate(r.expiryDate))}<br>` : ""}
              <span class="${exp.cls}">${exp.label}</span>
            </td>
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-roster" data-id="${escapeHtml(r.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-roster" data-id="${escapeHtml(r.id)}">ลบ</button>
              </div>
            </td>
          </tr>`;
      })
      .join("");

    return `
      <div class="roster-kpi-grid" style="margin-bottom:1rem">
        <div class="gate-stat-pill"><strong>${roster.length} คน</strong><span>รายชื่อทั้งหมด</span></div>
        <div class="gate-stat-pill"><strong>${passedCount} คน</strong><span>ผ่านอบรม/มีวุฒิบัตร</span></div>
        <div class="gate-stat-pill"><strong>${expiringCount} รายการ</strong><span>ใกล้หมดอายุ (≤ 60 วัน)</span></div>
        <div class="gate-stat-pill"><strong>${expiredCount} รายการ</strong><span>หมดอายุแล้ว/ต้องทบทวน</span></div>
      </div>

      <div class="admin-card">
        <h3>${editingItem ? "แก้ไขข้อมูลผู้เข้าอบรม &amp; วุฒิบัตร" : "เพิ่มรายชื่อผู้เข้าอบรม (Roster)"}</h3>
        <form id="admin-roster-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(editingItem ? editingItem.id : "")}">
          <input type="hidden" name="registrationId" value="${escapeHtml(formSource.registrationId || "")}">
          <input type="hidden" name="userId" value="${escapeHtml(formSource.userId || "")}">
          <div class="form-row">
            <div class="form-group">
              <label for="rst-fullname">ชื่อ-นามสกุลผู้เข้าอบรม <span class="req">*</span></label>
              <input id="rst-fullname" name="fullName" type="text" required value="${escapeHtml(formSource.fullName || "")}" placeholder="เช่น นายสมชาย ใจดี">
            </div>
            <div class="form-group">
              <label for="rst-company">บริษัท / หน่วยงาน</label>
              <input id="rst-company" name="company" type="text" value="${escapeHtml(formSource.company || "")}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="rst-empcode">รหัสพนักงาน / ตำแหน่ง</label>
              <input id="rst-empcode" name="employeeCode" type="text" value="${escapeHtml(formSource.employeeCode || "")}" placeholder="เช่น EMP-001">
            </div>
            <div class="form-group">
              <label for="rst-phone">เบอร์โทร / อีเมล</label>
              <input id="rst-phone" name="phone" type="text" value="${escapeHtml(formSource.phone || "")}" placeholder="08X-XXX-XXXX">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="rst-course">หลักสูตรอบรม <span class="req">*</span></label>
              <select id="rst-course" name="courseId" required>${courseOptions}</select>
            </div>
            <div class="form-group">
              <label for="rst-traindate">วันที่อบรม</label>
              <input id="rst-traindate" name="trainingDate" type="date" value="${escapeHtml(formSource.trainingDate || "")}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="rst-att">สถานะการเข้าอบรม</label>
              <select id="rst-att" name="attendance">
                ${Object.keys(ATTENDANCE_LABELS)
                  .map((k) => `<option value="${k}" ${(formSource.attendance || "registered") === k ? "selected" : ""}>${ATTENDANCE_LABELS[k].label}</option>`)
                  .join("")}
              </select>
            </div>
            <div class="form-group">
              <label for="rst-cert">เลขที่วุฒิบัตร</label>
              <input id="rst-cert" name="certificateNo" type="text" value="${escapeHtml(formSource.certificateNo || "")}" placeholder="เช่น THO-2569-001">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="rst-issued">วันที่ออกวุฒิบัตร</label>
              <input id="rst-issued" name="issuedDate" type="date" value="${escapeHtml(formSource.issuedDate || "")}">
            </div>
            <div class="form-group">
              <label for="rst-expiry">วันหมดอายุ / กำหนดทบทวน</label>
              <input id="rst-expiry" name="expiryDate" type="date" value="${escapeHtml(formSource.expiryDate || "")}">
            </div>
          </div>
          <div class="form-group">
            <label for="rst-notes">หมายเหตุ</label>
            <input id="rst-notes" name="notes" type="text" value="${escapeHtml(formSource.notes || "")}" placeholder="เช่น บทบาทในที่อับอากาศ, รอบทบทวน 1 ปี">
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-accent btn-sm">${editingItem ? "บันทึกการแก้ไข" : "+ เพิ่มรายชื่อผู้เข้าอบรม"}</button>
            ${(editingItem || rosterPrefill) ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-roster">ยกเลิก</button>` : ""}
          </div>
        </form>
      </div>

      <div class="admin-toolbar">
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;flex:1">
          <div class="search-box search-box-compact">
            <input id="admin-roster-search" type="search" value="${escapeHtml(rosterSearchFilter)}" placeholder="ค้นหาชื่อ, บริษัท, เลขที่วุฒิบัตร...">
          </div>
          <select id="admin-roster-expiry-filter" class="select-input">
            <option value="ALL" ${rosterExpiryFilter === "ALL" ? "selected" : ""}>ทุกสถานะวันหมดอายุ</option>
            <option value="expiring" ${rosterExpiryFilter === "expiring" ? "selected" : ""}>ใกล้หมดอายุ (≤ 60 วัน)</option>
            <option value="expired" ${rosterExpiryFilter === "expired" ? "selected" : ""}>หมดอายุแล้ว</option>
            <option value="valid" ${rosterExpiryFilter === "valid" ? "selected" : ""}>ปกติ</option>
          </select>
        </div>
        <button type="button" class="btn btn-navy btn-sm" data-admin-action="export-roster-csv">ส่งออก Roster CSV (Excel)</button>
      </div>

      <div class="table-card">
        <table class="admin-table">
          <thead>
            <tr>
              <th>ผู้เข้าอบรม / บริษัท</th>
              <th>หลักสูตร &amp; วันอบรม</th>
              <th>สถานะเข้าเรียน</th>
              <th>วุฒิบัตร</th>
              <th>วันหมดอายุ / ทบทวน</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>${rows || `<tr><td colspan="6" class="table-empty-cell">ยังไม่มีข้อมูลรายชื่อผู้เข้าอบรม</td></tr>`}</tbody>
        </table>
      </div>
    `;
  }

  function renderMembersTab(db) {
    const members = db.members || [];
    const assessments = db.assessments || [];
    const editingMem = editingMemberId ? members.find((m) => m.id === editingMemberId) : null;
    const editingAsm = editingAssessmentId ? assessments.find((a) => a.id === editingAssessmentId) : null;

    const memberRows = members
      .map(
        (m) => `
          <tr>
            <td><strong>${escapeHtml(m.fullName)}</strong><br><small class="muted-sub">${escapeHtml(m.company || "-")}</small></td>
            <td>${escapeHtml(m.email)}</td>
            <td>${escapeHtml(m.phone)}</td>
            <td>${escapeHtml(String(m.createdAt || "").slice(0, 10))}</td>
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-member" data-id="${escapeHtml(m.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-member" data-id="${escapeHtml(m.id)}">ลบ</button>
              </div>
            </td>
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
            <td>
              <div class="admin-actions-cell">
                <button type="button" class="btn btn-sm btn-outline" data-admin-action="edit-assessment" data-id="${escapeHtml(a.id)}">แก้ไข</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-admin-action="delete-assessment" data-id="${escapeHtml(a.id)}">ลบ</button>
              </div>
            </td>
          </tr>`
      )
      .join("");

    return `
      <div class="admin-card">
        <h3>${editingMem ? "แก้ไขข้อมูลสมาชิกสถานประกอบการ" : "เพิ่มสมาชิกสถานประกอบการใหม่ (โดย Admin)"}</h3>
        <form id="admin-member-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(editingMem ? editingMem.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label for="adm-mem-name">ชื่อ-นามสกุล ผู้ติดต่อ <span class="req">*</span></label>
              <input id="adm-mem-name" name="fullName" type="text" required value="${escapeHtml(editingMem ? editingMem.fullName : "")}" placeholder="เช่น คุณสมชาย ใจดี">
            </div>
            <div class="form-group">
              <label for="adm-mem-company">ชื่อบริษัท / สถานประกอบการ</label>
              <input id="adm-mem-company" name="company" type="text" value="${escapeHtml(editingMem ? (editingMem.company || "") : "")}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="adm-mem-email">อีเมล (ใช้เข้าสู่ระบบ) <span class="req">*</span></label>
              <input id="adm-mem-email" name="email" type="email" required value="${escapeHtml(editingMem ? editingMem.email : "")}" placeholder="name@company.co.th">
            </div>
            <div class="form-group">
              <label for="adm-mem-phone">เบอร์โทรศัพท์ <span class="req">*</span></label>
              <input id="adm-mem-phone" name="phone" type="tel" required value="${escapeHtml(editingMem ? (editingMem.phone || "") : "")}" placeholder="08X-XXX-XXXX">
            </div>
          </div>
          <div class="form-group">
            <label for="adm-mem-pw">${editingMem ? "ตั้งรหัสผ่านใหม่ (เว้นว่างหากไม่ต้องการเปลี่ยน)" : "รหัสผ่านเริ่มต้น (อย่างน้อย 6 ตัวอักษร) *"}</label>
            <input id="adm-mem-pw" name="password" type="password" minlength="6" ${editingMem ? "" : "required"} placeholder="${editingMem ? "เว้นว่างถ้าคงรหัสผ่านเดิม" : "ตั้งรหัสผ่านอย่างน้อย 6 ตัวอักษร"}">
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-accent btn-sm">${editingMem ? "บันทึกข้อมูลสมาชิก" : "+ เพิ่มสมาชิกใหม่"}</button>
            ${editingMem ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-member">ยกเลิก</button>` : ""}
          </div>
        </form>
      </div>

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
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>${memberRows || `<tr><td colspan="5" class="table-empty-cell">ยังไม่มีสมาชิกสมัครเข้ามา</td></tr>`}</tbody>
          </table>
        </div>
      </div>

      <div class="admin-card">
        <h3>${editingAsm ? "แก้ไขประวัติผลประเมินโรงงาน" : "เพิ่มบันทึกผลประเมินโรงงาน (โดย Admin)"}</h3>
        <form id="admin-assessment-form" class="form-stack">
          <input type="hidden" name="id" value="${escapeHtml(editingAsm ? editingAsm.id : "")}">
          <div class="form-row">
            <div class="form-group">
              <label for="adm-asm-company">ชื่อบริษัท / โรงงาน <span class="req">*</span></label>
              <input id="adm-asm-company" name="company" type="text" required value="${escapeHtml(editingAsm ? (editingAsm.company || "") : "")}">
            </div>
            <div class="form-group">
              <label for="adm-asm-name">ชื่อผู้ติดต่อ <span class="req">*</span></label>
              <input id="adm-asm-name" name="fullName" type="text" required value="${escapeHtml(editingAsm ? (editingAsm.fullName || "") : "")}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="adm-asm-phone">เบอร์โทรศัพท์</label>
              <input id="adm-asm-phone" name="phone" type="tel" value="${escapeHtml(editingAsm ? (editingAsm.phone || "") : "")}">
            </div>
            <div class="form-group">
              <label for="adm-asm-btype">ประเภทกิจการ (บัญชี จป.)</label>
              <select id="adm-asm-btype" name="businessType">
                <option value="1" ${editingAsm && String(editingAsm.businessType) === "1" ? "selected" : ""}>บัญชี 1 (เสี่ยงสูง)</option>
                <option value="2" ${!editingAsm || String(editingAsm.businessType) === "2" ? "selected" : ""}>บัญชี 2 (เสี่ยงปานกลาง)</option>
                <option value="3" ${editingAsm && String(editingAsm.businessType) === "3" ? "selected" : ""}>บัญชี 3 (บริการทั่วไป)</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="adm-asm-headcount">จำนวนลูกจ้าง (คน)</label>
              <input id="adm-asm-headcount" name="headcount" type="number" min="1" value="${Number(editingAsm ? editingAsm.headcount : 30)}">
            </div>
            <div class="form-group">
              <label for="adm-asm-laws">กฎหมายที่เข้าข่าย</label>
              <input id="adm-asm-laws" name="lawsSummary" type="text" value="${escapeHtml(editingAsm ? (editingAsm.lawsSummary || "") : "")}" placeholder="เช่น จป.2565, ที่อับอากาศ 2562">
            </div>
          </div>
          <div class="form-group">
            <label for="adm-asm-courses">หลักสูตรที่แนะนำ</label>
            <input id="adm-asm-courses" name="coursesSummary" type="text" value="${escapeHtml(editingAsm ? (editingAsm.coursesSummary || "") : "")}" placeholder="เช่น SS-JP01, SS-CF01">
          </div>
          <div class="inline-actions">
            <button type="submit" class="btn btn-accent btn-sm">${editingAsm ? "บันทึกผลประเมิน" : "+ เพิ่มบันทึกผลประเมิน"}</button>
            ${editingAsm ? `<button type="button" class="btn btn-outline btn-sm" data-admin-action="cancel-edit-assessment">ยกเลิก</button>` : ""}
          </div>
        </form>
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
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>${assessmentRows || `<tr><td colspan="6" class="table-empty-cell">ยังไม่มีประวัติการประเมิน</td></tr>`}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function bindDirectGalleryFormHandler(getState, commitDb) {
    const galForm = document.getElementById("admin-gallery-form");
    if (!galForm || galForm.dataset.bound === "1") return;
    galForm.dataset.bound = "1";

    async function submitGalleryForm() {
      if (!galForm.reportValidity()) return;
      const { db } = getState();
      const fd = new FormData(galForm);
      const existingId = String(fd.get("id") || "");
      const imageUrl = String(fd.get("imageUrl") || "").trim();
      const title = String(fd.get("title") || "").trim();
      if (!imageUrl || !title) {
        showToast("กรุณาระบุหัวข้อและรูปภาพ", "error");
        return;
      }
      const nextDb = JSON.parse(JSON.stringify(db));
      nextDb.trainingGallery = nextDb.trainingGallery || [];
      const item = {
        id: existingId || window.TheOneSafetyStorage.generateId("gal"),
        title,
        caption: String(fd.get("caption") || "").trim(),
        dateLabel: String(fd.get("dateLabel") || "").trim(),
        location: String(fd.get("location") || "").trim(),
        courseId: String(fd.get("courseId") || ""),
        imageUrl,
        order: Math.max(1, Number(fd.get("order") || nextDb.trainingGallery.length + 1)),
        active: fd.get("active") === "on"
      };
      const idx = nextDb.trainingGallery.findIndex((g) => g.id === item.id);
      if (idx >= 0) nextDb.trainingGallery[idx] = item;
      else nextDb.trainingGallery.push(item);

      try {
        await commitDb(nextDb);
        editingGalleryId = null;
        renderAdminConsole(getState().db);
        showToast(existingId ? "อัปเดตภาพสไลด์เรียบร้อยแล้ว" : "เพิ่มภาพสไลด์ใหม่เรียบร้อยแล้ว");
      } catch (err) {
        showToast(err.message || "บันทึกข้อมูลภาพสไลด์ไม่สำเร็จ", "error");
      }
    }

    galForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      await submitGalleryForm();
    });

    const submitBtn = document.getElementById("admin-gallery-submit-btn");
    if (submitBtn) {
      submitBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await submitGalleryForm();
      });
    }
  }

  function bindDirectMenusFormHandler(getState, commitDb) {
    const menusForm = document.getElementById("admin-menus-form");
    if (!menusForm || menusForm.dataset.bound === "1") return;
    menusForm.dataset.bound = "1";

    menusForm.addEventListener("change", (e) => {
      const cb = e.target.closest("input[data-menu-toggle]");
      if (!cb) return;
      const card = cb.closest(".admin-menu-toggle-card");
      if (!card) return;
      card.classList.toggle("is-enabled", cb.checked);
      card.classList.toggle("is-disabled", !cb.checked);
      const badge = card.querySelector(".badge");
      if (badge) {
        badge.className = `badge ${cb.checked ? "badge-teal" : "badge-danger"}`;
        badge.textContent = cb.checked ? "แสดงหน้าเว็บ" : "ซ่อนอยู่";
      }
    });

    async function saveMenus(presetMode) {
      const { db } = getState();
      const nextDb = JSON.parse(JSON.stringify(db));
      nextDb.siteSettings = nextDb.siteSettings || {};
      const nextVisible = {};
      MENU_VISIBILITY_ITEMS.forEach((item) => {
        if (presetMode === "showAll") {
          nextVisible[item.key] = true;
        } else if (presetMode === "hideAll") {
          nextVisible[item.key] = false;
        } else {
          const cb = menusForm.querySelector(`input[name="menu_${item.key}"]`);
          nextVisible[item.key] = cb ? cb.checked : true;
        }
      });
      nextDb.siteSettings.visibleMenus = nextVisible;
      try {
        await commitDb(nextDb);
        renderAdminConsole(getState().db);
        if (presetMode === "showAll") showToast("เปิดแสดงทุกเมนูบนหน้าเว็บแล้ว");
        else if (presetMode === "hideAll") showToast("ซ่อนทุกเมนูที่เลือกได้บนหน้าเว็บแล้ว");
        else showToast("บันทึกการแสดงเมนูหน้าเว็บเรียบร้อยแล้ว");
      } catch (err) {
        showToast(err.message || "บันทึกการตั้งค่าเมนูไม่สำเร็จ", "error");
      }
    }

    menusForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      await saveMenus("form");
    });

    const submitBtn = document.getElementById("admin-menus-submit-btn");
    if (submitBtn) {
      submitBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await saveMenus("form");
      });
    }

    const showAllBtn = document.getElementById("admin-menus-show-all-btn");
    if (showAllBtn) {
      showAllBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await saveMenus("showAll");
      });
    }

    const hideAllBtn = document.getElementById("admin-menus-hide-all-btn");
    if (hideAllBtn) {
      hideAllBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await saveMenus("hideAll");
      });
    }
  }

  function bindDirectLicensesFormHandler(getState, commitDb) {
    const licForm = document.getElementById("admin-licenses-form");
    const listEl = document.getElementById("admin-licenses-list");
    if (!licForm || !listEl || licForm.dataset.bound === "1") return;
    licForm.dataset.bound = "1";

    const addBtn = document.getElementById("admin-add-license-row-btn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const row = document.createElement("div");
        row.className = "admin-license-row";
        row.setAttribute("data-license-row", "");
        row.innerHTML = `
          <input type="hidden" data-lic-field="id" value="${escapeHtml(window.TheOneSafetyStorage.generateId("lic"))}">
          <div class="form-group">
            <label>ชื่อใบอนุญาต / มาตรฐาน</label>
            <input type="text" data-lic-field="label" value="" placeholder="เช่น ใบอนุญาตศูนย์ฝึกอบรม จป.">
          </div>
          <div class="form-group">
            <label>เลขที่ใบอนุญาต <span class="req">*</span></label>
            <input type="text" data-lic-field="number" required value="" placeholder="เช่น จป. ...">
          </div>
          <div class="form-group">
            <label>หน่วยงานรับรอง / หมายเหตุ</label>
            <input type="text" data-lic-field="issuer" value="" placeholder="เช่น กรมสวัสดิการและคุ้มครองแรงงาน">
          </div>
          <div class="admin-license-remove-cell">
            <button type="button" class="btn btn-sm btn-danger-outline" data-license-remove>ลบ</button>
          </div>`;
        listEl.appendChild(row);
        const firstInput = row.querySelector('[data-lic-field="label"]');
        if (firstInput) firstInput.focus();
      });
    }

    listEl.addEventListener("click", (e) => {
      const rmBtn = e.target.closest("[data-license-remove]");
      if (!rmBtn) return;
      const row = rmBtn.closest("[data-license-row]");
      if (row) row.remove();
    });

    async function saveLicenses() {
      if (!licForm.reportValidity()) return;
      const { db } = getState();
      const nextDb = JSON.parse(JSON.stringify(db));
      nextDb.siteSettings = nextDb.siteSettings || {};
      const nextLicenses = [];
      listEl.querySelectorAll("[data-license-row]").forEach((row, idx) => {
        const id = (row.querySelector('[data-lic-field="id"]') || {}).value || window.TheOneSafetyStorage.generateId("lic");
        const label = String((row.querySelector('[data-lic-field="label"]') || {}).value || "").trim();
        const number = String((row.querySelector('[data-lic-field="number"]') || {}).value || "").trim();
        const issuer = String((row.querySelector('[data-lic-field="issuer"]') || {}).value || "").trim();
        if (number || label) {
          nextLicenses.push({
            id: id || `lic-${idx + 1}`,
            label: label || `ใบอนุญาตที่ ${nextLicenses.length + 1}`,
            number,
            issuer
          });
        }
      });
      nextDb.siteSettings.licenses = nextLicenses;
      try {
        await commitDb(nextDb);
        renderAdminConsole(getState().db);
        showToast(`บันทึกเลขที่ใบอนุญาต (${nextLicenses.length} รายการ) เรียบร้อยแล้ว`);
      } catch (err) {
        showToast(err.message || "บันทึกเลขที่ใบอนุญาตไม่สำเร็จ", "error");
      }
    }

    licForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      await saveLicenses();
    });

    const submitBtn = document.getElementById("admin-licenses-submit-btn");
    if (submitBtn) {
      submitBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await saveLicenses();
      });
    }
  }

  let savedGetState = null;
  let savedCommitDb = null;

  function renderAdminConsole(db) {
    updateTabCounts(db);
    document.querySelectorAll(".admin-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.adminTab === activeTab);
    });

    const body = document.getElementById("admin-console-body");
    if (activeTab === "courses") body.innerHTML = renderCoursesTab(db);
    else if (activeTab === "gallery") {
      body.innerHTML = renderGalleryTab(db);
      if (savedGetState && savedCommitDb) {
        bindDirectGalleryFormHandler(savedGetState, savedCommitDb);
      }
    }
    else if (activeTab === "schedules") body.innerHTML = renderSchedulesTab(db);
    else if (activeTab === "categories") body.innerHTML = renderCategoriesTab(db);
    else if (activeTab === "projects") body.innerHTML = renderProjectsAdminTab(db);
    else if (activeTab === "contacts") body.innerHTML = renderContactsAdminTab(db);
    else if (activeTab === "laws") body.innerHTML = renderLawsTab(db);
    else if (activeTab === "instructors") body.innerHTML = renderInstructorsTab(db);
    else if (activeTab === "factors") body.innerHTML = renderFactorsTab(db);
    else if (activeTab === "registrations") body.innerHTML = renderRegistrationsTab(db);
    else if (activeTab === "roster") body.innerHTML = renderRosterTab(db);
    else if (activeTab === "members") body.innerHTML = renderMembersTab(db);
    else {
      body.innerHTML = renderSettingsTab(db);
      if (savedGetState && savedCommitDb) {
        bindDirectLicensesFormHandler(savedGetState, savedCommitDb);
        bindDirectMenusFormHandler(savedGetState, savedCommitDb);
      }
    }
  }

  function updateCourseImagePreview(url, statusMsg) {
    const wrap = document.getElementById("edit-course-image-preview-wrap");
    const img = document.getElementById("edit-course-image-preview");
    const statusEl = document.getElementById("edit-course-image-status");
    if (!wrap || !img) return;
    const clean = String(url || "").trim();
    if (!clean) {
      wrap.hidden = true;
      img.removeAttribute("src");
      if (statusEl) statusEl.textContent = "ตัวอย่างรูปภาพที่จะแสดงบนการ์ดหลักสูตร";
      return;
    }
    img.src = clean;
    wrap.hidden = false;
    if (statusEl) {
      statusEl.textContent = statusMsg || "ตัวอย่างรูปภาพที่จะแสดงบนการ์ดหลักสูตร";
    }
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
    const existingImgUrl = course ? (course.imageUrl || "") : "";
    document.getElementById("edit-course-image-url").value = existingImgUrl;
    document.getElementById("edit-course-image-file").value = "";
    updateCourseImagePreview(existingImgUrl);
    document.getElementById("edit-course-active").checked = course ? course.active !== false : true;
    document.getElementById("edit-course-featured").checked = course ? Boolean(course.featured) : false;

    const formats = course ? (course.formats || []) : ["Public", "In-House"];
    document.querySelectorAll('input[name="edit-format"]').forEach((cb) => {
      cb.checked = formats.includes(cb.value);
    });

    openDialog("course-editor-dialog");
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
    savedGetState = getState;
    savedCommitDb = commitDb;
    const consoleDialog = document.getElementById("admin-console-dialog");
    const editorDialog = document.getElementById("course-editor-dialog");
    const body = document.getElementById("admin-console-body");

    document.querySelectorAll(".admin-tab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        activeTab = tabBtn.dataset.adminTab;
        renderAdminConsole(getState().db);
      });
    });

    const courseImageUrlInput = document.getElementById("edit-course-image-url");
    const courseImageFileInput = document.getElementById("edit-course-image-file");
    const courseSubmitBtn = document.getElementById("course-editor-submit-btn");
    const clearCourseImgBtn = document.getElementById("clear-course-image-btn");

    if (courseImageUrlInput) {
      courseImageUrlInput.addEventListener("input", () => {
        updateCourseImagePreview(courseImageUrlInput.value);
      });
    }
    if (clearCourseImgBtn) {
      clearCourseImgBtn.addEventListener("click", () => {
        courseImageUrlInput.value = "";
        courseImageFileInput.value = "";
        updateCourseImagePreview("");
        showToast("ลบรูปภาพออกจากหลักสูตรนี้แล้ว (กดบันทึกเพื่อยืนยัน)");
      });
    }

    if (courseImageFileInput) {
      courseImageFileInput.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const isGas = window.TheOneSafetyStorage.mode === "gas";
        try {
          const resized = await window.TheOneSafetyStorage.resizeImageFile(file, 1200, 0.84);
          updateCourseImagePreview(resized.dataUrl, isGas ? "กำลังอัปโหลดรูปขึ้น Google Drive..." : "เตรียมรูปภาพเรียบร้อยแล้ว");
          if (isGas) {
            if (courseSubmitBtn) {
              courseSubmitBtn.disabled = true;
              courseSubmitBtn.textContent = "กำลังอัปโหลดรูป...";
            }
            const driveUrl = await window.TheOneSafetyStorage.uploadCourseImage(file.name, resized.mimeType, resized.dataUrl);
            courseImageUrlInput.value = driveUrl;
            updateCourseImagePreview(driveUrl, "อัปโหลดขึ้น Google Drive สำเร็จแล้ว");
            showToast("อัปโหลดรูปภาพขึ้น Google Drive เรียบร้อยแล้ว");
          } else {
            courseImageUrlInput.value = resized.dataUrl;
            showToast("แนบรูปภาพเรียบร้อยแล้ว (กดบันทึกข้อมูลหลักสูตรเพื่อยืนยัน)");
          }
        } catch (err) {
          showToast(`แนบรูปภาพไม่สำเร็จ: ${err.message}`, "error");
          updateCourseImagePreview(courseImageUrlInput.value, "อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่");
        } finally {
          if (courseSubmitBtn) {
            courseSubmitBtn.disabled = false;
            courseSubmitBtn.textContent = "บันทึกข้อมูลหลักสูตร";
          }
        }
      });
    }

    document.getElementById("course-editor-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const { db } = getState();
      const existingId = document.getElementById("edit-course-id").value;
      const formats = Array.from(document.querySelectorAll('input[name="edit-format"]:checked')).map((el) => el.value);

      const courseData = {
        id: existingId || window.TheOneSafetyStorage.generateId("crs"),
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
        closeDialog(editorDialog);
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
      } else if (e.target.id === "admin-roster-search") {
        rosterSearchFilter = e.target.value;
        const caret = e.target.selectionStart;
        renderAdminConsole(getState().db);
        const reInput = document.getElementById("admin-roster-search");
        if (reInput) {
          reInput.focus();
          reInput.setSelectionRange(caret, caret);
        }
      } else if (e.target.id === "gal-image-url") {
        const val = e.target.value.trim();
        const wrap = document.getElementById("admin-gallery-preview-wrap");
        if (wrap) {
          wrap.innerHTML = val ? `<img src="${escapeHtml(val)}" alt="ตัวอย่างภาพ">` : `<span>ยังไม่ได้เลือกรูปภาพ</span>`;
        }
      } else if (e.target.id === "set-logo-url") {
        const preview = document.getElementById("set-logo-preview");
        if (preview) preview.src = e.target.value.trim() || "assets/the-one-logo.jpg";
      } else if (e.target.id === "ins-photo-url") {
        updateInstructorPhotoPreview(e.target.value);
      }
    });

    body.addEventListener("change", async (e) => {
      const action = e.target.dataset.adminAction;
      if (e.target.id === "admin-roster-expiry-filter") {
        rosterExpiryFilter = e.target.value;
        renderAdminConsole(getState().db);
        return;
      }
      if (action === "reg-status") {
        const id = e.target.dataset.id;
        const nextDb = JSON.parse(JSON.stringify(getState().db));
        const reg = nextDb.registrations.find((r) => r.id === id);
        if (reg) {
          const prevStatus = reg.status;
          const nextStatus = e.target.value;
          reg.status = nextStatus;

          if (reg.type === "Public" && reg.scheduleId) {
            const sch = nextDb.schedules.find((s) => s.id === reg.scheduleId);
            if (sch) {
              const seats = Math.max(1, Number(reg.seats || 1));
              if (prevStatus !== "cancelled" && nextStatus === "cancelled") {
                sch.seatsLeft = Math.min(Number(sch.capacity || 999), Number(sch.seatsLeft || 0) + seats);
              } else if (prevStatus === "cancelled" && nextStatus !== "cancelled") {
                sch.seatsLeft = Math.max(0, Number(sch.seatsLeft || 0) - seats);
              }
              if (sch.status !== "closed") {
                if (sch.seatsLeft <= 0) sch.status = "full";
                else if (sch.seatsLeft <= 5) sch.status = "almost_full";
                else sch.status = "open";
              }
            }
          }

          try {
            await commitDb(nextDb);
            showToast("อัปเดตสถานะผู้สมัครแล้ว");
          } catch (err) {
            showToast(`อัปเดตสถานะไม่สำเร็จ: ${err.message}`, "error");
          }
        }
      } else if (action === "roster-attendance") {
        const id = e.target.dataset.id;
        const nextDb = JSON.parse(JSON.stringify(getState().db));
        const item = (nextDb.roster || []).find((r) => r.id === id);
        if (item) {
          item.attendance = e.target.value;
          await commitDb(nextDb);
          renderAdminConsole(getState().db);
          showToast("อัปเดตสถานะผู้เข้าอบรมแล้ว");
        }
      } else if (action === "contact-status") {
        const id = e.target.dataset.id;
        const nextDb = JSON.parse(JSON.stringify(getState().db));
        const msg = (nextDb.contactMessages || []).find((m) => m.id === id);
        if (msg) {
          msg.status = e.target.value;
          await commitDb(nextDb);
          showToast("อัปเดตสถานะข้อความติดต่อแล้ว");
        }
      }
      if (e.target.id === "prj-image-file" || e.target.id === "cli-logo-file" || e.target.id === "tes-image-file") {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const targetId = e.target.id === "prj-image-file" ? "prj-image-url" : (e.target.id === "cli-logo-file" ? "cli-logo-url" : "tes-image-url");
        try {
          const isGas = window.TheOneSafetyStorage.mode === "gas";
          const dataUrl = await compressGalleryImageFile(file, isGas);
          const inputEl = document.getElementById(targetId);
          if (inputEl) inputEl.value = dataUrl;
          showToast("เตรียมรูปภาพเรียบร้อยแล้ว (กดบันทึกเพื่อยืนยัน)");
        } catch (err) {
          showToast(`อัปโหลดรูปภาพไม่สำเร็จ: ${err.message}`, "error");
        }
      }
      if (e.target.id === "admin-gallery-file") {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const isGas = window.TheOneSafetyStorage.mode === "gas";
          const dataUrl = await compressGalleryImageFile(file, isGas);
          const urlInput = document.getElementById("gal-image-url");
          const titleInput = document.getElementById("gal-title");
          const wrap = document.getElementById("admin-gallery-preview-wrap");
          if (urlInput) urlInput.value = dataUrl;
          if (wrap) wrap.innerHTML = `<img src="${escapeHtml(dataUrl)}" alt="ตัวอย่างภาพ">`;
          if (titleInput && !titleInput.value.trim()) {
            titleInput.value = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ");
          }
          showToast("เตรียมรูปภาพเรียบร้อยแล้ว กดปุ่มบันทึกเพื่อแสดงบนหน้าเว็บ");
        } catch (err) {
          showToast(`อัปโหลดรูปภาพไม่สำเร็จ: ${err.message}`, "error");
        }
      }
      if (e.target.id === "admin-gallery-multi-file") {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        try {
          const isGas = window.TheOneSafetyStorage.mode === "gas";
          const nextDb = JSON.parse(JSON.stringify(getState().db));
          nextDb.trainingGallery = nextDb.trainingGallery || [];
          let nextOrder = nextDb.trainingGallery.reduce((m, item) => Math.max(m, Number(item.order || 0)), 0) + 1;
          for (let i = 0; i < files.length; i += 1) {
            const file = files[i];
            const dataUrl = await compressGalleryImageFile(file, isGas);
            const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim();
            nextDb.trainingGallery.push({
              id: window.TheOneSafetyStorage.generateId("gal"),
              title: cleanName || `ภาพการอบรม #${nextOrder}`,
              caption: "",
              dateLabel: "",
              location: "",
              courseId: "",
              imageUrl: dataUrl,
              order: nextOrder,
              active: true
            });
            nextOrder += 1;
          }
          await commitDb(nextDb);
          renderAdminConsole(getState().db);
          showToast(`เพิ่มภาพสไลด์ใหม่ ${files.length} ภาพเรียบร้อยแล้ว`);
        } catch (err) {
          showToast(`อัปโหลดหลายภาพไม่สำเร็จ: ${err.message}`, "error");
        } finally {
          e.target.value = "";
        }
      }
      if (e.target.id === "set-logo-file") {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const logoUrlInput = document.getElementById("set-logo-url");
        const logoPreview = document.getElementById("set-logo-preview");
        const logoStatus = document.getElementById("set-logo-status");
        const isGas = window.TheOneSafetyStorage.mode === "gas";
        try {
          const resized = await window.TheOneSafetyStorage.resizeImageFile(file, 640, 0.88);
          if (logoPreview) logoPreview.src = resized.dataUrl;
          if (isGas) {
            if (logoStatus) logoStatus.textContent = "กำลังอัปโหลดโลโก้ขึ้น Google Drive...";
            const driveUrl = await window.TheOneSafetyStorage.uploadCourseImage("logo-" + file.name, resized.mimeType, resized.dataUrl);
            if (logoUrlInput) logoUrlInput.value = driveUrl;
            if (logoPreview) logoPreview.src = driveUrl;
            if (logoStatus) logoStatus.textContent = "อัปโหลดโลโก้ขึ้น Google Drive แล้ว (กดบันทึกการตั้งค่าเพื่อใช้งาน)";
            showToast("อัปโหลดโลโก้ขึ้น Google Drive แล้ว (อย่าลืมกดบันทึกการตั้งค่าเว็บไซต์)");
          } else {
            if (logoUrlInput) logoUrlInput.value = resized.dataUrl;
            if (logoStatus) logoStatus.textContent = "เตรียมโลโก้เรียบร้อยแล้ว (กดบันทึกการตั้งค่าเพื่อใช้งาน)";
            showToast("แนบรูปโลโก้เรียบร้อยแล้ว (กดบันทึกการตั้งค่าเว็บไซต์เพื่อยืนยัน)");
          }
        } catch (err) {
          showToast(`อัปโหลดโลโก้ไม่สำเร็จ: ${err.message}`, "error");
        }
        return;
      }
      if (e.target.id === "ins-photo-file") {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const urlInput = document.getElementById("ins-photo-url");
        const submitBtn = document.getElementById("ins-submit-btn");
        const isGas = window.TheOneSafetyStorage.mode === "gas";
        try {
          const resized = await window.TheOneSafetyStorage.resizeImageFile(file, 800, 0.85);
          updateInstructorPhotoPreview(
            resized.dataUrl,
            isGas ? "กำลังอัปโหลดรูปผู้สอนขึ้น Google Drive..." : "เตรียมรูปผู้สอนเรียบร้อยแล้ว"
          );
          if (isGas) {
            if (submitBtn) {
              submitBtn.disabled = true;
              submitBtn.textContent = "กำลังอัปโหลดรูป...";
            }
            const driveUrl = await window.TheOneSafetyStorage.uploadCourseImage("instructor-" + file.name, resized.mimeType, resized.dataUrl);
            if (urlInput) urlInput.value = driveUrl;
            updateInstructorPhotoPreview(driveUrl, "อัปโหลดขึ้น Google Drive สำเร็จแล้ว");
            showToast("อัปโหลดรูปผู้สอนขึ้น Google Drive เรียบร้อยแล้ว");
          } else {
            if (urlInput) urlInput.value = resized.dataUrl;
            showToast("แนบรูปผู้สอนเรียบร้อยแล้ว (กดบันทึกประวัติผู้สอนเพื่อยืนยัน)");
          }
        } catch (err) {
          showToast(`อัปโหลดรูปผู้สอนไม่สำเร็จ: ${err.message}`, "error");
          updateInstructorPhotoPreview(urlInput ? urlInput.value : "", "อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่");
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = editingInstructorId ? "บันทึกประวัติผู้สอน" : "+ เพิ่มประวัติผู้สอน";
          }
        }
        return;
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
      const repeatableAdders = [
        { attr: "[data-expertise-add]", listId: "admin-expertise-list", build: () => buildExpertiseRowHtml({}) },
        { attr: "[data-svcformat-add]", listId: "admin-svcformats-list", build: () => buildServiceFormatRowHtml({ id: window.TheOneSafetyStorage.generateId("svc") }) },
        { attr: "[data-addsvc-add]", listId: "admin-addsvc-list", build: () => buildAddServiceRowHtml({}) },
        { attr: "[data-adv-add]", listId: "admin-adv-list", build: () => buildServiceAdvantageRowHtml({}) },
        { attr: "[data-process-add]", listId: "admin-process-list", build: (listEl) => buildServiceProcessRowHtml({ step: String(listEl.children.length + 1) }) },
        { attr: "[data-projstat-add]", listId: "admin-projstats-list", build: () => buildProjectStatRowHtml({}) }
      ];
      for (const spec of repeatableAdders) {
        if (e.target.closest(spec.attr)) {
          const listEl = document.getElementById(spec.listId);
          if (listEl) {
            listEl.insertAdjacentHTML("beforeend", spec.build(listEl));
            const last = listEl.lastElementChild;
            const firstInput = last && last.querySelector("input, textarea");
            if (firstInput) firstInput.focus();
          }
          return;
        }
      }
      const genericRmBtn = e.target.closest("[data-row-remove]");
      if (genericRmBtn) {
        const row = genericRmBtn.closest(".admin-license-row, .admin-sub-card");
        if (row) row.remove();
        return;
      }

      if (e.target.closest("[data-stat-add]")) {
        const statsListEl = document.getElementById("admin-stats-list");
        if (statsListEl) {
          const idx = statsListEl.querySelectorAll("[data-stat-row]").length + 1;
          const row = document.createElement("div");
          row.className = "admin-license-row";
          row.setAttribute("data-stat-row", "");
          row.innerHTML = `
            <div class="form-group">
              <label>สถิติ ${idx} (หัวข้อ)</label>
              <input data-stat-field="label" type="text" value="" placeholder="เช่น หลักสูตรมาตรฐาน">
            </div>
            <div class="form-group">
              <label>สถิติ ${idx} (ค่าแสดงผล)</label>
              <input data-stat-field="value" type="text" value="" placeholder="เช่น 30+ หลักสูตร">
            </div>
            <div class="admin-license-remove-cell">
              <button type="button" class="btn btn-sm btn-danger-outline" data-stat-remove>ลบ</button>
            </div>`;
          statsListEl.appendChild(row);
          const first = row.querySelector('[data-stat-field="label"]');
          if (first) first.focus();
        }
        return;
      }
      const statRmBtn = e.target.closest("[data-stat-remove]");
      if (statRmBtn) {
        const row = statRmBtn.closest("[data-stat-row]");
        if (row) row.remove();
        return;
      }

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
        } else if (action === "edit-gallery") {
          editingGalleryId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-gallery") {
          editingGalleryId = null;
          renderAdminConsole(db);
        } else if (action === "toggle-gallery") {
          const nextDb = JSON.parse(JSON.stringify(db));
          const slide = (nextDb.trainingGallery || []).find((g) => g.id === id);
          if (slide) {
            slide.active = slide.active === false;
            await commitDb(nextDb);
            renderAdminConsole(getState().db);
            showToast(slide.active ? "เปิดแสดงภาพในสไลด์แล้ว" : "ซ่อนภาพจากสไลด์แล้ว");
          }
        } else if (action === "delete-gallery") {
          if (!window.confirm("ต้องการลบภาพสไลด์นี้ใช่หรือไม่?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.trainingGallery = (nextDb.trainingGallery || []).filter((g) => g.id !== id);
          await commitDb(nextDb);
          if (editingGalleryId === id) editingGalleryId = null;
          renderAdminConsole(getState().db);
          showToast("ลบภาพสไลด์เรียบร้อยแล้ว");
        } else if (action === "move-gallery-up" || action === "move-gallery-down") {
          const nextDb = JSON.parse(JSON.stringify(db));
          const sorted = (nextDb.trainingGallery || [])
            .slice()
            .sort((a, b) => Number(a.order || 999) - Number(b.order || 999));
          const pos = sorted.findIndex((g) => g.id === id);
          const swapWith = action === "move-gallery-up" ? pos - 1 : pos + 1;
          if (pos >= 0 && swapWith >= 0 && swapWith < sorted.length) {
            const temp = sorted[pos];
            sorted[pos] = sorted[swapWith];
            sorted[swapWith] = temp;
            sorted.forEach((item, index) => {
              item.order = index + 1;
            });
            nextDb.trainingGallery = sorted;
            await commitDb(nextDb);
            renderAdminConsole(getState().db);
          }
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
        } else if (action === "edit-instructor") {
          editingInstructorId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-instructor") {
          editingInstructorId = null;
          renderAdminConsole(db);
        } else if (action === "add-custom-section") {
          const listEl = document.getElementById("ins-custom-sections-list");
          if (!listEl) return;
          const emptyNote = listEl.querySelector(".custom-sections-empty");
          if (emptyNote) emptyNote.remove();
          const presetTitle = String(btn.dataset.preset || "");
          const wrapper = document.createElement("div");
          wrapper.innerHTML = renderCustomSectionRow({ title: presetTitle, content: "" }).trim();
          const newRow = wrapper.firstElementChild;
          if (newRow) {
            listEl.appendChild(newRow);
            const focusTarget = presetTitle
              ? newRow.querySelector('textarea[name="customSectionContent"]')
              : newRow.querySelector('input[name="customSectionTitle"]');
            if (focusTarget) focusTarget.focus();
          }
        } else if (action === "remove-custom-section") {
          const row = btn.closest(".custom-section-row");
          const listEl = document.getElementById("ins-custom-sections-list");
          if (row) row.remove();
          if (listEl && !listEl.querySelector(".custom-section-row")) {
            listEl.innerHTML = `<p class="custom-sections-empty muted-sub">ยังไม่มีหัวข้อเพิ่มเติม กดปุ่มด้านบนเพื่อเพิ่มหัวข้อใหม่ได้ตามต้องการ</p>`;
          }
        } else if (action === "move-custom-section-up") {
          const row = btn.closest(".custom-section-row");
          if (row && row.previousElementSibling && row.previousElementSibling.classList.contains("custom-section-row")) {
            row.parentNode.insertBefore(row, row.previousElementSibling);
          }
        } else if (action === "move-custom-section-down") {
          const row = btn.closest(".custom-section-row");
          if (row && row.nextElementSibling && row.nextElementSibling.classList.contains("custom-section-row")) {
            row.parentNode.insertBefore(row.nextElementSibling, row);
          }
        } else if (action === "clear-instructor-photo") {
          const urlInput = document.getElementById("ins-photo-url");
          const fileInput = document.getElementById("ins-photo-file");
          if (urlInput) urlInput.value = "";
          if (fileInput) fileInput.value = "";
          updateInstructorPhotoPreview("", "ลบรูปผู้สอนออกจากฟอร์มแล้ว (กดบันทึกเพื่อยืนยัน)");
          showToast("ลบรูปผู้สอนออกจากฟอร์มแล้ว (กดบันทึกประวัติผู้สอนเพื่อยืนยัน)");
        } else if (action === "toggle-instructor") {
          const nextDb = JSON.parse(JSON.stringify(db));
          const ins = (nextDb.instructors || []).find((item) => item.id === id);
          if (ins) {
            ins.active = ins.active === false;
            await commitDb(nextDb);
            renderAdminConsole(getState().db);
            showToast(ins.active ? "เปิดแสดงประวัติผู้สอนแล้ว" : "ซ่อนประวัติผู้สอนแล้ว");
          }
        } else if (action === "delete-instructor") {
          if (!window.confirm("ต้องการลบข้อมูลผู้สอนท่านนี้ใช่หรือไม่?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.instructors = (nextDb.instructors || []).filter((item) => item.id !== id);
          await commitDb(nextDb);
          if (editingInstructorId === id) editingInstructorId = null;
          renderAdminConsole(getState().db);
          showToast("ลบข้อมูลผู้สอนแล้ว");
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
        } else if (action === "reg-to-roster") {
          const reg = db.registrations.find((r) => r.id === id);
          if (reg) {
            const sch = reg.scheduleId ? db.schedules.find((s) => s.id === reg.scheduleId) : null;
            editingRosterId = null;
            rosterPrefill = {
              registrationId: reg.id,
              userId: reg.userId || "",
              company: reg.company || "",
              courseId: reg.courseId || "",
              trainingDate: sch ? sch.startDate : "",
              notes: `จากใบสมัคร ${reg.bookingRef || reg.id}`
            };
            activeTab = "roster";
            renderAdminConsole(db);
          }
        } else if (action === "edit-roster") {
          editingRosterId = id;
          rosterPrefill = null;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-roster") {
          editingRosterId = null;
          rosterPrefill = null;
          renderAdminConsole(db);
        } else if (action === "delete-roster") {
          if (!window.confirm("ต้องการลบรายชื่อผู้เข้าอบรมนี้?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.roster = (nextDb.roster || []).filter((r) => r.id !== id);
          await commitDb(nextDb);
          if (editingRosterId === id) editingRosterId = null;
          renderAdminConsole(getState().db);
          showToast("ลบรายชื่อผู้เข้าอบรมแล้ว");
        } else if (action === "export-roster-csv") {
          const header = ["ID", "รหัสพนักงาน", "ชื่อ-นามสกุล", "บริษัท", "เบอร์โทร", "หลักสูตร", "วันที่อบรม", "สถานะ", "เลขที่วุฒิบัตร", "วันที่ออก", "วันหมดอายุ", "หมายเหตุ"];
          const csvCell = (val) => `"${String(val == null ? "" : val).replace(/"/g, '""')}"`;
          const lines = [header.map(csvCell).join(",")];
          (db.roster || []).forEach((r) => {
            lines.push([
              r.id, r.employeeCode, r.fullName, r.company, r.phone,
              r.courseTitle, r.trainingDate, r.attendance, r.certificateNo,
              r.issuedDate, r.expiryDate, r.notes
            ].map(csvCell).join(","));
          });
          downloadFile("the-one-safety-roster.csv", "\uFEFF" + lines.join("\n"), "text/csv;charset=utf-8");
        } else if (action === "edit-reg") {
          editingRegId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-reg") {
          editingRegId = null;
          renderAdminConsole(db);
        } else if (action === "delete-reg") {
          if (!window.confirm("ลบรายการลงทะเบียนนี้?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.registrations = nextDb.registrations.filter((r) => r.id !== id);
          await commitDb(nextDb);
          if (editingRegId === id) editingRegId = null;
          renderAdminConsole(getState().db);
          showToast("ลบรายการลงทะเบียนแล้ว");
        } else if (action === "edit-member") {
          editingMemberId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-member") {
          editingMemberId = null;
          renderAdminConsole(db);
        } else if (action === "delete-member") {
          if (!window.confirm("ต้องการลบบัญชีสมาชิกนี้ใช่หรือไม่?")) return;
          const updatedDb = await window.TheOneSafetyStorage.deleteMember(db, id);
          await commitDb(updatedDb, true);
          if (editingMemberId === id) editingMemberId = null;
          renderAdminConsole(getState().db);
          showToast("ลบบัญชีสมาชิกแล้ว");
        } else if (action === "edit-assessment") {
          editingAssessmentId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-assessment") {
          editingAssessmentId = null;
          renderAdminConsole(db);
        } else if (action === "delete-assessment") {
          if (!window.confirm("ต้องการลบประวัติผลประเมินโรงงานนี้?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.assessments = (nextDb.assessments || []).filter((a) => a.id !== id);
          await commitDb(nextDb);
          if (editingAssessmentId === id) editingAssessmentId = null;
          renderAdminConsole(getState().db);
          showToast("ลบประวัติผลประเมินแล้ว");
        } else if (action === "reset-logo") {
          const logoUrlInput = document.getElementById("set-logo-url");
          const logoPreview = document.getElementById("set-logo-preview");
          const logoFile = document.getElementById("set-logo-file");
          if (logoUrlInput) logoUrlInput.value = "assets/the-one-logo.jpg";
          if (logoPreview) logoPreview.src = "assets/the-one-logo.jpg?v=20261226c";
          if (logoFile) logoFile.value = "";
          showToast("รีเซ็ตเป็นโลโก้เริ่มต้นแล้ว (กดบันทึกการตั้งค่าเว็บไซต์เพื่อยืนยัน)");
        } else if (action === "export-reg-csv") {
          const header = ["ID", "รหัสอ้างอิง", "วันที่ส่ง", "รูปแบบ", "หลักสูตร", "รอบอบรม", "จำนวนท่าน", "ชื่อผู้ติดต่อ", "บริษัท", "เบอร์โทร", "อีเมล", "หมายเหตุ", "สถานะ"];
          const csvCell = (val) => `"${String(val == null ? "" : val).replace(/"/g, '""')}"`;
          const lines = [header.map(csvCell).join(",")];
          db.registrations.forEach((r) => {
            lines.push([
              r.id, r.bookingRef || "", r.createdAt, r.type, r.courseTitle, r.scheduleLabel,
              r.seats, r.fullName, r.company, r.phone, r.email, r.notes,
              REG_STATUS_LABELS[r.status] || r.status
            ].map(csvCell).join(","));
          });
          downloadFile("the-one-safety-registrations.csv", "\uFEFF" + lines.join("\n"), "text/csv;charset=utf-8");
        } else if (action === "sync-to-gas") {
          if (!window.TheOneSafetyStorage.getGasUrl()) {
            showToast("กรุณากรอกและบันทึก Google Apps Script Web App URL ก่อน", "error");
            return;
          }
          await window.TheOneSafetyStorage.syncToGas(db);
          showToast("ซิงก์ข้อมูลทั้งหมดขึ้น Google Sheets เรียบร้อยแล้ว");
        } else if (action === "check-gas-status") {
          if (window.TheOneSafetyStorage.mode !== "gas") {
            showToast("กรุณาเชื่อมต่อ Google Apps Script Web App URL ให้สำเร็จก่อน", "error");
            return;
          }
          const st = await window.TheOneSafetyStorage.getGasSchemaStatus();
          const box = document.getElementById("gas-status-box");
          if (box) {
            const countChips = Object.keys(st.counts || {})
              .map((k) => `<span class="badge">${escapeHtml(k)}: ${Number(st.counts[k])}</span>`)
              .join(" ");
            box.innerHTML = `
              <div class="helper-box" style="margin-top:0.5rem">
                <strong>เชื่อมต่อไฟล์:</strong> ${escapeHtml(st.spreadsheetName || "Google Sheet")}
                ${st.spreadsheetUrl ? `(<a href="${escapeHtml(st.spreadsheetUrl)}" target="_blank" rel="noopener">เปิดชีท</a>)` : ""}<br>
                <div style="display:flex;flex-wrap:wrap;gap:0.35rem;margin-top:0.45rem">${countChips}</div>
                ${(st.missingSheets && st.missingSheets.length) ? `<p class="form-error" style="margin:0.45rem 0 0">แท็บที่ยังไม่มี (กรุณารัน setupDatabase ใน Apps Script): ${escapeHtml(st.missingSheets.join(", "))}</p>` : ""}
              </div>`;
          }
          showToast("ตรวจสอบสถานะ Google Sheets เรียบร้อยแล้ว");
        } else if (action === "test-gas-notify") {
          const res = await window.TheOneSafetyStorage.testGasNotification();
          const r = res.results || {};
          const sent = [];
          if (r.adminEmail) sent.push("Email ทีมงาน");
          if (r.telegram) sent.push("Telegram");
          if (r.line) sent.push("LINE");
          showToast(sent.length ? `ส่งแจ้งเตือนทดสอบสำเร็จ: ${sent.join(", ")}` : "ยังไม่ได้ตั้งค่าช่องทางแจ้งเตือน หรือส่งไม่สำเร็จ", sent.length ? "success" : "error");
        } else if (action === "copy-gas-config") {
          const gasUrl = window.TheOneSafetyStorage.getGasUrl();
          if (!gasUrl) {
            showToast("กรุณากรอก Google Apps Script Web App URL ก่อน", "error");
            return;
          }
          const snippet = `window.TheOneSafetyConfig = {\n  GAS_WEB_APP_URL: "${gasUrl}"\n};`;
          await navigator.clipboard.writeText(snippet);
          showToast("คัดลอกโค้ดสำหรับวางใน public/js/config.js แล้ว");
        } else if (action === "export-json") {
          downloadFile("the-one-safety-backup.json", JSON.stringify(db, null, 2), "application/json;charset=utf-8");
        } else if (action === "reset-default") {
          if (!window.confirm("รีเซ็ตข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้น?")) return;
          const resetDb = await window.TheOneSafetyStorage.resetToDefault();
          await commitDb(resetDb, true);
          renderAdminConsole(getState().db);
          showToast("รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้นแล้ว");
        } else if (action === "edit-project") {
          editingProjectId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-project") {
          editingProjectId = null;
          renderAdminConsole(db);
        } else if (action === "toggle-project") {
          const nextDb = JSON.parse(JSON.stringify(db));
          const p = (nextDb.projects || []).find((item) => item.id === id);
          if (p) {
            p.active = p.active === false;
            await commitDb(nextDb);
            renderAdminConsole(getState().db);
            showToast(p.active ? "เปิดแสดงผลงานแล้ว" : "ซ่อนผลงานแล้ว");
          }
        } else if (action === "delete-project") {
          if (!window.confirm("ลบผลงานนี้?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.projects = (nextDb.projects || []).filter((p) => p.id !== id);
          await commitDb(nextDb);
          if (editingProjectId === id) editingProjectId = null;
          renderAdminConsole(getState().db);
          showToast("ลบผลงานเรียบร้อยแล้ว");
        } else if (action === "edit-client") {
          editingClientId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-client") {
          editingClientId = null;
          renderAdminConsole(db);
        } else if (action === "delete-client") {
          if (!window.confirm("ลบข้อมูลลูกค้านี้?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.clients = (nextDb.clients || []).filter((c) => c.id !== id);
          await commitDb(nextDb);
          if (editingClientId === id) editingClientId = null;
          renderAdminConsole(getState().db);
          showToast("ลบข้อมูลลูกค้าแล้ว");
        } else if (action === "edit-testimonial") {
          editingTestimonialId = id;
          renderAdminConsole(db);
        } else if (action === "cancel-edit-testimonial") {
          editingTestimonialId = null;
          renderAdminConsole(db);
        } else if (action === "delete-testimonial") {
          if (!window.confirm("ลบเสียงจากลูกค้ารายการนี้?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.testimonials = (nextDb.testimonials || []).filter((tItem) => tItem.id !== id);
          await commitDb(nextDb);
          if (editingTestimonialId === id) editingTestimonialId = null;
          renderAdminConsole(getState().db);
          showToast("ลบคำนิยมแล้ว");
        } else if (action === "delete-contact") {
          if (!window.confirm("ลบข้อความติดต่อนี้?")) return;
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.contactMessages = (nextDb.contactMessages || []).filter((m) => m.id !== id);
          await commitDb(nextDb);
          renderAdminConsole(getState().db);
          showToast("ลบข้อความติดต่อแล้ว");
        } else if (action === "export-contacts-csv") {
          const header = ["ID", "วันที่ส่ง", "ผู้ติดต่อ", "บริษัท", "เบอร์โทร", "อีเมล", "หลักสูตรที่สนใจ", "ข้อความ", "สถานะ"];
          const csvCell = (val) => `"${String(val == null ? "" : val).replace(/"/g, '""')}"`;
          const lines = [header.map(csvCell).join(",")];
          (db.contactMessages || []).forEach((m) => {
            lines.push([m.id, m.createdAt, m.fullName, m.company, m.phone, m.email, m.courseTitle, m.message, CONTACT_STATUS_LABELS[m.status] || m.status].map(csvCell).join(","));
          });
          downloadFile("the-one-safety-contacts.csv", "\uFEFF" + lines.join("\n"), "text/csv;charset=utf-8");
        }
      } catch (err) {
        showToast(`ดำเนินการไม่สำเร็จ: ${err.message}`, "error");
      }
    });

    body.addEventListener("submit", async (e) => {
      if (e.target.id === "admin-gallery-form" || e.target.id === "admin-licenses-form" || e.target.id === "admin-menus-form") {
        return;
      }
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
            id: existingId || window.TheOneSafetyStorage.generateId("sch"),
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
            id: existingId || window.TheOneSafetyStorage.generateId("cat"),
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
          s.companyFullNameTh = String(fd.get("companyFullNameTh") || "").trim();
          s.companyFullNameEn = String(fd.get("companyFullNameEn") || "").trim();
          s.heroSloganTh = String(fd.get("heroSloganTh") || "").trim();
          s.heroSloganEn = String(fd.get("heroSloganEn") || "").trim();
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
          s.lineUrl = String(fd.get("lineUrl") || "").trim();
          s.lineQrUrl = String(fd.get("lineQrUrl") || "").trim();
          s.facebookUrl = String(fd.get("facebookUrl") || "").trim();
          s.facebookLabel = String(fd.get("facebookLabel") || "ติดตามเพจ Facebook").trim();
          s.youtubeUrl = String(fd.get("youtubeUrl") || "").trim();
          s.mapUrl = String(fd.get("mapUrl") || "").trim();
          s.officeHoursWeekday = String(fd.get("officeHoursWeekday") || "").trim();
          s.officeHoursWeekend = String(fd.get("officeHoursWeekend") || "").trim();
          s.contactHoursImageUrl = String(fd.get("contactHoursImageUrl") || "assets/office-building.jpg").trim();
          s.aboutWhoImageUrl = String(fd.get("aboutWhoImageUrl") || "assets/training-classroom.jpg").trim();
          s.aboutCertImageUrl = String(fd.get("aboutCertImageUrl") || "assets/iso-certificate.jpg").trim();
          s.homeProjectsHighlights = String(fd.get("homeProjectsHighlights") || "").split("\n").map((x) => x.trim()).filter(Boolean);
          s.aboutWhoWeAre = String(fd.get("aboutWhoWeAre") || "").trim();
          s.aboutVision = String(fd.get("aboutVision") || "").trim();
          s.aboutMission = String(fd.get("aboutMission") || "").split("\n").map((x) => x.trim()).filter(Boolean);
          s.aboutWhyChooseUs = String(fd.get("aboutWhyChooseUs") || "").split("\n").map((x) => x.trim()).filter(Boolean);
          s.aboutCertifications = String(fd.get("aboutCertifications") || "").split("\n").map((x) => x.trim()).filter(Boolean);

          const valOf = (rootEl, sel) => String((rootEl.querySelector(sel) || {}).value || "").trim();
          s.aboutExpertise = Array.from(e.target.querySelectorAll("[data-expertise-row]"))
            .map((row) => ({ icon: valOf(row, '[data-exp-field="icon"]') || "shield", title: valOf(row, '[data-exp-field="title"]'), subtitle: valOf(row, '[data-exp-field="subtitle"]') }))
            .filter((x) => x.title || x.subtitle);
          s.serviceFormats = Array.from(e.target.querySelectorAll("[data-svcformat-row]"))
            .map((row, idx) => ({
              id: valOf(row, '[data-sf-field="id"]') || `svc-${idx + 1}`,
              icon: valOf(row, '[data-sf-field="icon"]') || "public",
              title: valOf(row, '[data-sf-field="title"]'),
              subtitle: valOf(row, '[data-sf-field="subtitle"]'),
              imageUrl: valOf(row, '[data-sf-field="imageUrl"]') || "assets/training-classroom.jpg",
              bullets: valOf(row, '[data-sf-field="bullets"]').split("\n").map((b) => b.trim()).filter(Boolean),
              ctaText: valOf(row, '[data-sf-field="ctaText"]') || "ดูรายละเอียด",
              targetView: valOf(row, '[data-sf-field="targetView"]') || "schedule"
            }))
            .filter((x) => x.title);
          s.additionalServices = Array.from(e.target.querySelectorAll("[data-addsvc-row]"))
            .map((row) => ({ icon: valOf(row, '[data-addsvc-field="icon"]') || "clipboard", text: valOf(row, '[data-addsvc-field="text"]') }))
            .filter((x) => x.text);
          s.serviceAdvantages = Array.from(e.target.querySelectorAll("[data-adv-row]"))
            .map((row) => ({ icon: valOf(row, '[data-adv-field="icon"]') || "shield", title: valOf(row, '[data-adv-field="title"]'), subtitle: valOf(row, '[data-adv-field="subtitle"]') }))
            .filter((x) => x.title || x.subtitle);
          s.serviceProcess = Array.from(e.target.querySelectorAll("[data-process-row]"))
            .map((row, idx) => ({ step: valOf(row, '[data-proc-field="step"]') || String(idx + 1), title: valOf(row, '[data-proc-field="title"]'), subtitle: valOf(row, '[data-proc-field="subtitle"]') }))
            .filter((x) => x.title);
          s.projectStats = Array.from(e.target.querySelectorAll("[data-projstat-row]"))
            .map((row) => ({ icon: valOf(row, '[data-ps-field="icon"]') || "courses", value: valOf(row, '[data-ps-field="value"]'), label: valOf(row, '[data-ps-field="label"]') }))
            .filter((x) => x.value || x.label);
          s.pageBanners = Object.assign({}, s.pageBanners || {});
          e.target.querySelectorAll("[data-banner-key]").forEach((box) => {
            const key = box.dataset.bannerKey;
            if (!key) return;
            s.pageBanners[key] = {
              titleTh: valOf(box, '[data-banner-field="titleTh"]'),
              titleEn: valOf(box, '[data-banner-field="titleEn"]'),
              subtitle: valOf(box, '[data-banner-field="subtitle"]'),
              imageUrl: valOf(box, '[data-banner-field="imageUrl"]') || "assets/training-classroom.jpg"
            };
          });
          s.floatingLogoEnabled = fd.get("floatingLogoEnabled") === "on";
          s.taxBenefitNote = String(fd.get("taxBenefitNote") || "").trim();
          s.address = String(fd.get("address") || "").trim();
          s.notifyEmail = String(fd.get("notifyEmail") || "").trim();
          s.sendCustomerEmail = fd.get("sendCustomerEmail") === "on";
          s.notifyTelegramToken = String(fd.get("notifyTelegramToken") || "").trim();
          s.notifyTelegramChatId = String(fd.get("notifyTelegramChatId") || "").trim();
          s.notifyLineToken = String(fd.get("notifyLineToken") || "").trim();
          s.notifyLineTargetId = String(fd.get("notifyLineTargetId") || "").trim();
          const nextStats = [];
          e.target.querySelectorAll("[data-stat-row]").forEach((row) => {
            const label = String((row.querySelector('[data-stat-field="label"]') || {}).value || "").trim();
            const value = String((row.querySelector('[data-stat-field="value"]') || {}).value || "").trim();
            if (label || value) {
              nextStats.push({ label, value });
            }
          });
          s.stats = nextStats;
          await commitDb(nextDb);
          renderAdminConsole(getState().db);
          showToast("อัปเดตข้อมูลหน้าเว็บไซต์เรียบร้อยแล้ว");
        } else if (e.target.id === "admin-reg-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const courseId = String(fd.get("courseId") || "");
          const scheduleId = String(fd.get("scheduleId") || "");
          const course = db.courses.find((c) => c.id === courseId);
          const sch = scheduleId ? db.schedules.find((s) => s.id === scheduleId) : null;
          const prevReg = existingId ? db.registrations.find((r) => r.id === existingId) : null;
          const item = {
            id: existingId || window.TheOneSafetyStorage.generateId("reg"),
            bookingRef: (prevReg && prevReg.bookingRef) || `ONE-${Math.floor(100000 + Math.random() * 900000)}`,
            userId: (prevReg && prevReg.userId) || "",
            createdAt: (prevReg && prevReg.createdAt) || new Date().toISOString(),
            type: String(fd.get("type") || "Public"),
            courseId,
            courseTitle: course ? course.title : "",
            scheduleId,
            scheduleLabel: sch ? `${formatThaiDateRange(sch.startDate, sch.endDate)} (${sch.province})` : (prevReg ? prevReg.scheduleLabel : "-"),
            fullName: String(fd.get("fullName") || "").trim(),
            company: String(fd.get("company") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
            email: String(fd.get("email") || "").trim(),
            seats: Math.max(1, Number(fd.get("seats") || 1)),
            notes: String(fd.get("notes") || "").trim(),
            status: String(fd.get("status") || "pending")
          };
          const nextDb = JSON.parse(JSON.stringify(db));
          const idx = nextDb.registrations.findIndex((r) => r.id === item.id);
          if (idx >= 0) nextDb.registrations[idx] = item;
          else nextDb.registrations.unshift(item);
          await commitDb(nextDb);
          editingRegId = null;
          renderAdminConsole(getState().db);
          showToast(existingId ? "อัปเดตรายการลงทะเบียนแล้ว" : "เพิ่มรายการลงทะเบียนเรียบร้อยแล้ว");
        } else if (e.target.id === "admin-member-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const email = String(fd.get("email") || "").trim().toLowerCase();
          const rawPw = String(fd.get("password") || "");
          if ((db.members || []).some((m) => m.id !== existingId && String(m.email || "").toLowerCase() === email)) {
            showToast("อีเมลนี้มีอยู่ในระบบแล้ว", "error");
            return;
          }
          if (!existingId && rawPw.length < 6) {
            showToast("รหัสผ่านเริ่มต้นต้องมีอย่างน้อย 6 ตัวอักษร", "error");
            return;
          }
          if (existingId && rawPw && rawPw.length < 6) {
            showToast("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร", "error");
            return;
          }
          const prevMem = existingId ? (db.members || []).find((m) => m.id === existingId) : null;
          let passwordHash = prevMem ? prevMem.passwordHash : "";
          if (rawPw.length >= 6 && window.TheOneSafetyStorage.mode !== "gas") {
            passwordHash = await window.TheOneSafetyStorage.hashPassword(rawPw);
          }
          const item = {
            id: existingId || window.TheOneSafetyStorage.generateId("usr"),
            email,
            phone: String(fd.get("phone") || "").trim(),
            fullName: String(fd.get("fullName") || "").trim(),
            company: String(fd.get("company") || "").trim(),
            role: "member",
            createdAt: (prevMem && prevMem.createdAt) || new Date().toISOString()
          };
          if (passwordHash) item.passwordHash = passwordHash;
          if (rawPw.length >= 6) item.newPassword = rawPw;

          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.members = nextDb.members || [];
          const idx = nextDb.members.findIndex((m) => m.id === item.id);
          if (idx >= 0) nextDb.members[idx] = item;
          else nextDb.members.unshift(item);
          await commitDb(nextDb);
          editingMemberId = null;
          renderAdminConsole(getState().db);
          showToast(existingId ? "บันทึกข้อมูลสมาชิกแล้ว" : "เพิ่มสมาชิกใหม่เรียบร้อยแล้ว");
        } else if (e.target.id === "admin-assessment-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const prevAsm = existingId ? (db.assessments || []).find((a) => a.id === existingId) : null;
          const item = {
            id: existingId || window.TheOneSafetyStorage.generateId("asm"),
            userId: (prevAsm && prevAsm.userId) || "",
            company: String(fd.get("company") || "").trim(),
            fullName: String(fd.get("fullName") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
            businessType: String(fd.get("businessType") || "2"),
            headcount: Math.max(1, Number(fd.get("headcount") || 30)),
            selectedFactorIds: (prevAsm && (prevAsm.selectedFactorIds || prevAsm.selectedFactorIds_json)) || [],
            lawsSummary: String(fd.get("lawsSummary") || "").trim(),
            coursesSummary: String(fd.get("coursesSummary") || "").trim(),
            createdAt: (prevAsm && prevAsm.createdAt) || new Date().toISOString()
          };
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.assessments = nextDb.assessments || [];
          const idx = nextDb.assessments.findIndex((a) => a.id === item.id);
          if (idx >= 0) nextDb.assessments[idx] = item;
          else nextDb.assessments.unshift(item);
          await commitDb(nextDb);
          editingAssessmentId = null;
          renderAdminConsole(getState().db);
          showToast(existingId ? "บันทึกผลประเมินเรียบร้อยแล้ว" : "เพิ่มบันทึกผลประเมินแล้ว");
        } else if (e.target.id === "admin-password-form") {
          const fd = new FormData(e.target);
          const currentPw = String(fd.get("currentPassword") || "");
          const newPw = String(fd.get("newPassword") || "");
          const updatedDb = await window.TheOneSafetyStorage.changeAdminPassword(db, currentPw, newPw);
          await commitDb(updatedDb, true);
          e.target.reset();
          showToast("เปลี่ยนรหัสผ่าน Admin เรียบร้อยแล้ว");
        } else if (e.target.id === "admin-roster-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const courseId = String(fd.get("courseId") || "");
          const course = db.courses.find((c) => c.id === courseId);
          const existingItem = existingId ? (db.roster || []).find((r) => r.id === existingId) : null;
          const item = {
            id: existingId || window.TheOneSafetyStorage.generateId("rst"),
            registrationId: String(fd.get("registrationId") || ""),
            userId: String(fd.get("userId") || ""),
            company: String(fd.get("company") || "").trim(),
            employeeCode: String(fd.get("employeeCode") || "").trim(),
            fullName: String(fd.get("fullName") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
            email: existingItem ? (existingItem.email || "") : "",
            courseId,
            courseTitle: course ? course.title : "",
            scheduleId: "",
            trainingDate: String(fd.get("trainingDate") || ""),
            attendance: String(fd.get("attendance") || "registered"),
            certificateNo: String(fd.get("certificateNo") || "").trim(),
            issuedDate: String(fd.get("issuedDate") || ""),
            expiryDate: String(fd.get("expiryDate") || ""),
            notes: String(fd.get("notes") || "").trim()
          };
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.roster = nextDb.roster || [];
          const idx = nextDb.roster.findIndex((r) => r.id === item.id);
          if (idx >= 0) nextDb.roster[idx] = item;
          else nextDb.roster.unshift(item);
          await commitDb(nextDb);
          editingRosterId = null;
          rosterPrefill = null;
          renderAdminConsole(getState().db);
          showToast("บันทึกข้อมูลผู้เข้าอบรมเรียบร้อยแล้ว");
        } else if (e.target.id === "admin-law-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const courseIds = Array.from(e.target.querySelectorAll('input[name="lawCourseIds"]:checked')).map((el) => el.value);
          const item = {
            id: existingId || window.TheOneSafetyStorage.generateId("law"),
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
        } else if (e.target.id === "admin-instructor-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const courseIds = Array.from(e.target.querySelectorAll('input[name="insCourseIds"]:checked')).map((el) => el.value);
          const customSections = Array.from(e.target.querySelectorAll(".custom-section-row"))
            .map((row) => ({
              title: String((row.querySelector('input[name="customSectionTitle"]') || {}).value || "").trim(),
              content: String((row.querySelector('textarea[name="customSectionContent"]') || {}).value || "").trim()
            }))
            .filter((s) => s.title || s.content);
          const item = {
            id: existingId || window.TheOneSafetyStorage.generateId("ins"),
            name: String(fd.get("name") || "").trim(),
            title: String(fd.get("title") || "").trim(),
            specialty: String(fd.get("specialty") || "").trim(),
            licenseNo: String(fd.get("licenseNo") || "").trim(),
            experienceYears: Math.max(0, Number(fd.get("experienceYears") || 0)),
            order: Math.max(1, Number(fd.get("order") || 1)),
            bio: String(fd.get("bio") || "").trim(),
            certifications: String(fd.get("certifications") || "").split("\n").map((s) => s.trim()).filter(Boolean),
            courseIds,
            customSections,
            photoUrl: String(fd.get("photoUrl") || "").trim(),
            active: fd.get("active") === "on"
          };
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.instructors = nextDb.instructors || [];
          const idx = nextDb.instructors.findIndex((i) => i.id === item.id);
          if (idx >= 0) nextDb.instructors[idx] = item;
          else nextDb.instructors.push(item);
          nextDb.instructors.sort((a, b) => Number(a.order || 999) - Number(b.order || 999));
          await commitDb(nextDb);
          editingInstructorId = null;
          renderAdminConsole(getState().db);
          showToast(existingId ? "อัปเดตประวัติผู้สอนเรียบร้อยแล้ว" : "เพิ่มประวัติผู้สอนใหม่เรียบร้อยแล้ว");
        } else if (e.target.id === "admin-project-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.projects = nextDb.projects || [];
          const item = {
            id: existingId || window.TheOneSafetyStorage.generateId("prj"),
            title: String(fd.get("title") || "").trim(),
            category: String(fd.get("category") || "").trim(),
            location: String(fd.get("location") || "").trim(),
            dateLabel: String(fd.get("dateLabel") || "").trim(),
            courseId: "",
            imageUrl: String(fd.get("imageUrl") || "assets/training-classroom.jpg").trim(),
            order: Math.max(1, Number(fd.get("order") || 1)),
            active: fd.get("active") === "on"
          };
          const idx = nextDb.projects.findIndex((p) => p.id === item.id);
          if (idx >= 0) nextDb.projects[idx] = item;
          else nextDb.projects.push(item);
          await commitDb(nextDb);
          editingProjectId = null;
          renderAdminConsole(getState().db);
          showToast(existingId ? "อัปเดตผลงานเรียบร้อยแล้ว" : "เพิ่มผลงานใหม่เรียบร้อยแล้ว");
        } else if (e.target.id === "admin-client-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.clients = nextDb.clients || [];
          const item = {
            id: existingId || window.TheOneSafetyStorage.generateId("cli"),
            name: String(fd.get("name") || "").trim(),
            sector: String(fd.get("sector") || "").trim(),
            logoUrl: String(fd.get("logoUrl") || "").trim(),
            order: Math.max(1, Number(fd.get("order") || 1)),
            active: fd.get("active") === "on"
          };
          const idx = nextDb.clients.findIndex((c) => c.id === item.id);
          if (idx >= 0) nextDb.clients[idx] = item;
          else nextDb.clients.push(item);
          await commitDb(nextDb);
          editingClientId = null;
          renderAdminConsole(getState().db);
          showToast(existingId ? "อัปเดตข้อมูลลูกค้าแล้ว" : "เพิ่มข้อมูลลูกค้าใหม่แล้ว");
        } else if (e.target.id === "admin-testimonial-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const nextDb = JSON.parse(JSON.stringify(db));
          nextDb.testimonials = nextDb.testimonials || [];
          const item = {
            id: existingId || window.TheOneSafetyStorage.generateId("tes"),
            quote: String(fd.get("quote") || "").trim(),
            authorRole: String(fd.get("authorRole") || "").trim(),
            companyType: String(fd.get("companyType") || "").trim(),
            rating: Math.min(5, Math.max(1, Number(fd.get("rating") || 5))),
            imageUrl: String(fd.get("imageUrl") || "assets/training-classroom.jpg").trim(),
            order: Math.max(1, Number(fd.get("order") || 1)),
            active: fd.get("active") === "on"
          };
          const idx = nextDb.testimonials.findIndex((tItem) => tItem.id === item.id);
          if (idx >= 0) nextDb.testimonials[idx] = item;
          else nextDb.testimonials.push(item);
          await commitDb(nextDb);
          editingTestimonialId = null;
          renderAdminConsole(getState().db);
          showToast(existingId ? "อัปเดตรีวิวลูกค้าแล้ว" : "เพิ่มรีวิวลูกค้าใหม่แล้ว");
        } else if (e.target.id === "admin-factor-form") {
          const fd = new FormData(e.target);
          const existingId = String(fd.get("id") || "");
          const lawIds = Array.from(e.target.querySelectorAll('input[name="facLawIds"]:checked')).map((el) => el.value);
          const courseIds = Array.from(e.target.querySelectorAll('input[name="facCourseIds"]:checked')).map((el) => el.value);
          const item = {
            id: existingId || window.TheOneSafetyStorage.generateId("fac"),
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
          window.TheOneSafetyStorage.setGasUrl(url);
          const reloaded = await window.TheOneSafetyStorage.load();
          await commitDb(reloaded, true);
          renderAdminConsole(getState().db);
          if (url && window.TheOneSafetyStorage.mode !== "gas") {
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

  window.TheOneSafetyAdmin = {
    openConsole(db, tabName) {
      if (tabName) activeTab = tabName;
      renderAdminConsole(db);
      openDialog("admin-console-dialog");
    },
    openInstructorEditor(db, instructorId) {
      activeTab = "instructors";
      editingInstructorId = instructorId || null;
      renderAdminConsole(db);
      openDialog("admin-console-dialog");
    },
    openCourseEditor,
    initAdminHandlers
  };
})();
