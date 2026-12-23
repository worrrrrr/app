<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import {
		Settings,
		Plus,
		Trash2,
		Pencil,
		CheckCircle2,
		XCircle,
		LoaderCircle,
		Star,
		PlugZap,
		KeyRound,
		Palette
	} from '@lucide/svelte';
	import type { ProviderConfig } from '#lib/types.ts';
	import {
		addProvider,
		checkProvider,
		editProvider,
		getProviders,
		makeProviderDefault,
		removeProvider
	} from '#lib/remote/agent.remote.ts';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';

	const data = $derived({ providers: await getProviders() });

	let createOpen = $state(false);
	let editOpen = $state(false);
	let deleteOpen = $state(false);
	let editingProvider = $state<ProviderConfig | null>(null);
	let deletingProvider = $state<ProviderConfig | null>(null);

	let busy = $state(false);
	let errorMessage = $state('');

	let name = $state('');
	let baseUrl = $state('');
	let apiKey = $state('');
	let defaultModel = $state('');
	let isDefault = $state(false);

	type TestState = {
		status: 'testing' | 'ok' | 'error';
		models: string[];
		error: string;
	};
	let testResults = $state<Record<string, TestState>>({});

	function openCreate() {
		name = '';
		baseUrl = 'http://127.0.0.1:11434';
		apiKey = '';
		defaultModel = '';
		isDefault = data.providers.length === 0;
		errorMessage = '';
		createOpen = true;
	}

	function openEdit(provider: ProviderConfig) {
		editingProvider = provider;
		name = provider.name;
		baseUrl = provider.baseUrl;
		apiKey = '';
		defaultModel = provider.defaultModel;
		isDefault = provider.isDefault;
		errorMessage = '';
		editOpen = true;
	}

	async function handleCreate(event: SubmitEvent) {
		event.preventDefault();
		if (!name.trim() || !baseUrl.trim() || !defaultModel.trim()) {
			errorMessage = 'กรุณากรอกชื่อ, URL และโมเดลเริ่มต้น';
			return;
		}
		busy = true;
		errorMessage = '';
		try {
			await addProvider({
				name: name.trim(),
				baseUrl: baseUrl.trim(),
				apiKey: apiKey.trim() || undefined,
				defaultModel: defaultModel.trim(),
				isDefault
			});
			createOpen = false;
			await refreshAll();
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'เพิ่มผู้ให้บริการไม่สำเร็จ';
		} finally {
			busy = false;
		}
	}

	async function handleEdit(event: SubmitEvent) {
		event.preventDefault();
		if (!editingProvider) return;
		if (!name.trim() || !baseUrl.trim() || !defaultModel.trim()) {
			errorMessage = 'กรุณากรอกชื่อ, URL และโมเดลเริ่มต้น';
			return;
		}
		busy = true;
		errorMessage = '';
		try {
			await editProvider({
				id: editingProvider.id,
				name: name.trim(),
				baseUrl: baseUrl.trim(),
				apiKey: apiKey.trim() || editingProvider.apiKey,
				defaultModel: defaultModel.trim(),
				isDefault
			});
			editOpen = false;
			editingProvider = null;
			await refreshAll();
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'บันทึกไม่สำเร็จ';
		} finally {
			busy = false;
		}
	}

	async function testConnection(provider: ProviderConfig) {
		testResults[provider.id] = { status: 'testing', models: [], error: '' };
		try {
			const result = await checkProvider({ baseUrl: provider.baseUrl, apiKey: provider.apiKey });
			testResults[provider.id] = result.connected
				? { status: 'ok', models: result.models, error: '' }
				: { status: 'error', models: [], error: result.error ?? 'เชื่อมต่อไม่สำเร็จ' };
		} catch (error) {
			testResults[provider.id] = {
				status: 'error',
				models: [],
				error: error instanceof Error ? error.message : 'เชื่อมต่อไม่สำเร็จ'
			};
		}
	}

	async function handleSetDefault(provider: ProviderConfig) {
		busy = true;
		try {
			await makeProviderDefault({ id: provider.id });
			await refreshAll();
		} finally {
			busy = false;
		}
	}

	async function confirmDelete() {
		if (!deletingProvider) return;
		busy = true;
		try {
			await removeProvider({ id: deletingProvider.id });
			deleteOpen = false;
			deletingProvider = null;
			await refreshAll();
		} finally {
			busy = false;
		}
	}
</script>

