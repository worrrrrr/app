import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { SESSION_COOKIE, hasPassword, isValidSession } from '#lib/server/auth.ts';

export const handle: Handle = async ({ event, resolve }) => {
	const token = event.cookies.get(SESSION_COOKIE);
	event.locals.authenticated = isValidSession(token);

	const authEnabled = hasPassword();
	const path = event.url.pathname;
	const isRemote = event.isRemoteRequest || path.includes('/remote/');

	if (authEnabled && !event.locals.authenticated) {
		// Remote functions enforce authentication themselves via requireLogin helpers.
		if (isRemote) {
			return resolve(event);
		}
		if (path.startsWith('/api/')) {
			return new Response(JSON.stringify({ message: 'กรุณาเข้าสู่ระบบก่อนใช้งาน' }), {
				status: 401,
				headers: { 'content-type': 'application/json; charset=utf-8' }
			});
		}

		const isStaticAsset =
			path.startsWith('/_app/immutable/') ||
			path.startsWith('/@') ||
			path.startsWith('/node_modules/') ||
			path.startsWith('/src/') ||
			path === '/favicon.svg';
		const isPublicPage = path === '/auth' || path === '/robots.txt';

		if (!isPublicPage && !isStaticAsset) {
			throw redirect(303, `/auth?redirectTo=${encodeURIComponent(path)}`);
		}
	}

	if (!authEnabled && path === '/auth' && event.locals.authenticated) {
		throw redirect(303, '/');
	}

	return resolve(event);
};
