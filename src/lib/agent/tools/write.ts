import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { resolveSafePath } from './read';

export interface WriteFileInput {
	path: string;
	content: string;
	append?: boolean;
}

export async function writeWorkspaceFile(root: string, input: WriteFileInput) {
	const target = resolveSafePath(root, input.path);
	await mkdir(dirname(target), { recursive: true });
	await writeFile(target, input.content, {
		encoding: 'utf8',
		flag: input.append ? 'a' : 'w'
	});
	return {
		path: input.path,
		bytes: Buffer.byteLength(input.content, 'utf8'),
		appended: Boolean(input.append)
	};
}

export interface EditFileInput {
	path: string;
	oldString: string;
	newString: string;
	replaceAll?: boolean;
}

export async function editWorkspaceFile(root: string, input: EditFileInput) {
	const target = resolveSafePath(root, input.path);
	if (!input.oldString) {
		throw new Error('oldString must not be empty');
	}
	const current = await readFile(target, 'utf8');
	if (!current.includes(input.oldString)) {
		throw new Error(`ไม่พบข้อความที่ต้องการแก้ไขใน "${input.path}"`);
	}
	const occurrences = current.split(input.oldString).length - 1;
	const next = input.replaceAll
		? current.split(input.oldString).join(input.newString)
		: current.replace(input.oldString, input.newString);
	await writeFile(target, next, 'utf8');
	return {
		path: input.path,
		replacements: input.replaceAll ? occurrences : 1,
		bytes: Buffer.byteLength(next, 'utf8')
	};
}
