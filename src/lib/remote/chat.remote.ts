import { command, query } from '$app/server';
import { z } from 'zod';
import { requireLogin, requireLoginForCommand } from '#lib/server/auth.ts';
import {
	createAgent,
	deleteChat,
	ensureChat,
	getChat,
	getChatMessages,
	listAgents,
	listChats,
	listProjects,
	setChatBookmarked,
	updateChat
} from '#lib/server/database.ts';

const chatInput = z.object({
	id: z.string().trim().min(1).optional(),
	title: z.string().max(200).optional(),
	projectId: z.string().nullable().optional(),
	agentId: z.string().nullable().optional()
});

const chatUpdateInput = z.object({
	id: z.string().min(1),
	title: z.string().max(200).optional(),
	projectId: z.string().nullable().optional(),
	agentId: z.string().nullable().optional()
});

export const getChats = query(
	z.object({ projectId: z.string().optional(), query: z.string().optional() }).optional(),
	async (options) => {
		requireLogin();
		return listChats(options);
	}
);

export const searchChats = query(
	z.object({ query: z.string().max(100) }),
	async ({ query }) => {
		requireLogin();
		return listChats({ query, limit: 20 });
	}
);

export const getChatData = query(z.object({ id: z.string().min(1) }), async ({ id }) => {
	requireLogin();
	const chat = getChat(id);
	if (!chat) return null;
	return { chat, messages: getChatMessages(id) };
});

export const getChatSession = query(z.object({ id: z.string().min(1) }), async ({ id }) => {
	requireLogin();
	const chat = getChat(id);
	if (!chat) return null;
	return {
		chat,
		messages: getChatMessages(chat.id),
		agents: listAgents(),
		projects: listProjects()
	};
});

export const startChat = command(chatInput, async (input) => {
	requireLoginForCommand();
	return ensureChat({
		id: input.id,
		title: input.title,
		projectId: input.projectId,
		agentId: input.agentId
	});
});

export const editChat = command(chatUpdateInput, async (input) => {
	requireLoginForCommand();
	const chat = updateChat(input);
	if (!chat) throw new Error('ไม่พบแชทที่ต้องการแก้ไข');
	return chat;
});

export const removeChat = command(z.object({ id: z.string().min(1) }), async ({ id }) => {
	requireLoginForCommand();
	return deleteChat(id);
});

export const bookmarkChat = command(
	z.object({ id: z.string().min(1), bookmarked: z.boolean() }),
	async ({ id, bookmarked }) => {
		requireLoginForCommand();
		const chat = setChatBookmarked(id, bookmarked);
		if (!chat) throw new Error('ไม่พบแชทนี้');
		return chat;
	}
);

export const createChatWithAgent = command(
	z.object({
		title: z.string().trim().min(1).max(100),
		projectId: z.string().nullable().optional(),
		agentName: z.string().trim().min(1).max(100),
		systemPrompt: z.string().max(20000).optional()
	}),
	async (input) => {
		requireLoginForCommand();
		const agent = createAgent({
			name: input.agentName,
			projectId: input.projectId ?? null,
			systemPrompt: input.systemPrompt ?? ''
		});
		return ensureChat({
			title: input.title,
			projectId: input.projectId ?? null,
			agentId: agent.id
		});
	}
);
