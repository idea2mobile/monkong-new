# แผ่นทองมงคล — Astro rebuild

โปรเจกต์ Astro สำหรับสร้างเว็บไซต์แผ่นทองมงคลขึ้นใหม่จากไฟล์ production
export ที่ได้รับมา โดยรักษา URL, metadata, HTML, style, asset และพฤติกรรมฝั่ง
browser ของเว็บเดิมไว้ระหว่างการย้ายระบบ

## Tech stack

- Astro 7
- TypeScript
- Static Site Generation (SSG)
- Vanilla browser JavaScript จาก production snapshot เดิมในช่วง compatibility
- พร้อม deploy บน static hosting หรือ Vercel โดยไม่ต้องใช้ Vercel เป็น framework

## คำสั่ง

```sh
npm install
npm run dev
npm run build
npm run verify
```

`npm run verify` จะ build และตรวจว่า `<head>`, `<body>`, internal links และ assets
ของทุกหน้าตรงกับ snapshot เดิม

## โครงสร้างสำคัญ

```text
src/
  layouts/LegacyLayout.astro   Astro document shell
  legacy-pages/                production snapshot ที่ใช้เป็น visual baseline
  lib/legacy-pages.ts          route discovery และ HTML parser ตอน build
  pages/                       Astro file-based routes
public/
  _next/                       compatibility assets จากเว็บเดิม
  images/
  uploads/
scripts/
  verify-migration.mjs         regression check
```

## สถานะการย้ายระบบ

หน้า public และ admin ทั้ง 37 route ถูกสร้างผ่าน Astro ได้แล้ว และ output ใน
`dist/` รักษา `<head>` กับ `<body>` ของต้นฉบับแบบ byte-for-byte

ขั้นนี้เป็น compatibility baseline เพื่อไม่ให้หน้าตาและ SEO เปลี่ยนระหว่าง rewrite
ยังไม่ใช่การแยก production HTML ทั้งหมดเป็น Astro components รุ่นสุดท้าย

สิ่งที่ไม่พบในไฟล์ต้นฉบับและจึงยังสร้างกลับไม่ได้:

- source code เดิมของ Next.js
- database schema และข้อมูลหลังบ้าน
- authentication/session ฝั่ง server
- source ของ PHP API ที่ครบถ้วนและสภาพแวดล้อม production

ไฟล์ `.env` เดิมไม่ได้ถูกคัดลอกมา เพราะมีข้อมูล FTP และไม่ควรอยู่ในโปรเจกต์ใหม่

## แนวทาง phase ถัดไป

1. แยก header, navigation, footer, CTA และ section ที่ใช้ซ้ำเป็น Astro components
2. ย้าย product, portfolio และ blog เป็น Astro Content Collections
3. เขียน form/API และฐานข้อมูลใหม่ตาม requirement ที่ยืนยันแล้ว
4. เปลี่ยนหน้า admin ให้ใช้ระบบ auth และ CMS/backend ใหม่
5. ถอด `_next/` compatibility runtime หลัง behavior parity ครบ

