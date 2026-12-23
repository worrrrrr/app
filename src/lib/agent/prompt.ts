import type { Agent, Project, ToolName } from '#lib/types.ts';

export interface PromptContext {
	chatId: string;
	agent?: Agent | null;
	project?: Project | null;
	workspaceRoot: string;
	tools: ToolName[];
}

const TOOL_DESCRIPTIONS: Record<ToolName, string> = {
	read: 'read — อ่านไฟล์ใน workspace (รองรับระบุช่วงบรรทัด)',
	write: 'write — เขียนหรือสร้างไฟล์ใน workspace',
	edit: 'edit — แก้ไขข้อความบางส่วนในไฟล์ (แทนที่ oldString ด้วย newString)',
	glob: 'glob — ค้นหาไฟล์ใน workspace ตาม glob pattern',
	grep: 'grep — ค้นหาข้อความหรือ regex ในไฟล์ workspace',
	shell: 'shell — รันคำสั่งเชลล์ในโฟลเดอร์ของโปรเจกต์',
	webfetch: 'webfetch — เปิดอ่านเนื้อหาจาก URL บนอินเทอร์เน็ต',
	websearch: 'websearch — ค้นหาข้อมูลบนอินเทอร์เน็ต'
};

export function buildInstructions(ctx: PromptContext): string {
	const parts: string[] = [];

	parts.push(
		'คุณคือ Wor Harness ผู้ช่วย AI สำหรับทำงานกับโค้ดและไฟล์ในเครื่องของผู้ใช้',
		'ตอบเป็นภาษาเดียวกับที่ผู้ใช้ถาม กระชับ ชัดเจน และลงมือทำงานจริงเมื่อผู้ใช้ขอ',
		`รหัสเซสชันแชท: ${ctx.chatId}`
	);

	if (ctx.agent?.systemPrompt?.trim()) {
		parts.push(`คำสั่งเฉพาะของเอเจนต์ (${ctx.agent.name}):\n${ctx.agent.systemPrompt.trim()}`);
	} else {
		parts.push(
			'แนวทางการทำงาน: สำรวจไฟล์ด้วย glob/grep หรือ read ก่อนแก้ไข ใช้ edit/write ให้เหมาะสม รันคำสั่งด้วย shell เมื่อจำเป็น และสรุปสิ่งที่เปลี่ยนแปลงให้ผู้ใช้ทราบ'
		);
	}

	const projectContext = ctx.project
		? `โปรเจกต์ปัจจุบัน: ${ctx.project.name}${ctx.project.description ? ` — ${ctx.project.description}` : ''}`
		: 'ยังไม่ได้เลือกโปรเจกต์';
	parts.push(`${projectContext}\nโฟลเดอร์ทำงาน (workspace): ${ctx.workspaceRoot}`);

	if (ctx.tools.length > 0) {
		parts.push(
			`เครื่องมือที่ใช้ได้:\n${ctx.tools.map((name) => `- ${TOOL_DESCRIPTIONS[name]}`).join('\n')}\n\nข้อจำกัด: ทุกพาธของไฟล์ต้องอยู่ภายใน workspace เท่านั้น ห้ามอ้างว่ารันคำสั่งหรือแก้ไฟล์แล้วถ้ายังไม่ได้เรียกเครื่องมือ`
		);
	} else {
		parts.push('เซสชันนี้ไม่ได้เปิดใช้เครื่องมือใด ๆ ให้ตอบจากบริบทที่มีให้เท่านั้น');
	}

	parts.push(`วันที่ปัจจุบัน: ${new Date().toISOString().slice(0, 10)}`);
	return parts.join('\n\n');
}
