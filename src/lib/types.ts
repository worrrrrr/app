import type { UIMessage } from 'ai';

export const TOOL_NAMES = [
	'read',
	'write',
	'edit',
	'glob',
	'grep',
	'shell',
	'webfetch',
	'websearch'
] as const;
export type ToolName = (typeof TOOL_NAMES)[number];

export interface Project {
	id: string;
	name: string;
	description: string;
	path: string;
	icon: string;
	color: string;
	createdAt: string;
	updatedAt: string;
}

export interface ProjectSummary extends Project {
	chatCount: number;
	agentCount: number;
}

export interface Agent {
	id: string;
	projectId: string | null;
	name: string;
	description: string;
	systemPrompt: string;
	model: string;
	tools: ToolName[];
	createdAt: string;
	updatedAt: string;
}

export interface AgentSummary extends Agent {
	projectName: string | null;
}

export interface ChatSummary {
	id: string;
	title: string;
	projectId: string | null;
	projectName: string | null;
	agentId: string | null;
	agentName: string | null;
	createdAt: string;
	updatedAt: string;
	messageCount: number;
	bookmarked: boolean;
}

export interface Chat extends ChatSummary {
	messages: StoredMessage[];
}

export interface StoredMessage {
	id: string;
	chatId: string;
	role: UIMessage['role'];
	parts: UIMessage['parts'];
	createdAt: string;
}

export interface ProviderConfig {
	id: string;
	name: string;
	baseUrl: string;
	apiKey: string;
	defaultModel: string;
	isDefault: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface ProviderWithStatus extends ProviderConfig {
	connected: boolean | null;
	models: string[];
	error: string | null;
}

export interface AuthStatus {
	enabled: boolean;
	authenticated: boolean;
}

export interface CreateProjectInput {
	name: string;
	description?: string;
	path?: string;
	icon?: string;
	color?: string;
}

export interface UpdateProjectInput {
	id: string;
	name?: string;
	description?: string;
	path?: string;
	icon?: string;
	color?: string;
}

export interface CreateAgentInput {
	name: string;
	description?: string;
	systemPrompt?: string;
	model?: string;
	tools?: ToolName[];
	projectId?: string | null;
}

export interface UpdateAgentInput extends CreateAgentInput {
	id: string;
}

export interface CreateChatInput {
	id?: string;
	title?: string;
	projectId?: string | null;
	agentId?: string | null;
}

export interface UpdateChatInput {
	id: string;
	title?: string;
	projectId?: string | null;
	agentId?: string | null;
}

export interface ProviderInput {
	name: string;
	baseUrl: string;
	apiKey?: string;
	defaultModel: string;
	isDefault?: boolean;
}

export interface UpdateProviderInput extends ProviderInput {
	id: string;
}
