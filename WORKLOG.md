# Worklog

## 25 กรกฎาคม 2026

### งานที่ดำเนินการ

- สร้างโปรเจกต์ใหม่ชื่อ `monkong_new` ด้วย Astro 7 และ TypeScript
- ย้าย production snapshot เดิมเข้า Astro compatibility layer
- รักษา URL, metadata, HTML, CSS, assets และ browser behavior เดิม
- สร้างระบบตรวจ migration ด้วยคำสั่ง `npm run verify`
- ทดลอง clean-room rewrite แล้วตัดสินใจยกเลิก เพราะดีไซน์เดิมเหมาะสมกว่า
- ย้อนโปรเจกต์กลับสู่ compatibility baseline สำเร็จ

### สถานะที่ตรวจสอบแล้ว

- Astro build ผ่านครบ 37 routes
- `<head>` และ `<body>` ตรงกับ production snapshot
- ตรวจ internal links และ assets ผ่าน 741 จุด
- ใช้ `_next` compatibility assets เพื่อรักษาหน้าตาและพฤติกรรมเดิม

### การ Deploy

- Build จาก `monkong_new/dist`
- ลบข้อมูลเดิมทั้งหมดภายใน `/httpdocs/` บน hosting
- อัปโหลดชุดใหม่จำนวน 130 ไฟล์ รวม 12,480,625 bytes
- ตรวจหน้าแรก หน้าสินค้า บทความ รูปภาพ และ CSS ผ่าน HTTPS ด้วยสถานะ 200
- ลบ staging directory หลัง deploy เรียบร้อย
- เว็บไซต์ปลายทาง: https://www.xn--42cfa6djr2b8a5d0k0c.com/

### ข้อมูลสำหรับครั้งถัดไป

- ใช้ `monkong_new` เป็นโปรเจกต์หลัก
- เก็บโปรเจกต์เดิมไว้เป็น reference และแหล่งกู้คืน
- ยังไม่เปลี่ยนดีไซน์หรือถอด `_next` จนกว่าจะมีแนวทางที่รักษาหน้าตาเดิมได้
- ไฟล์ตั้งค่า FTP อยู่ที่ `C:\Users\User\OneDrive\Documents\anan\goldcard\mongkong\ftp.txt`
- ห้ามคัดลอกรหัส FTP เข้า repository หรือแสดงใน log

