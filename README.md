# Wor Harness

เว็บแอป SvelteKit สำหรับสนทนากับ AI และทำงานร่วมกับโค้ด/ไฟล์ในเครื่อง ผ่าน Ollama โดยมีระบบโปรเจกต์ เอเจนต์ เครื่องมือ และประวัติแชทเก็บใน SQLite

## คุณสมบัติ

- **แชทแบบ streaming** ผ่าน AI SDK + Ollama พร้อมบันทึกประวัติข้อความอัตโนมัติ
- **โปรเจกต์** กำหนดโฟลเดอร์ทำงาน (workspace) ให้แต่ละโปรเจกต์
- **เอเจนต์** ตั้ง system prompt, โมเดล และเลือกเครื่องมือได้
- **เครื่องมือของเอเจนต์**
  - `read` อ่านไฟล์ใน workspace (จำกัดไม่ให้ออกนอกโฟลเดอร์)
  - `write` สร้าง/เขียนไฟล์ใน workspace
  - `edit` แก้ไขข้อความบางส่วนในไฟล์
  - `glob` ค้นหาไฟล์ตาม glob pattern
  - `grep` ค้นหาข้อความหรือ regex ภายในไฟล์
  - `shell` รันคำสั่งเชลล์ในโฟลเดอร์ทำงานพร้อม timeout
  - `webfetch` เปิดอ่านเนื้อหาจาก URL บนอินเทอร์เน็ต
  - `websearch` ค้นหาข้อมูลบนอินเทอร์เน็ต
- **Artifact panel** ด้านขวาเป็น multi-tab สำหรับดู/แก้ไข artifact พร้อม preview Markdown และ HTML
- **ตั้งค่าผู้ให้บริการ** รองรับ Ollama local/remote และทดสอบการเชื่อมต่อ/ดูรายการโมเดล
- **Authentication** ตั้งรหัสผ่านป้องกันแอปได้ (เก็บเป็น hash แบบ scrypt + session cookie)
- **UI 3 คอลัมน์** Left / Center / Right sidebar พร้อมโหมดสว่าง-มืด

## Stack

- SvelteKit 3 / Svelte 5 (runes + remote functions)
- Tailwind CSS 4
- AI SDK (`ai`, `@ai-sdk/svelte`, `ai-sdk-ollama`)
- SQLite ผ่าน `node:sqlite`
- Bun production adapter (`@sveltejs/adapter-bun`)

## เริ่มต้นใช้งาน

ต้องมี [Bun](https://bun.sh) และ [Ollama](https://ollama.com) ติดตั้งในเครื่อง

```sh
bun install

# ดึงโมเดลที่ต้องการ (หรือตั้งค่าโมเดลอื่นในหน้า Settings)
ollama pull lfm3:1.7b

bun run dev
```

เปิด `http://localhost:5173`

### Environment variables

คัดลอกจาก `.env.example` ได้ตามต้องการ:

- `OLLAMA_BASE_URL` — ค่าเริ่มต้น `http://127.0.0.1:11434`
- `OLLAMA_MODEL` — ค่าเริ่มต้น `lfm3:1.7b`
- `DATABASE_PATH` — ค่าเริ่มต้น `./data/wor.db`

## Production

```sh
bun run build
bun run preview
```

> `adapter-bun` ต้องใช้ Bun ในการ build/preview

## โครงสร้างหลัก

- `src/lib/server/database.ts` — schema และ queries ของ SQLite
- `src/lib/agent/` — runtime ของเอเจนต์, prompt, tools และ provider client
- `src/lib/remote/*.remote.ts` — remote functions สำหรับอ่าน/แก้ไขข้อมูลจาก UI
- `src/routes/` — หน้าแชท โปรเจกต์ เอเจนต์ ตั้งค่าผู้ให้บริการ และ auth
- `src/routes/api/chat/+server.ts` — streaming endpoint ของแชท