<div class="mx-auto flex h-full max-w-3xl flex-col px-4 text-zinc-800 dark:text-zinc-100">
	<header class="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800">
		<div class="flex items-center gap-2">
			<Settings class="size-4 text-zinc-400" />
			<h1 class="text-sm font-semibold">ผู้ให้บริการโมเดล</h1>
		</div>
		<div class="flex items-center gap-1.5">
			<a
				href="/settings/appearance"
				class="flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
			>
				<Palette class="size-3.5" />
				การแสดงผล
			</a>
			<Button variant="primary" size="sm" onclick={openCreate}>
				<Plus class="size-3.5" />
				เพิ่มผู้ให้บริการ
			</Button>
		</div>
	</header>

	<main class="min-h-0 flex-1 space-y-3 overflow-y-auto py-4">
		<div class="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-3 text-xs leading-relaxed text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400">
			<p class="font-medium text-zinc-700 dark:text-zinc-200">รองรับ Ollama (local / remote)</p>
			<p class="mt-1">
				ตรวจสอบว่าเปิดเซิร์ฟเวอร์ Ollama ไว้แล้ว (ค่าเริ่มต้น <span class="font-mono">http://127.0.0.1:11434</span>) และมีโมเดลที่ต้องการติดตั้งไว้ เช่น <span class="font-mono">ollama pull lfm3:1.7b</span>
			</p>
		</div>

		{#each data.providers as provider (provider.id)}
			{@render providerCard(provider, testResults[provider.id])}
		{/each}
	</main>
</div>

{#snippet providerCard(provider: ProviderConfig, test: TestState | undefined)}
			<article class="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
				<div class="flex items-start justify-between gap-3">
					<div class="min-w-0">
						<div class="flex flex-wrap items-center gap-2">
							<h2 class="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-50">
								{provider.name}
							</h2>
							{#if provider.isDefault}
								<span class="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
									<Star class="size-2.5 fill-current" /> ค่าเริ่มต้น
								</span>
							{/if}
						</div>
						<p class="mt-1.5 flex items-center gap-1.5 truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
							<PlugZap class="size-3 shrink-0" /> {provider.baseUrl}
						</p>
						<p class="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
							โมเดลเริ่มต้น: <span class="font-mono text-zinc-700 dark:text-zinc-200">{provider.defaultModel}</span>
						</p>
						{#if provider.apiKey}
							<p class="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-400">
								<KeyRound class="size-3" /> ตั้งค่า API key แล้ว
							</p>
						{/if}
					</div>
					<div class="flex shrink-0 items-center gap-0.5">
						<Button variant="secondary" size="sm" onclick={() => testConnection(provider)} disabled={test?.status === 'testing'}>
							{#if test?.status === 'testing'}
								<LoaderCircle class="size-3.5 animate-spin" /> กำลังทดสอบ
							{:else}
								<PlugZap class="size-3.5" /> ทดสอบ
							{/if}
						</Button>
						<button
							type="button"
							onclick={() => openEdit(provider)}
							class="flex size-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
							title="แก้ไข"
						>
							<Pencil class="size-3.5" />
						</button>
						<button
							type="button"
							onclick={() => {
								deletingProvider = provider;
								deleteOpen = true;
							}}
							class="flex size-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
							title="ลบ"
						>
							<Trash2 class="size-3.5" />
						</button>
					</div>
				</div>

				{#if test}
					<div class="mt-3 rounded-xl border px-3 py-2.5 text-xs {test.status === 'ok'
						? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400'
						: test.status === 'error'
							? 'border-red-200 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400'
							: 'border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900'}">
						{#if test.status === 'testing'}
							<p class="flex items-center gap-2">
								<LoaderCircle class="size-3.5 animate-spin" /> กำลังตรวจสอบการเชื่อมต่อ...
							</p>
						{:else if test.status === 'ok'}
							<p class="flex items-center gap-1.5 font-medium">
								<CheckCircle2 class="size-3.5" /> เชื่อมต่อสำเร็จ
							</p>
							{#if test.models.length > 0}
								<div class="mt-2 flex flex-wrap gap-1">
									{#each test.models as model}
										<span class="rounded-md bg-white/70 px-1.5 py-0.5 font-mono text-[10px] text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
											{model}
										</span>
									{/each}
								</div>
							{:else}
								<p class="mt-1 text-[11px] opacity-80">ไม่พบโมเดลในเซิร์ฟเวอร์นี้</p>
							{/if}
						{:else}
							<p class="flex items-center gap-1.5 font-medium">
								<XCircle class="size-3.5" /> เชื่อมต่อไม่สำเร็จ
							</p>
							<p class="mt-1 font-mono text-[10px] break-all opacity-80">{test.error}</p>
						{/if}
					</div>
				{/if}

				{#if !provider.isDefault}
					<div class="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
						<Button variant="ghost" size="sm" onclick={() => handleSetDefault(provider)} disabled={busy}>
							<Star class="size-3.5" />
							ตั้งเป็นผู้ให้บริการเริ่มต้น
						</Button>
					</div>
				{/if}
			</article>
{/snippet}

<Modal open={createOpen} onclose={() => (createOpen = false)} title="เพิ่มผู้ให้บริการ" description="เพิ่มเซิร์ฟเวอร์ Ollama ที่ต้องการใช้งาน">
	<form id="create-provider-form" onsubmit={handleCreate} class="space-y-3.5">
		<div class="grid gap-3 sm:grid-cols-2">
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">ชื่อผู้ให้บริการ</span>
				<input
					type="text"
					bind:value={name}
					required
					placeholder="Ollama (local)"
					class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				/>
			</label>
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">โมเดลเริ่มต้น</span>
				<input
					type="text"
					bind:value={defaultModel}
					required
					placeholder="lfm3:1.7b"
					class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				/>
			</label>
		</div>
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Base URL</span>
			<input
				type="url"
				bind:value={baseUrl}
				required
				placeholder="http://127.0.0.1:11434"
				class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			/>
		</label>
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">API key (ไม่บังคับ)</span>
			<input
				type="password"
				bind:value={apiKey}
				placeholder="สำหรับ Ollama Cloud หรือพร็อกซีที่ต้องยืนยันตัวตน"
				class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			/>
		</label>
		<label class="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
			<input type="checkbox" bind:checked={isDefault} class="accent-[var(--accent)]" />
			ตั้งเป็นผู้ให้บริการเริ่มต้น
		</label>
		{#if errorMessage}
			<p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">{errorMessage}</p>
		{/if}
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (createOpen = false)} disabled={busy}>ยกเลิก</Button>
		<Button variant="primary" type="submit" form="create-provider-form" disabled={busy}>
			{busy ? 'กำลังบันทึก...' : 'เพิ่มผู้ให้บริการ'}
		</Button>
	{/snippet}
</Modal>

<Modal open={editOpen} onclose={() => (editOpen = false)} title="แก้ไขผู้ให้บริการ">
	<form id="edit-provider-form" onsubmit={handleEdit} class="space-y-3.5">
		<div class="grid gap-3 sm:grid-cols-2">
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">ชื่อผู้ให้บริการ</span>
				<input
					type="text"
					bind:value={name}
					required
					class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				/>
			</label>
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">โมเดลเริ่มต้น</span>
				<input
					type="text"
					bind:value={defaultModel}
					required
					class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				/>
			</label>
		</div>
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">Base URL</span>
			<input
				type="url"
				bind:value={baseUrl}
				required
				class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			/>
		</label>
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">API key ใหม่ (เว้นว่างเพื่อใช้ค่าเดิม)</span>
			<input
				type="password"
				bind:value={apiKey}
				placeholder={editingProvider?.apiKey ? 'ตั้งค่าไว้แล้ว — เว้นว่างเพื่อคงค่าเดิม' : 'ไม่บังคับ'}
				class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			/>
		</label>
		<label class="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
			<input type="checkbox" bind:checked={isDefault} class="accent-[var(--accent)]" />
			ตั้งเป็นผู้ให้บริการเริ่มต้น
		</label>
		{#if errorMessage}
			<p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">{errorMessage}</p>
		{/if}
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (editOpen = false)} disabled={busy}>ยกเลิก</Button>
		<Button variant="primary" type="submit" form="edit-provider-form" disabled={busy}>
			{busy ? 'กำลังบันทึก...' : 'บันทึก'}
		</Button>
	{/snippet}
</Modal>

<Modal open={deleteOpen} onclose={() => (deleteOpen = false)} title="ลบผู้ให้บริการนี้?" description="แชทที่ใช้อยู่จะไม่ถูกลบ แต่ผู้ให้บริการเริ่มต้นอาจเปลี่ยน" size="sm">
	<p class="text-sm text-zinc-600 dark:text-zinc-300">{deletingProvider?.name ?? ''}</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (deleteOpen = false)} disabled={busy}>ยกเลิก</Button>
		<Button variant="danger" onclick={confirmDelete} disabled={busy}>
			{busy ? 'กำลังลบ...' : 'ลบผู้ให้บริการ'}
		</Button>
	{/snippet}
</Modal>
