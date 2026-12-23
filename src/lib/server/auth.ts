import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { error, redirect } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';
import {
	clearAllSessions,
	createSession,
	deleteSession,
	getSetting,
	hasPassword,
	isValidSession,
	setSetting
} from './database';

export const SESSION_COOKIE = 'wor_session';

export function hashPassword(password: string): string {
	const salt = randomBytes(16).toString('hex');
	const derived = scryptSync(password, salt, 64).toString('hex');
	return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
	const [salt, hash] = stored.split(':');
	if (!salt || !hash) return false;
	try {
		const derived = scryptSync(password, salt, 64);
		const expected = Buffer.from(hash, 'hex');
		return derived.length === expected.length && timingSafeEqual(derived, expected);
	} catch {
		return false;
	}
}

export function setPassword(password: string): void {
	setSetting('auth.password_hash', hashPassword(password));
	clearAllSessions();
}

export function verifyAndLogin(password: string): string | null {
	const stored = getSetting('auth.password_hash');
	if (!stored || !verifyPassword(password, stored)) return null;
	const token = createSession();
	return token;
}

export function removePassword(): void {
	setSetting('auth.password_hash', '');
	clearAllSessions();
}

export function requireLogin(): void {
	if (!hasPassword()) return;
	const { locals } = getRequestEvent();
	if (!locals.authenticated) {
		redirect(303, '/auth');
	}
}

export function requireLoginForCommand(): void {
	if (!hasPassword()) return;
	const { locals } = getRequestEvent();
	if (!locals.authenticated) {
		error(401, 'กรุณาเข้าสู่ระบบก่อนใช้งาน');
	}
}

export { hasPassword, isValidSession, deleteSession, createSession };
