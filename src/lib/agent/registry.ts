import { tool } from 'ai';
import { z } from 'zod';
import type { ToolName } from '#lib/types.ts';
import { TOOL_NAMES } from '#lib/types.ts';
import { resolveSafePath, readWorkspaceFile } from './tools/read';
import { editWorkspaceFile, writeWorkspaceFile } from './tools/write';
import { runShellCommand } from './tools/shell';
import { globWorkspace, grepWorkspace } from './tools/search';
import { fetchWebPage, searchWeb } from './tools/web';

export interface ToolContext {
	workspaceRoot: string;
	chatId: string;
}

export interface ToolDescriptor {
	name: ToolName;
	label: string;
	description: string;
}

export const TOOL_DESCRIPTORS: ToolDescriptor[] = [
	{ name: 'read', label: 'อ่านไฟล์', description: 'อ่านเนื้อหาไฟล์ภายใน workspace' },
	{ name: 'write', label: 'เขียนไฟล์', description: 'สร้างหรือเขียนไฟล์ใหม่ภายใน workspace' },
	{ name: 'edit', label: 'แก้ไขไฟล์', description: 'แก้ไขข้อความในไฟล์แบบเจาะจงตำแหน่ง' },
	{ name: 'glob', label: 'ค้นหาไฟล์', description: 'ค้นหาไฟล์ใน workspace ตาม glob pattern' },
	{ name: 'grep', label: 'ค้นหาในไฟล์', description: 'ค้นหาข้อความหรือ regex ในไฟล์ workspace' },
	{ name: 'shell', label: 'เทอร์มินัล', description: 'รันคำสั่งเชลล์ในโฟลเดอร์ทำงาน' },
	{ name: 'webfetch', label: 'เปิดเว็บ', description: 'ดึงเนื้อหาจาก URL ในอินเทอร์เน็ต' },
	{ name: 'websearch', label: 'ค้นหาเว็บ', description: 'ค้นหาข้อมูลบนอินเทอร์เน็ต' }
];

