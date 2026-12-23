import { isStepCount, streamText, convertToModelMessages, type UIMessage } from 'ai';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Agent, Project, ProviderConfig, ToolName } from '#lib/types.ts';
import { TOOL_NAMES } from '#lib/types.ts';
import { getAgent, getDefaultProvider, getProject } from '#lib/server/database.ts';
import { createOllamaModel } from './client';
import { createAgentTools } from './registry';
import { buildInstructions } from './prompt';

export interface AgentRuntimeInput {
	chatId: string;
	agentId?: string | null;
	projectId?: string | null;
}

export interface AgentRuntime {
	agent: Agent | null;
	project: Project | null;
	provider: ProviderConfig;
	workspaceRoot: string;
	enabledTools: ToolName[];
	modelId: string;
	instructions: string;
	tools: ReturnType<typeof createAgentTools>;
	model: ReturnType<typeof createOllamaModel>;
}

export function resolveWorkspaceRoot(project: Project | null): string {
	const configured = project?.path?.trim();
	if (!configured) return process.cwd();
	const absolute = resolve(configured);
	return existsSync(absolute) ? absolute : absolute;
}

export function buildAgentRuntime(input: AgentRuntimeInput): AgentRuntime {
	const agent = input.agentId ? getAgent(input.agentId) : null;
	const projectId = input.projectId ?? agent?.projectId ?? null;
	const project = projectId ? getProject(projectId) : null;
	const provider = getDefaultProvider();
	const workspaceRoot = resolveWorkspaceRoot(project);
	const enabledTools: ToolName[] = agent?.tools?.length ? agent.tools : [...TOOL_NAMES];
	const modelId = agent?.model?.trim() || provider.defaultModel.trim();
	const tools = createAgentTools({ workspaceRoot, chatId: input.chatId }, enabledTools);
	const instructions = buildInstructions({
		chatId: input.chatId,
		agent,
		project,
		workspaceRoot,
		tools: enabledTools
	});
	const model = createOllamaModel(
		{ baseUrl: provider.baseUrl, apiKey: provider.apiKey },
		modelId
	);
	return {
		agent,
		project,
		provider,
		workspaceRoot,
		enabledTools,
		modelId,
		instructions,
		tools,
		model
	};
}

export interface ChatStreamInput extends AgentRuntimeInput {
	messages: UIMessage[];
	abortSignal?: AbortSignal;
}

export async function createChatStream(input: ChatStreamInput) {
	const runtime = buildAgentRuntime(input);
	const result = streamText({
		model: runtime.model,
		instructions: runtime.instructions,
		messages: await convertToModelMessages(input.messages),
		stopWhen: isStepCount(10),
		tools: runtime.tools,
		abortSignal: input.abortSignal,
		onEnd: async ({ steps }) => {
			console.log(
				`[Session ${input.chatId}] completed in ${steps.length} step(s) using ${runtime.modelId}`
			);
		}
	});
	return { result, runtime };
}
