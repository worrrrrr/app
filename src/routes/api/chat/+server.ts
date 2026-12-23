import type { RequestHandler } from './$types';
import { createUIMessageStreamResponse, toUIMessageStream, type UIMessage } from 'ai';
import { createChatStream } from '#lib/agent/loop.ts';
import { hasPassword } from '#lib/server/auth.ts';
import { ensureChat, getChat, saveChatMessages, updateChat } from '#lib/server/database.ts';

interface ChatRequestBody {
	id?: string;
	chatId?: string;
	agentId?: string | null;
	projectId?: string | null;
	messages?: UIMessage[];
}

export const POST: RequestHandler = async ({ request, url, locals }) => {
	if (hasPassword() && !locals.authenticated) {
		return Response.json({ message: 'กรุณาเข้าสู่ระบบก่อนใช้งาน' }, { status: 401 });
	}

	let body: ChatRequestBody;
	try {
		body = (await request.json()) as ChatRequestBody;
	} catch {
		return Response.json({ message: 'Invalid JSON body' }, { status: 400 });
	}

	const id = body.id || body.chatId || url.searchParams.get('id') || 'default';
	const messages = Array.isArray(body.messages) ? body.messages : [];
	if (messages.length === 0) {
		return Response.json({ message: 'ไม่มีข้อความสำหรับส่ง' }, { status: 400 });
	}

	// Make sure the chat record exists and reflects the requested project/agent.
	const existing = getChat(id);
	const chat = existing
		? updateChat({
				id,
				projectId: body.projectId !== undefined ? body.projectId : existing.projectId,
				agentId: body.agentId !== undefined ? body.agentId : existing.agentId
			}) ?? existing
		: ensureChat({
				id,
				projectId: body.projectId ?? null,
				agentId: body.agentId ?? null
			});

	let result;
	try {
		const stream = await createChatStream({
			chatId: chat.id,
			agentId: body.agentId ?? chat.agentId,
			projectId: body.projectId ?? chat.projectId,
			messages,
			abortSignal: request.signal
		});
		result = stream.result;
	} catch (error) {
		console.error('[api/chat] failed to start stream', error);
		return Response.json(
			{
				message:
					error instanceof Error
						? error.message
						: 'ไม่สามารถเริ่มการสนทนากับผู้ให้บริการได้'
			},
			{ status: 500 }
		);
	}

	const uiStream = toUIMessageStream({
		stream: result.stream,
		originalMessages: messages,
		onEnd: async (event) => {
			try {
				saveChatMessages(id, event.messages);
			} catch (error) {
				console.error('[api/chat] failed to persist messages', error);
			}
		},
		onError: (error) => {
			console.error('[api/chat] stream error', error);
			const message = error instanceof Error ? error.message : String(error);
			if (/ECONNREFUSED|fetch failed|ConnectionRefused/i.test(message)) {
				return 'ไม่สามารถเชื่อมต่อ Ollama ได้ กรุณาตรวจสอบว่าเปิด Ollama ไว้และตั้งค่า URL ถูกต้อง';
			}
			return message || 'เกิดข้อผิดพลาดระหว่างการสร้างคำตอบ';
		}
	});

	return createUIMessageStreamResponse({
		stream: uiStream,
		headers: {
			'X-Session-Id': id
		}
	});
};
