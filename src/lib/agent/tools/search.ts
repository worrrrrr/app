import { readdir, readFile, stat } from 'node:fs/promises';
import { basename, join, relative, resolve, sep } from 'node:path';
import { resolveSafePath } from './read';

const IGNORED_DIRS = new Set([
	'node_modules',
	'.git',
	'.svelte-kit',
	'dist',
	'build',
	'.output',
	'.next',
	'.turbo',
	'.cache',
	'coverage'
]);

const MAX_SCAN_FILES = 5000;
const MAX_GREP_FILE_BYTES = 512_000;

interface WalkOptions {
	maxDepth?: number;
}

async function walkFiles(root: string, startAbs: string, options: WalkOptions = {}) {
	const files: string[] = [];
	const maxDepth = options.maxDepth ?? 12;
	const stack: Array<{ dir: string; depth: number }> = [{ dir: startAbs, depth: 0 }];

	while (stack.length > 0 && files.length < MAX_SCAN_FILES) {
		const current = stack.pop()!;
		let entries;
		try {
			entries = await readdir(current.dir, { withFileTypes: true });
		} catch {
			continue;
		}
		for (const entry of entries) {
			if (files.length >= MAX_SCAN_FILES) break;
			if (entry.isDirectory()) {
				if (IGNORED_DIRS.has(entry.name)) continue;
				if (current.depth >= maxDepth) continue;
				stack.push({ dir: join(current.dir, entry.name), depth: current.depth + 1 });
			} else if (entry.isFile()) {
				files.push(join(current.dir, entry.name));
			}
		}
	}

	return files.filter((file) => file.startsWith(root));
}

function toPosix(path: string) {
	return path.split(sep).join('/');
}

function globToRegExp(glob: string) {
	const pattern = glob.replace(/\\/g, '/');
	let source = '^';
	for (let i = 0; i < pattern.length; i++) {
		const char = pattern[i];
		if (char === '*') {
			if (pattern[i + 1] === '*') {
				i++;
				if (pattern[i + 1] === '/') {
					i++;
					source += '(?:.*/)?';
				} else {
					source += '.*';
				}
			} else {
				source += '[^/]*';
			}
		} else if (char === '?') {
			source += '[^/]';
		} else if (char === '{') {
			const end = pattern.indexOf('}', i);
			if (end !== -1) {
				const options = pattern
					.slice(i + 1, end)
					.split(',')
					.map((option) => option.replace(/[.+^${}()|[\]\\]/g, '\\$&'));
				source += `(?:${options.join('|')})`;
				i = end;
			} else {
				source += '\\{';
			}
		} else {
			source += char.replace(/[.+^${}()|[\]\\]/g, '\\$&');
		}
	}
	return new RegExp(`${source}$`);
}

export interface GlobInput {
	pattern?: string;
	path?: string;
	maxResults?: number;
}

export async function globWorkspace(root: string, input: GlobInput) {
	const startAbs = resolveSafePath(root, input.path || '.');
	const pattern = input.pattern?.trim() || '**/*';
	const regex = globToRegExp(pattern);
	const matchBasename = !pattern.includes('/');
	const maxResults = Math.min(Math.max(input.maxResults ?? 200, 1), 1000);

	const files = await walkFiles(root, startAbs);
	const matches: string[] = [];
	for (const file of files) {
		const rel = toPosix(relative(root, file));
		if (regex.test(rel) || (matchBasename && regex.test(basename(rel)))) {
			matches.push(rel);
			if (matches.length >= maxResults) break;
		}
	}
	matches.sort((a, b) => a.localeCompare(b));
	return {
		pattern,
		path: input.path || '.',
		count: matches.length,
		truncated: matches.length >= maxResults,
		files: matches
	};
}

export interface GrepInput {
	pattern: string;
	path?: string;
	glob?: string;
	caseSensitive?: boolean;
	maxResults?: number;
}

export async function grepWorkspace(root: string, input: GrepInput) {
	const startAbs = resolveSafePath(root, input.path || '.');
	let regex: RegExp;
	try {
		regex = new RegExp(input.pattern, input.caseSensitive ? 'g' : 'gi');
	} catch (error) {
		throw new Error(
			`Invalid regular expression: ${error instanceof Error ? error.message : String(error)}`
		);
	}
	const globRegex = input.glob?.trim() ? globToRegExp(input.glob.trim()) : null;
	const maxResults = Math.min(Math.max(input.maxResults ?? 100, 1), 500);
	const files = await walkFiles(root, startAbs);
	const matches: Array<{ file: string; line: number; text: string }> = [];
	let truncated = false;

	for (const file of files) {
		if (globRegex) {
			const rel = toPosix(relative(root, file));
			if (!globRegex.test(rel) && !globRegex.test(basename(rel))) continue;
		}
		let info;
		try {
			info = await stat(file);
		} catch {
			continue;
		}
		if (info.size > MAX_GREP_FILE_BYTES) continue;
		let content: string;
		try {
			content = await readFile(file, 'utf8');
		} catch {
			continue;
		}
		if (content.includes('\u0000')) continue;
		const lines = content.split(/\r?\n/);
		for (let index = 0; index < lines.length; index++) {
			const line = lines[index];
			regex.lastIndex = 0;
			if (!regex.test(line)) continue;
			matches.push({
				file: toPosix(relative(root, file)),
				line: index + 1,
				text: line.trim().slice(0, 400)
			});
			if (matches.length >= maxResults) {
				truncated = true;
				break;
			}
		}
		if (truncated) break;
	}

	return {
		pattern: input.pattern,
		count: matches.length,
		truncated,
		matches
	};
}
