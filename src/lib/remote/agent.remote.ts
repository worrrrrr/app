import { command, query } from '$app/server';
import { z } from 'zod';
import { TOOL_NAMES } from '#lib/types.ts';
import { requireLogin, requireLoginForCommand } from '#lib/server/auth.ts';
import {
	createAgent,
	createProvider,
	deleteAgent,
	deleteProvider,
	getAgent,
	getDefaultProvider,
	listAgents,
	listProjects,
	listProviders,
	setDefaultProvider,
	updateAgent,
	updateProvider
} from '#lib/server/database.ts';
import { testOllamaConnection } from '#lib/agent/client.ts';

const toolSchema = z.enum(TOOL_NAMES);

const agentInput = z.object({
	name: z.string().trim().min(1, 'กรุณากรอกชื่อเอเจนต์').max(100),
	description: z.string().max(2000).optional(),
	systemPrompt: z.string().max(20000).optional(),
	model: z.string().max(200).optional(),
	tools: z.array(toolSchema).optional(),
	projectId: z.string().nullable().optional()
});

const providerInput = z.object({
	name: z.string().trim().min(1, 'กรุณากรอกชื่อผู้ให้บริการ').max(100),
	baseUrl: z.string().trim().url('URL ไม่ถูกต้อง').max(500),
	apiKey: z.string().max(500).optional(),
	defaultModel: z.string().trim().min(1, 'กรุณาระบุโมเดลเริ่มต้น').max(200),
	isDefault: z.boolean().optional()
});

export const getAgents = query(async () => {
	requireLogin();
	return listAgents();
});

export const getAgentById = query(z.object({ id: z.string().min(1) }), async ({ id }) => {
	requireLogin();
	return getAgent(id);
});

export const getAgentsPage = query(async () => {
	requireLogin();
	const provider = getDefaultProvider();
	return {
		agents: listAgents(),
		projects: listProjects().map((project) => ({ id: project.id, name: project.name })),
		defaultModel: provider.defaultModel,
		providerName: provider.name
	};
});

export const getAgentDetail = query(z.object({ id: z.string().min(1) }), async ({ id }) => {
	requireLogin();
	const agent = getAgent(id);
	if (!agent) return null;
	const provider = getDefaultProvider();
	return {
		agent,
		projects: listProjects().map((project) => ({ id: project.id, name: project.name })),
		defaultModel: provider.defaultModel,
		providerName: provider.name
	};
});

export const addAgent = command(agentInput, async (input) => {
	requireLoginForCommand();
	return createAgent(input);
});

export const editAgent = command(agentInput.extend({ id: z.string().min(1) }), async (input) => {
	requireLoginForCommand();
	const agent = updateAgent(input);
	if (!agent) throw new Error('ไม่พบเอเจนต์ที่ต้องการแก้ไข');
	return agent;
});

export const removeAgent = command(z.object({ id: z.string().min(1) }), async ({ id }) => {
	requireLoginForCommand();
	return deleteAgent(id);
});

export const getProviders = query(async () => {
	requireLogin();
	return listProviders();
});

export const addProvider = command(providerInput, async (input) => {
	requireLoginForCommand();
	return createProvider(input);
});

export const editProvider = command(
	providerInput.extend({ id: z.string().min(1) }),
	async (input) => {
		requireLoginForCommand();
		const provider = updateProvider(input);
		if (!provider) throw new Error('ไม่พบผู้ให้บริการที่ต้องการแก้ไข');
		return provider;
	}
);

export const removeProvider = command(z.object({ id: z.string().min(1) }), async ({ id }) => {
	requireLoginForCommand();
	return deleteProvider(id);
});

export const makeProviderDefault = command(
	z.object({ id: z.string().min(1) }),
	async ({ id }) => {
		requireLoginForCommand();
		const provider = setDefaultProvider(id);
		if (!provider) throw new Error('ไม่พบผู้ให้บริการ');
		return provider;
	}
);

export const checkProvider = command(
	z.object({ baseUrl: z.string().trim().min(1), apiKey: z.string().optional() }),
	async ({ baseUrl, apiKey }) => {
		requireLoginForCommand();
		return testOllamaConnection({ baseUrl, apiKey });
	}
);
