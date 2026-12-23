import { error, redirect } from '@sveltejs/kit';
import { form, getRequestEvent, query } from '$app/server';
import { z } from 'zod';
import {
	SESSION_COOKIE,
	createSession,
	deleteSession,
	hasPassword,
	removePassword,
	setPassword,
	verifyAndLogin,
	verifyPassword
} from '#lib/server/auth.ts';
import { getSetting } from '#lib/server/database.ts';

const COOKIE_OPTIONS = {
	path: '/',
	httpOnly: true,
	sameSite: 'lax' as const,
	maxAge: 60 * 60 * 24 * 30
};

function safeRedirect(value: string | undefined) {
	if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/auth')) {
		return '/';
	}
	return value;
}

function setSessionCookie(token: string, secure: boolean) {
	const event = getRequestEvent();
	event.cookies.set(SESSION_COOKIE, token, { ...COOKIE_OPTIONS, secure });
}

export const getAuthStatus = query(async () => {
	const event = getRequestEvent();
	return {
		enabled: hasPassword(),
		authenticated: Boolean(event.locals.authenticated)
	};
});

export const setupPassword = form(
	z.object({
		_password: z.string(),
		_confirm: z.string(),
		redirectTo: z.string().optional()
	}),
	async ({ _password, _confirm, redirectTo }) => {
		if (hasPassword()) {
			return { error: 'มีการตั้งรหัสผ่านไว้แล้ว' };
		}
		if (_password.length < 6) {
			return { error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' };
		}
		if (_password !== _confirm) {
			return { error: 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน' };
		}
		setPassword(_password);
		const event = getRequestEvent();
		const token = createSession();
		setSessionCookie(token, event.url.protocol === 'https:');
		redirect(303, safeRedirect(redirectTo));
	}
);

export const login = form(
	z.object({
		_password: z.string(),
		redirectTo: z.string().optional()
	}),
	async ({ _password, redirectTo }) => {
		const event = getRequestEvent();
		const token = verifyAndLogin(_password);
		if (!token) {
			return { error: 'รหัสผ่านไม่ถูกต้อง' };
		}
		setSessionCookie(token, event.url.protocol === 'https:');
		redirect(303, safeRedirect(redirectTo));
	}
);

export const logout = form(async () => {
	const event = getRequestEvent();
	const token = event.cookies.get(SESSION_COOKIE);
	deleteSession(token);
	event.cookies.delete(SESSION_COOKIE, { path: '/' });
	redirect(303, '/auth');
});

export const changePassword = form(
	z.object({
		_current: z.string(),
		_password: z.string(),
		_confirm: z.string()
	}),
	async ({ _current, _password, _confirm }) => {
		const event = getRequestEvent();
		if (!hasPassword() || !event.locals.authenticated) {
			error(401, 'กรุณาเข้าสู่ระบบก่อนเปลี่ยนรหัสผ่าน');
		}
		const stored = getSetting('auth.password_hash') ?? '';
		if (!verifyPassword(_current, stored)) {
			return { error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' };
		}
		if (_password.length < 6) {
			return { error: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' };
		}
		if (_password !== _confirm) {
			return { error: 'รหัสผ่านใหม่และยืนยันไม่ตรงกัน' };
		}
		setPassword(_password);
		const token = createSession();
		setSessionCookie(token, event.url.protocol === 'https:');
		return { success: true };
	}
);

export const disablePassword = form(
	z.object({ _current: z.string() }),
	async ({ _current }) => {
		const event = getRequestEvent();
		if (!hasPassword() || !event.locals.authenticated) {
			error(401, 'กรุณาเข้าสู่ระบบก่อน');
		}
		const stored = getSetting('auth.password_hash') ?? '';
		if (!verifyPassword(_current, stored)) {
			return { error: 'รหัสผ่านไม่ถูกต้อง' };
		}
		removePassword();
		event.cookies.delete(SESSION_COOKIE, { path: '/' });
		redirect(303, '/auth');
	}
);
