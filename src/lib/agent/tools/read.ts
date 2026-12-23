import { readFile, stat } from 'node:fs/promises';
import { isAbsolute, relative, resolve } from 'node:path';

export function resolveSafePath(root: string, target: string): string {
	const rootAbs = resolve(root);
	const targetAbs = isAbsolute(target) ? resolve(target) : resolve(rootAbs, target);
	const rel = relative(rootAbs, targetAbs);
	if (rel.startsWith('..') || isAbsolute(rel)) {
		throw new Error(`Path "${target}" is outside of the workspace.`);
	}
	return targetAbs;
}

export interface ReadFileInput {
	path: string;
	startLine?: number;
	endLine?: number;
	maxLines?: number;
}

export async function readWorkspaceFile(root: string, input: ReadFileInput) {
	const target = resolveSafePath(root, input.path);
	const info = await stat(target);
	if (!info.isFile()) {
		throw new Error(`"${input.path}" is not a file.`);
	}
	const maxBytes = 120_000;
	if (info.size > maxBytes * 4) {
		throw new Error(
			`File is too large (${Math.round(info.size / 1024)} KB). Limit is ${Math.round(maxBytes / 1024)} KB.`
		);
	}
	const raw = await readFile(target, 'utf8');
	if (raw.includes('\u0000')) {
		throw new Error(`"${input.path}" appears to be a binary file.`);
	}
	const allLines = raw.split(/\r?\n/);
	const totalLines = allLines.length;
	const maxLines = Math.min(Math.max(input.maxLines ?? 400, 1), 1000);
	const start = Math.max((input.startLine ?? 1) - 1, 0);
	const end = Math.min(input.endLine ?? start + maxLines, totalLines);
	const selected = allLines.slice(start, end);
	const content = selected.join('\n');
	const truncated = content.length > maxBytes;
	return {
		path: input.path,
		content: truncated ? `${content.slice(0, maxBytes)}\n... (truncated)` : content,
		startLine: start + 1,
		endLine: Math.max(start + selected.length, start + 1),
		totalLines,
		truncated: truncated || end < totalLines
	};
}
