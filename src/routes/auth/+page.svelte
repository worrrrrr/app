<script lang="ts">
	import { page } from '$app/state';
	import { ShieldCheck, LockKeyhole, LogOut, KeyRound, ArrowLeft, CircleAlert } from '@lucide/svelte';
	import {
		changePassword,
		disablePassword,
		getAuthStatus,
		login,
		logout,
		setupPassword
	} from '#lib/remote/auth.remote.ts';

	const status = $derived(await getAuthStatus());
	const redirectTo = $derived.by(() => {
		const value = page.url.searchParams.get('redirectTo') ?? '/';
		if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/auth')) {
			return '/';
		}
		return value;
	});
</script>

<svelte:head>
	<title>ยืนยันตัวตน · Wor Harness</title>
</svelte:head>

<div class="flex h-full items-center justify-center overflow-y-auto px-4 py-8 text-zinc-800 dark:text-zinc-100">
	<div class="w-full max-w-sm">
		<div class="mb-5 flex items-center justify-center gap-2">
			<span class="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Wor</span>
			<span class="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-widest text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900">
				HARNESS
			</span>
		</div>

		{#if status.enabled && !status.authenticated}
			<section class="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
				<div class="flex size-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
					<LockKeyhole class="size-5" />
				</div>
				<h1 class="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-50">เข้าสู่ระบบ</h1>
				<p class="mt-1 text-xs leading-relaxed text-zinc-400">
					แอปนี้ถูกป้องกันด้วยรหัสผ่าน กรุณากรอกรหัสผ่านเพื่อใช้งานต่อ
				</p>

				<form {...login} class="mt-4 space-y-3">
					<input {...login.fields.redirectTo.as('hidden', redirectTo)} />
					<label class="block">
						<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">รหัสผ่าน</span>
						<input
							{...login.fields._password.as('password')}
							required
							autocomplete="current-password"
							placeholder="••••••••"
							class="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
						/>
					</label>
					{#if login.result?.error}
						<p class="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
							<CircleAlert class="mt-0.5 size-3.5 shrink-0" />
							<span>{login.result.error}</span>
						</p>
					{/if}
					<button
						type="submit"
						disabled={login.pending > 0}
						class="h-10 w-full cursor-pointer rounded-xl bg-accent text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-50"
					>
						{login.pending > 0 ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
					</button>
				</form>
			</section>
		{:else if !status.enabled}
			<section class="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
				<div class="flex size-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
					<ShieldCheck class="size-5" />
				</div>
				<h1 class="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-50">ตั้งรหัสผ่านป้องกันแอป</h1>
				<p class="mt-1 text-xs leading-relaxed text-zinc-400">
					ขณะนี้แอปยังไม่ได้ล็อกด้วยรหัสผ่าน คุณสามารถตั้งรหัสผ่านเพื่อป้องกันการเข้าถึงจากเครื่องอื่นได้
				</p>

				<form {...setupPassword} class="mt-4 space-y-3">
					<input {...setupPassword.fields.redirectTo.as('hidden', redirectTo)} />
					<label class="block">
						<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)</span>
						<input
							{...setupPassword.fields._password.as('password')}
							required
							minlength="6"
							autocomplete="new-password"
							class="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
						/>
					</label>
					<label class="block">
						<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">ยืนยันรหัสผ่าน</span>
						<input
							{...setupPassword.fields._confirm.as('password')}
							required
							minlength="6"
							autocomplete="new-password"
							class="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
						/>
					</label>
					{#if setupPassword.result?.error}
						<p class="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
							<CircleAlert class="mt-0.5 size-3.5 shrink-0" />
							<span>{setupPassword.result.error}</span>
						</p>
					{/if}
					<button
						type="submit"
						disabled={setupPassword.pending > 0}
						class="h-10 w-full cursor-pointer rounded-xl bg-accent text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-50"
					>
						{setupPassword.pending > 0 ? 'กำลังบันทึก...' : 'ตั้งรหัสผ่านและเปิดใช้งาน'}
					</button>
				</form>
				<a
					href="/"
					class="mt-3 flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
				>
					<ArrowLeft class="size-3.5" /> กลับไปหน้าแอป (ไม่ตั้งรหัสผ่าน)
				</a>
			</section>
		{:else}
			<section class="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
				<div class="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
					<ShieldCheck class="size-5" />
				</div>
				<h1 class="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-50">บัญชีและการป้องกันแอป</h1>
				<p class="mt-1 text-xs leading-relaxed text-zinc-400">
					คุณเข้าสู่ระบบอยู่ และแอปถูกป้องกันด้วยรหัสผ่านแล้ว
				</p>

				<form {...logout} class="mt-4">
					<button
						type="submit"
						disabled={logout.pending > 0}
						class="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-zinc-200 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
					>
						<LogOut class="size-4" /> ออกจากระบบ
					</button>
				</form>

				<div class="my-5 h-px bg-zinc-100 dark:bg-zinc-800"></div>

				<h2 class="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
					<KeyRound class="size-3.5" /> เปลี่ยนรหัสผ่าน
				</h2>
				<form {...changePassword} class="mt-3 space-y-3">
					<input
						{...changePassword.fields._current.as('password')}
						required
						placeholder="รหัสผ่านปัจจุบัน"
						autocomplete="current-password"
						class="h-9 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
					/>
					<input
						{...changePassword.fields._password.as('password')}
						required
						minlength="6"
						placeholder="รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)"
						autocomplete="new-password"
						class="h-9 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
					/>
					<input
						{...changePassword.fields._confirm.as('password')}
						required
						minlength="6"
						placeholder="ยืนยันรหัสผ่านใหม่"
						autocomplete="new-password"
						class="h-9 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
					/>
					{#if changePassword.result?.error}
						<p class="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
							<CircleAlert class="mt-0.5 size-3.5 shrink-0" />
							<span>{changePassword.result.error}</span>
						</p>
					{/if}
					{#if changePassword.result?.success}
						<p class="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400">
							เปลี่ยนรหัสผ่านเรียบร้อยแล้ว
						</p>
					{/if}
					<button
						type="submit"
						disabled={changePassword.pending > 0}
						class="h-9 w-full cursor-pointer rounded-xl bg-accent text-xs font-medium text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-50"
					>
						เปลี่ยนรหัสผ่าน
					</button>
				</form>

				<details class="mt-4 rounded-xl border border-zinc-200 px-3 py-2.5 text-xs dark:border-zinc-800">
					<summary class="cursor-pointer font-medium text-red-500">ปิดการป้องกันด้วยรหัสผ่าน</summary>
					<form {...disablePassword} class="mt-3 space-y-2">
						<input
							{...disablePassword.fields._current.as('password')}
							required
							placeholder="ยืนยันรหัสผ่านปัจจุบัน"
							class="h-9 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
						/>
						{#if disablePassword.result?.error}
							<p class="text-[11px] text-red-500">{disablePassword.result.error}</p>
						{/if}
						<button
							type="submit"
							disabled={disablePassword.pending > 0}
							class="h-9 w-full cursor-pointer rounded-xl bg-red-50 text-xs font-medium text-red-600 ring-1 ring-red-200 transition-colors hover:bg-red-100 disabled:opacity-50 dark:bg-red-950/40 dark:text-red-400 dark:ring-red-900"
						>
							ปิดการป้องกัน
						</button>
					</form>
				</details>

				<a
					href="/"
					class="mt-4 flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
				>
					<ArrowLeft class="size-3.5" /> กลับไปหน้าแอป
				</a>
			</section>
		{/if}
	</div>
</div>
