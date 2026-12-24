# PNN Attendance 4.0
## Apps Script
1. สร้าง Google Sheets ใหม่ > ส่วนขยาย > Apps Script
2. สร้างไฟล์ Code, Attendance, Admin แล้ววางโค้ด
3. Project Settings: ติ๊กแสดง appsscript.json แล้ววางทับ
4. Script Properties: API_KEY (สุ่ม 32 ตัว), ADMIN_PASSWORD (ยาว เดายาก)
5. รัน setup แล้ว Deploy > Web app (Me / Anyone) คัดลอก URL /exec
## GitHub + Netlify
1. อัปโหลดทุกอย่างในโฟลเดอร์ขึ้น repo (netlify.toml อยู่ชั้นแรก)
2. Netlify > Import จาก GitHub > ตั้ง GAS_URL และ API_KEY > Deploy
## ใช้งาน
/admin.html: สมาชิก (วางจากชีตเดิม คอลัมน์ A–F) แล้วสร้างกิจกรรม
แก้ Apps Script ต้อง Manage deployments > New version
