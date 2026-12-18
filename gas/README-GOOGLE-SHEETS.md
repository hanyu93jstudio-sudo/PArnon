# คู่มือเชื่อมต่อ Google Sheets เป็น Database (Google Apps Script)

## ขั้นตอนการตั้งค่า Google Sheets + Apps Script

1. เปิด [Google Sheets](https://sheets.google.com) และสร้างไฟล์ Spreadsheet ใหม่ (เช่น `The One safety Database`)
2. ไปที่เมนู **Extensions > Apps Script**
3. ลบโค้ดตัวอย่างเดิมออก แล้วนำโค้ดทั้งหมดจากไฟล์ [Code.gs](file:///c:/Users/piranadaa/Desktop/Jeed/Safety/gas/Code.gs) ไปวางและกด **Save**
4. ด้านบนของ Apps Script Editor เลือกฟังก์ชัน **`setupDatabase`** แล้วกด **Run**
   - ครั้งแรก Google จะให้กด Review permissions เพื่ออนุญาตให้สคริปต์เข้าถึง Google Sheets, Google Drive (สำหรับอัปโหลดรูปหลักสูตรเข้าโฟลเดอร์ `The One safety Course Images`) และส่งอีเมลแจ้งเตือน (`MailApp`)
   - สคริปต์จะสร้างแท็บทั้ง 12 แท็บให้อัตโนมัติ (หรืออัปเกรดคอลัมน์ให้อัตโนมัติหากเคยสร้างไว้แล้ว): `Users`, `Sessions`, `Categories`, `Courses`, `Schedules`, `SafetyLaws`, `ComplianceFactors`, `Assessments`, `Registrations`, `TrainingRoster`, `Instructors`, `SiteSettings` พร้อมบัญชี Admin เริ่มต้น (`admin` / `admin123`)
5. กด **Deploy > New deployment**
   - **Select type:** `Web app`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   - กด **Deploy** แล้วคัดลอก **Web app URL** (`https://script.google.com/macros/s/.../exec`)
6. นำ URL ที่ได้ไปวางในไฟล์ [public/js/config.js](file:///c:/Users/piranadaa/Desktop/Jeed/Safety/public/js/config.js) ในช่อง `GAS_WEB_APP_URL` (เพื่อให้ผู้เข้าชมทุกคนเชื่อมต่อ Google Sheets ได้อัตโนมัติ)
   - เมื่อตั้งค่าแล้ว สามารถเปิดเว็บจาก `public/index.html`, `start.bat` หรืออัปโหลดโฟลเดอร์ `public/` ขึ้น Hosting ฟรี (เช่น GitHub Pages / Netlify / Cloudflare Pages) ได้ทันที
   - เข้าสู่ระบบ Admin แล้วกดปุ่ม **"ซิงก์ข้อมูลทั้งหมดขึ้น Google Sheets"** ในแท็บตั้งค่า (ครั้งแรกครั้งเดียว) เพื่อส่งหลักสูตร 16 หลักสูตร กฎหมาย 9 ฉบับ เกณฑ์ประเมิน 9 ข้อ และข้อมูลตัวอย่าง Roster ขึ้นชีทให้ครบ และสามารถกด **"ตรวจสอบสถานะชีท (11 แท็บ)"** และ **"ทดสอบส่งแจ้งเตือน"** ได้จากหน้าเดียวกัน

## หมายเหตุความปลอดภัย
- ห้ามเปิดแชร์ไฟล์ Google Sheets เป็นสาธารณะ (Public Edit) ให้ตั้งสิทธิ์ชีทเป็น **Private** เฉพาะเจ้าของและทีมงาน
- การสมัครสมาชิก ล็อกอิน และสิทธิ์ Admin ถูกตรวจสอบผ่าน **Session Token** ในฝั่ง Apps Script (`Code.gs`) ทั้งหมด
