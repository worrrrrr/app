import { command, query } from '$app/server';
import { z } from 'zod';
import { requireLogin, requireLoginForCommand } from '#lib/server/auth.ts';
import {
	createProject,
	deleteProject,
	getProject,
	listAgents,
	listChats,
	listProjects,
	updateProject
} from '#lib/server/database.ts';

const projectInput = z.object({
	name: z.string().trim().min(1, 'กรุณากรอกชื่อโปรเจกต์').max(100),
	description: z.string().max(2000).optional(),
	path: z.string().max(1000).optional(),
	icon: z.string().max(40).optional(),
	color: z.string().max(40).optional()
});

export const getProjects = query(async () => {
	requireLogin();
	return listProjects();
});

export const getProjectById = query(z.object({ id: z.string().min(1) }), async ({ id }) => {
	requireLogin();
	return getProject(id);
});

export const getProjectDetail = query(z.object({ id: z.string().min(1) }), async ({ id }) => {
	requireLogin();
	const project = getProject(id);
	if (!project) return null;
	return {
		project,
		chats: listChats({ projectId: id }),
		agents: listAgents(id)
	};
});

export const addProject = command(projectInput, async (input) => {
	requireLoginForCommand();
	return createProject(input);
});

export const editProject = command(
	projectInput.extend({ id: z.string().min(1) }),
	async (input) => {
		requireLoginForCommand();
		const project = updateProject(input);
		if (!project) throw new Error('ไม่พบโปรเจกต์ที่ต้องการแก้ไข');
		return project;
	}
);

export const removeProject = command(z.object({ id: z.string().min(1) }), async ({ id }) => {
	requireLoginForCommand();
	return deleteProject(id);
});
