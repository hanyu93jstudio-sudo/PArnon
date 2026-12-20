/**
 * THE ONE SAFETY Database Configuration
 *
 * หากต้องการใช้ Google Sheets เป็น Database:
 * 1. นำโค้ดใน gas/Code.gs ไป Deploy เป็น Google Apps Script Web App
 * 2. วาง Web App URL ลงใน GAS_WEB_APP_URL ด้านล่าง (หรือบันทึกผ่านหน้า Admin > ตั้งค่า)
 * 3. หากเว้นว่างไว้ ระบบจะใช้ Local Server (data/db.json) หรือ LocalStorage อัตโนมัติ
 */
window.TheOneSafetyConfig = {
  GAS_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbyFMkPpUgBZIE-oLb7bOdlZHhfmn4Hc5ywT7UCTOUZl0ce3aTDGUBOXSqyXPiUrxRBUbA/exec"
};
