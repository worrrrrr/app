import { getRequestEvent, query } from '$app/server';
import { requireLogin } from '#lib/server/auth.ts';
import {
	getDefaultProvider,
	hasPassword,
	listAgents,
	listChats,
	listProjects,
	listProviders
} from '#lib/server/database.ts';

export const getShellData = query(async () => {
	requireLogin();
	const event = getRequestEvent();
	return {
		projects: listProjects(),
		chats: listChats({ limit: 25 }),
		agents: listAgents(),
		providers: listProviders().map((provider) => ({
			id: provider.id,
			name: provider.name,
			defaultModel: provider.defaultModel,
			isDefault: provider.isDefault
		})),
		auth: {
			enabled: hasPassword(),
			authenticated: Boolean(event.locals.authenticated)
		}
	};
});

export const getHomeData = query(async () => {
	requireLogin();
	const provider = getDefaultProvider();
	return {
		projects: listProjects().map((project) => ({
			id: project.id,
			name: project.name,
			path: project.path,
			icon: project.icon,
			color: project.color,
			chatCount: project.chatCount
		})),
		agents: listAgents().map((agent) => ({
			id: agent.id,
			name: agent.name,
			projectId: agent.projectId,
			tools: agent.tools
		})),
		provider: {
			name: provider.name,
			model: provider.defaultModel,
			baseUrl: provider.baseUrl
		}
	};
});
