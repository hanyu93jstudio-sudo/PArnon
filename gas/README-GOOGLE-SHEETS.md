# คู่มือเชื่อมต่อ Google Sheets เป็น Database (Google Apps Script)

## ขั้นตอนการตั้งค่า Google Sheets + Apps Script

1. เปิด [Google Sheets](https://sheets.google.com) และสร้างไฟล์ Spreadsheet ใหม่ (เช่น `The One Safety Database`)
2. ไปที่เมนู **Extensions > Apps Script**
3. ลบโค้ดตัวอย่างเดิมออก แล้วนำโค้ดทั้งหมดจากไฟล์ [Code.gs](file:///c:/Users/piranadaa/Desktop/PIRANADA/Safety/gas/Code.gs) ไปวางและกด **Save**
4. ด้านบนของ Apps Script Editor เลือกฟังก์ชัน **`setupDatabase`** แล้วกด **Run**
   - ครั้งแรก Google จะให้กด Review permissions เพื่ออนุญาตให้สคริปต์สร้างแท็บใน Google Sheets ของคุณ
   - สคริปต์จะสร้างแท็บทั้ง 11 แท็บให้อัตโนมัติ: `Users`, `Sessions`, `Categories`, `Courses`, `Schedules`, `SafetyLaws`, `ComplianceFactors`, `Assessments`, `Registrations`, `TrainingGallery`, `SiteSettings` พร้อมบัญชี Admin เริ่มต้น (`admin` / `admin123`)
5. กด **Deploy > New deployment**
   - **Select type:** `Web app`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   - กด **Deploy** แล้วคัดลอก **Web app URL** (`https://script.google.com/macros/s/.../exec`)
6. นำ URL ที่ได้ไปวางในไฟล์ [public/js/config.js](file:///c:/Users/piranadaa/Desktop/PIRANADA/Safety/public/js/config.js) ในช่อง `GAS_WEB_APP_URL`
   - เมื่อตั้งค่าแล้ว สามารถเปิดเว็บจาก `public/index.html`, `start.bat` หรืออัปโหลดโฟลเดอร์ `public/` ขึ้น Hosting ฟรี (เช่น GitHub Pages / Netlify / Cloudflare Pages) ได้ทันที
   - แนะนำให้เข้าสู่ระบบ Admin แล้วกดปุ่ม **"ซิงก์ข้อมูลเริ่มต้นทั้งหมดขึ้น Google Sheets"** ในแท็บตั้งค่า (ครั้งแรกครั้งเดียว) เพื่อส่งหลักสูตร 12 หลักสูตร กฎหมาย 9 ฉบับ และเกณฑ์ประเมิน 9 ข้อขึ้นชีทให้ครบในคลิกเดียว!

## หมายเหตุความปลอดภัย
- ห้ามเปิดแชร์ไฟล์ Google Sheets เป็นสาธารณะ (Public Edit) ให้ตั้งสิทธิ์ชีทเป็น **Private** เฉพาะเจ้าของและทีมงาน
- การสมัครสมาชิก ล็อกอิน และสิทธิ์ Admin ถูกตรวจสอบผ่าน **Session Token** ในฝั่ง Apps Script (`Code.gs`) ทั้งหมด
