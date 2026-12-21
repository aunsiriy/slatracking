# PEA-SLA Tracking System — Prototype

> ## ⚠️ อ่านก่อนใช้งาน repo นี้
>
> **repo นี้คือ clickable prototype สำหรับให้ผู้ใช้ทดลองใช้งาน (user testing) ไม่ใช่ codebase ตั้งต้นสำหรับพัฒนาต่อ**
>
> **กรุณาอย่านำโค้ดในนี้ไปใช้เป็นฐานของระบบจริง** โค้ดชุดนี้ถูกเขียนเพื่อให้เห็นภาพหน้าจอและทดสอบ flow ได้เร็วที่สุด
> ไม่ได้เขียนเพื่อความถูกต้อง ความปลอดภัย หรือการดูแลระยะยาว
>
> หากคัดลอกไปต่อยอด จะเจอ hard-coded data, global variables, ไม่มี backend และไม่มีการบังคับสิทธิ์ฝั่ง server
>
> **This repository is a throwaway UI prototype for user testing. It is not production scaffolding — please do not fork it as the base of the real system.**

---

## สิ่งที่ควรหยิบไปใช้ และสิ่งที่ไม่ควร

| ✅ หยิบไปใช้ได้ | ❌ อย่านำไปใช้ |
|---|---|
| ลำดับหน้าจอและ flow ทั้งหมด | โครงสร้างโค้ดและการแบ่งไฟล์ |
| กติกาทางธุรกิจ (ดูเอกสารส่งมอบ) | วิธีเก็บข้อมูล (`localStorage`, mock data ในไฟล์หน้า) |
| รายการ field และกติกา validate | วิธีจัดการ state (`window.*` globals) |
| ข้อความภาษาไทยทุกคำ (ผ่าน user testing แล้ว) | การระบุ role ผ่าน query string |
| Design token / สีจาก PEA design system | รหัสพนักงาน เบอร์ภายใน ชื่อบุคคล (เป็นข้อมูลสมมติทั้งหมด) |

## เอกสารประกอบ

| เอกสาร | เนื้อหา |
|---|---|
| [`PEA-SLA-Requirement-Specification.md`](./PEA-SLA-Requirement-Specification.md) | Requirement specification ฉบับเต็ม — personas, functional requirements, data models, acceptance criteria |
| [`PEA-SLA-Developer-Handover.md`](./PEA-SLA-Developer-Handover.md) | **เริ่มที่นี่** — กติกาทางธุรกิจที่ตกผลึกจาก user testing (หลังจากเขียน spec), รายการหน้าจอครบ 26 หน้า, รายการ field, ข้อความภาษาไทย |
| Vercel preview | ดู flow จริงประกอบ — เร็วกว่าอ่านโค้ด |

> หมายเหตุ: กติกาทางธุรกิจบางข้อถูกปรับหลังจากเขียน requirement specification ไปแล้ว หากพบข้อขัดแย้งระหว่าง spec
> กับ prototype ให้ยึดตาม prototype (ผ่านการทดสอบกับผู้ใช้มาแล้ว) แล้วแจ้งกลับมาเพื่อปรับ spec

---

## ข้อจำกัดที่ทราบ (ตั้งใจให้เป็นแบบนี้ใน prototype)

- **ไม่มี backend** — ข้อมูลทั้งหมดเป็น mock ในไฟล์ หรือเก็บใน `localStorage` ของ browser
- **ไม่มี authentication** — สลับ role ด้วย query string เช่น `?role=admin`, `?scope=zone` ซึ่งใครก็พิมพ์เองได้
- **ไม่มีการบังคับสิทธิ์ฝั่ง server** — ซ่อนปุ่มบน UI อย่างเดียว
- **ไม่มีการเชื่อมต่อระบบอื่น** — HR, SAP, PEA Work D ยังไม่ได้ทำ (ดูหัวข้อ F09 ใน spec)
- Import Excel เป็น UI stub ส่วน Export ใช้งานได้จริง
- ข้อมูลที่กรอกจะหายเมื่อล้าง browser storage และไม่แชร์ข้ามเครื่อง

---

## Tech stack

Next.js (App Router) · React · PEA design system bundle ที่ `public/_ds` (precompiled, ไม่มี source)

ย้ายมาจาก Vite multi-page app ซึ่งย้ายมาจาก click-through prototype เดิม (HTML + React via CDN, ไม่มี build step)
รูปแบบโค้ดที่ดูแปลก — `React.createElement` แทน JSX และ `window.*` globals — เป็นมรดกจากรุ่นที่ไม่มี build step นั้น

## โครงสร้างไฟล์

```
public/                       static assets (design system bundle, icons.css, logo)
src/shared/                   โมดูลที่ใช้ร่วมกันตั้งแต่ 2 หน้าขึ้นไป (icons, BA/SLA data, org tree)
app/<route>/page.jsx          server component: ตั้ง <title> แล้ว render view.jsx
app/<route>/view.jsx          'use client' wrapper: import data.jsx/app.jsx (ลำดับสำคัญ) + page.css
app/<route>/*-data.jsx        mock data ของหน้านั้น (ยังเป็น window-global style)
app/<route>/*-app.jsx         component tree ของหน้านั้น (React.createElement style)
app/<route>/page.css          CSS ของหน้านั้น แยกออกมาจาก <style> เดิม
```

`app/react-globals-bridge.jsx` ทำหน้าที่ expose React ของ npm เป็น `window.React` ให้ design system bundle
ใช้งานได้ — ดูคำอธิบายเหตุผลในคอมเมนต์ของไฟล์นั้น

## รายการหน้าจอ

26 route ดูรายการครบพร้อมคำอธิบายในเอกสารส่งมอบ หรือดูจากโฟลเดอร์ใน `app/`

## Develop

```bash
npm install
npm run dev     # http://localhost:3001
```

## Build & deploy

```bash
npm run build
npm start
```

Deploy ขึ้น Vercel ได้เลยโดยไม่ต้องตั้งค่าเพิ่ม (`vercel.json` แค่ระบุ `framework: nextjs`)
