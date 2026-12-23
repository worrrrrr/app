import { spawn } from 'node:child_process';

export interface ShellInput {
	command: string;
	timeoutMs?: number;
	cwd?: string;
}

const MAX_OUTPUT = 60_000;

function appendLimited(current: string, chunk: string) {
	if (current.length >= MAX_OUTPUT) return current;
	const next = current + chunk;
	return next.length > MAX_OUTPUT ? `${next.slice(0, MAX_OUTPUT)}\n... (output truncated)` : next;
}

export async function runShellCommand(root: string, input: ShellInput) {
	const timeoutMs = Math.min(Math.max(input.timeoutMs ?? 20_000, 1_000), 120_000);
	const cwd = input.cwd ? input.cwd : root;

	return new Promise<{
		command: string;
		cwd: string;
		exitCode: number | null;
		stdout: string;
		stderr: string;
		timedOut: boolean;
	}>((resolvePromise) => {
		let stdout = '';
		let stderr = '';
		let timedOut = false;
		let settled = false;

		const child = spawn(input.command, {
			cwd,
			shell: true,
			windowsHide: true,
			env: {
				...process.env,
				NO_COLOR: '1',
				FORCE_COLOR: '0'
			}
		});

		const finish = (exitCode: number | null) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			resolvePromise({
				command: input.command,
				cwd,
				exitCode,
				stdout: stdout.trimEnd(),
				stderr: stderr.trimEnd(),
				timedOut
			});
		};

		const timer = setTimeout(() => {
			timedOut = true;
			try {
				child.kill();
			} catch {
				// ignore kill errors
			}
			finish(null);
		}, timeoutMs);

		child.stdout?.on('data', (data) => {
			stdout = appendLimited(stdout, String(data));
		});
		child.stderr?.on('data', (data) => {
			stderr = appendLimited(stderr, String(data));
		});
		child.on('error', (error) => {
			stderr = appendLimited(stderr, error.message);
			finish(null);
		});
		child.on('close', (code) => finish(code));
	});
}