export function createAgentTools(ctx: ToolContext, enabled?: ToolName[]) {
	const active = new Set<ToolName>(enabled?.length ? enabled : TOOL_NAMES);

	const readFile = tool({
		description:
			'อ่านเนื้อหาไฟล์ใน workspace รองรับการระบุบรรทัดเริ่มต้น/สิ้นสุด หรือจำนวนบรรทัดสูงสุด',
		inputSchema: z.object({
			path: z.string().min(1).describe('พาธไฟล์สัมพัทธ์จาก workspace'),
			startLine: z.number().int().min(1).optional().describe('บรรทัดเริ่มต้น (เริ่มที่ 1)'),
			endLine: z.number().int().min(1).optional().describe('บรรทัดสิ้นสุด'),
			maxLines: z.number().int().min(1).max(1000).optional().describe('จำนวนบรรทัดสูงสุด')
		}),
		execute: async (input) => readWorkspaceFile(ctx.workspaceRoot, input)
	});

	const writeFile = tool({
		description: 'เขียนเนื้อหาลงไฟล์ใน workspace (สร้างโฟลเดอร์ย่อยให้อัตโนมัติ)',
		inputSchema: z.object({
			path: z.string().min(1).describe('พาธไฟล์สัมพัทธ์จาก workspace'),
			content: z.string().describe('เนื้อหาทั้งหมดที่จะเขียน'),
			append: z.boolean().optional().describe('true เพื่อต่อท้ายไฟล์เดิม')
		}),
		execute: async (input) => writeWorkspaceFile(ctx.workspaceRoot, input)
	});

	const editFile = tool({
		description:
			'แก้ไขไฟล์ใน workspace โดยแทนที่ข้อความเดิม (oldString) ด้วยข้อความใหม่ (newString) ใช้เมื่อแก้ไขบางส่วนของไฟล์',
		inputSchema: z.object({
			path: z.string().min(1).describe('พาธไฟล์สัมพัทธ์จาก workspace'),
			oldString: z.string().min(1).describe('ข้อความเดิมที่ต้องมีอยู่จริงในไฟล์'),
			newString: z.string().describe('ข้อความใหม่ที่จะแทนที่'),
			replaceAll: z.boolean().optional().describe('true เพื่อแทนที่ทุกตำแหน่งที่พบ')
		}),
		execute: async (input) => editWorkspaceFile(ctx.workspaceRoot, input)
	});

	const glob = tool({
		description:
			'ค้นหาไฟล์ใน workspace ตาม glob pattern เช่น "**/*.ts", "src/**/*.svelte" หรือ "*"',
		inputSchema: z.object({
			pattern: z.string().optional().describe('glob pattern (ค่าเริ่มต้น **/*)'),
			path: z.string().optional().describe('โฟลเดอร์ย่อยที่เริ่มค้นหา'),
			maxResults: z.number().int().min(1).max(1000).optional().describe('จำนวนผลลัพธ์สูงสุด')
		}),
		execute: async (input) => globWorkspace(ctx.workspaceRoot, input)
	});

	const grep = tool({
		description: 'ค้นหาข้อความหรือ regular expression ภายในไฟล์ใน workspace แล้วคืนค่าไฟล์และบรรทัดที่พบ',
		inputSchema: z.object({
			pattern: z.string().min(1).describe('ข้อความหรือ regex ที่ต้องการค้นหา'),
			path: z.string().optional().describe('โฟลเดอร์ย่อยที่เริ่มค้นหา'),
			glob: z.string().optional().describe('กรองเฉพาะไฟล์ที่ตรงกับ glob เช่น "*.ts"'),
			caseSensitive: z.boolean().optional().describe('true หากต้องการแยกตัวพิมพ์เล็ก/ใหญ่'),
			maxResults: z.number().int().min(1).max(500).optional().describe('จำนวนผลลัพธ์สูงสุด')
		}),
		execute: async (input) => grepWorkspace(ctx.workspaceRoot, input)
	});

	const shell = tool({
		description: 'รันคำสั่งเชลล์ใน workspace แล้วคืนค่า exit code, stdout และ stderr',
		inputSchema: z.object({
			command: z.string().min(1).describe('คำสั่งที่ต้องการรัน'),
			timeoutMs: z
				.number()
				.int()
				.min(1000)
				.max(120000)
				.optional()
				.describe('เวลาสูงสุดก่อนหยุดคำสั่ง (มิลลิวินาที)'),
			cwd: z.string().optional().describe('โฟลเดอร์ย่อยสำหรับรันคำสั่ง')
		}),
		execute: async (input) => {
			const cwd = input.cwd ? resolveSafePath(ctx.workspaceRoot, input.cwd) : undefined;
			return runShellCommand(ctx.workspaceRoot, { ...input, cwd });
		}
	});

	const webfetch = tool({
		description:
			'เปิดอ่านเนื้อหาจาก URL บนอินเทอร์เน็ต รองรับการแปลง HTML เป็น markdown หรือ text',
		inputSchema: z.object({
			url: z.string().url().describe('URL ที่ต้องการเปิดอ่าน'),
			format: z
				.enum(['text', 'markdown', 'html'])
				.optional()
				.describe('รูปแบบเนื้อหาที่ต้องการ (ค่าเริ่มต้น markdown)'),
			maxChars: z.number().int().min(1000).max(80000).optional().describe('จำนวนตัวอักษรสูงสุด')
		}),
		execute: async (input) => fetchWebPage(input)
	});

	const websearch = tool({
		description: 'ค้นหาข้อมูลบนอินเทอร์เน็ต แล้วคืนค่ารายการผลลัพธ์พร้อม URL และคำอธิบาย',
		inputSchema: z.object({
			query: z.string().min(1).describe('คำค้นหา'),
			maxResults: z.number().int().min(1).max(10).optional().describe('จำนวนผลลัพธ์สูงสุด')
		}),
		execute: async (input) => searchWeb(input)
	});

	return {
		...(active.has('read') ? { readFile } : {}),
		...(active.has('write') ? { writeFile } : {}),
		...(active.has('edit') ? { editFile } : {}),
		...(active.has('glob') ? { glob } : {}),
		...(active.has('grep') ? { grep } : {}),
		...(active.has('shell') ? { shell } : {}),
		...(active.has('webfetch') ? { webfetch } : {}),
		...(active.has('websearch') ? { websearch } : {})
	};
}
