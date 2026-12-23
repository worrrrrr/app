<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import { page } from '$app/state';
	import { Bot, Plus, Trash2, FolderClosed, Wrench, Pencil } from '@lucide/svelte';
	import type { ToolName } from '#lib/types.ts';
	import { TOOL_NAMES } from '#lib/types.ts';
	import { addAgent, getAgentsPage, removeAgent } from '#lib/remote/agent.remote.ts';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Chip from '#lib/components/ui/Chip.svelte';

	const data = $derived(await getAgentsPage());
	const preselectedProjectId = $derived(page.url.searchParams.get('project') ?? '');

	let createOpen = $state(false);
	let deletingId = $state<string | null>(null);
	let busy = $state(false);
	let errorMessage = $state('');

	let name = $state('');
	let description = $state('');
	let systemPrompt = $state('');
	let model = $state('');
	let projectId = $state('');
	let tools = $state<ToolName[]>([...TOOL_NAMES]);

	const deletingAgent = $derived(data.agents.find((agent) => agent.id === deletingId) ?? null);

	const toolLabels: Record<ToolName, string> = {
		read: 'อ่านไฟล์',
		write: 'เขียนไฟล์',
		edit: 'แก้ไขไฟล์',
		glob: 'ค้นหาไฟล์',
		grep: 'ค้นหาในไฟล์',
		shell: 'เทอร์มินัล',
		webfetch: 'เปิดเว็บ',
		websearch: 'ค้นหาเว็บ'
	};

	function openCreate() {
		name = '';
		description = '';
		systemPrompt = '';
		model = '';
		projectId = preselectedProjectId;
		tools = [...TOOL_NAMES];
		errorMessage = '';
		createOpen = true;
	}

	async function handleCreate(event: SubmitEvent) {
		event.preventDefault();
		if (!name.trim()) {
			errorMessage = 'กรุณากรอกชื่อเอเจนต์';
			return;
		}
		if (tools.length === 0) {
			errorMessage = 'เลือกเครื่องมืออย่างน้อยหนึ่งอย่าง';
			return;
		}
		busy = true;
		errorMessage = '';
		try {
			await addAgent({
				name: name.trim(),
				description: description.trim() || undefined,
				systemPrompt: systemPrompt.trim() || undefined,
				model: model.trim() || undefined,
				tools: [...tools],
				projectId: projectId || null
			});
			createOpen = false;
			await refreshAll();
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'สร้างเอเจนต์ไม่สำเร็จ';
		} finally {
			busy = false;
		}
	}

	async function confirmDelete() {
		if (!deletingId) return;
		busy = true;
		try {
			await removeAgent({ id: deletingId });
			deletingId = null;
			await refreshAll();
		} finally {
			busy = false;
		}
	}
</script>

<div class="mx-auto flex h-full max-w-4xl flex-col px-4 text-zinc-800 dark:text-zinc-100">
	<header class="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800">
		<div class="flex items-center gap-2">
			<Bot class="size-4 text-zinc-400" />
			<h1 class="text-sm font-semibold">เอเจนต์</h1>
			<span class="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
				{data.agents.length}
			</span>
		</div>
		<Button variant="primary" size="sm" onclick={openCreate}>
			<Plus class="size-3.5" />
			สร้างเอเจนต์
		</Button>
	</header>

	<main class="min-h-0 flex-1 overflow-y-auto py-4">
		{#if data.agents.length === 0}
			<div class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 py-16 text-center dark:border-zinc-800">
				<Bot class="size-8 text-zinc-300 dark:text-zinc-700" />
				<p class="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-300">ยังไม่มีเอเจนต์</p>
				<p class="mt-1 text-xs text-zinc-400">สร้างเอเจนต์พร้อม system prompt และเครื่องมือที่ต้องการ</p>
				<Button variant="primary" size="sm" class="mt-4" onclick={openCreate}>
					<Plus class="size-3.5" />
					สร้างเอเจนต์แรก
				</Button>
			</div>
		{:else}
			<div class="grid gap-3 sm:grid-cols-2">
				{#each data.agents as agent (agent.id)}
					<article class="group flex flex-col rounded-2xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700">
						<div class="flex items-start justify-between gap-2">
							<a href="/agent/{agent.id}" class="flex min-w-0 items-center gap-2">
								<span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
									<Bot class="size-4" />
								</span>
								<h2 class="truncate text-sm font-semibold text-zinc-900 group-hover:underline dark:text-zinc-50">
									{agent.name}
								</h2>
							</a>
							<div class="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
								<a
									href="/agent/{agent.id}"
									class="flex size-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
									title="แก้ไข"
								>
									<Pencil class="size-3.5" />
								</a>
								<button
									type="button"
									onclick={() => (deletingId = agent.id)}
									class="flex size-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
									title="ลบเอเจนต์"
								>
									<Trash2 class="size-3.5" />
								</button>
							</div>
						</div>

						<p class="mt-2 line-clamp-2 min-h-8 text-xs leading-relaxed text-zinc-400">
							{agent.description || 'ไม่มีคำอธิบาย'}
						</p>

						<div class="mt-3 flex flex-wrap items-center gap-1.5 text-[10px]">
							<span class="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
								{agent.model || data.defaultModel}
							</span>
							{#each agent.tools as tool}
								<Chip size="sm">{toolLabels[tool]}</Chip>
							{/each}
							{#if agent.projectName}
								<Chip size="sm" variant="outline">
									<FolderClosed class="size-3" /> {agent.projectName}
								</Chip>
							{/if}
						</div>

						<div class="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] text-zinc-400 dark:border-zinc-800">
							<span class="inline-flex items-center gap-1">
								<Wrench class="size-3" /> {agent.tools.length} เครื่องมือ
							</span>
							<a href="/agent/{agent.id}" class="font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200">
								ตั้งค่าเอเจนต์ →
							</a>
						</div>
					</article>
				{/each}
			</div>
		{/if}
	</main>
</div>

<Modal open={createOpen} onclose={() => (createOpen = false)} title="สร้างเอเจนต์ใหม่" description="กำหนดบทบาท คำสั่ง และเครื่องมือของเอเจนต์" size="lg">
	<form id="create-agent-form" onsubmit={handleCreate} class="space-y-4">
		<div class="grid gap-3 sm:grid-cols-2">
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">ชื่อเอเจนต์</span>
				<input
					type="text"
					bind:value={name}
					required
					placeholder="เช่น นักพัฒนา Frontend"
					class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				/>
			</label>
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">โปรเจกต์</span>
				<select
					bind:value={projectId}
					class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
				>
					<option value="">ไม่ระบุโปรเจกต์</option>
					{#each data.projects as project (project.id)}
						<option value={project.id}>{project.name}</option>
					{/each}
				</select>
			</label>
		</div>
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">คำอธิบาย</span>
			<input
				type="text"
				bind:value={description}
				placeholder="คำอธิบายสั้น ๆ ว่าเอเจนต์นี้ทำอะไร"
				class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			/>
		</label>
		<div class="grid gap-3 sm:grid-cols-2">
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">โมเดล</span>
				<input
					type="text"
					bind:value={model}
					placeholder={data.defaultModel}
					class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				/>
				<span class="mt-1 block text-[11px] text-zinc-400">เว้นว่างเพื่อใช้โมเดลเริ่มต้นจากผู้ให้บริการ</span>
			</label>
			<fieldset>
				<legend class="mb-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">เครื่องมือ</legend>
				<div class="flex flex-wrap gap-3 pt-1.5">
					{#each Object.entries(toolLabels) as [value, label]}
						<label class="inline-flex cursor-pointer items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300">
							<input type="checkbox" bind:group={tools} value={value as ToolName} class="accent-[var(--accent)]" />
							{label}
						</label>
					{/each}
				</div>
			</fieldset>
		</div>
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">System prompt</span>
			<textarea
				bind:value={systemPrompt}
				rows="5"
				placeholder="บอกบทบาท ข้อจำกัด และสไตล์การตอบของเอเจนต์..."
				class="w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm leading-relaxed outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			></textarea>
		</label>
		{#if errorMessage}
			<p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">{errorMessage}</p>
		{/if}
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (createOpen = false)} disabled={busy}>ยกเลิก</Button>
		<Button variant="primary" type="submit" form="create-agent-form" disabled={busy}>
			{busy ? 'กำลังสร้าง...' : 'สร้างเอเจนต์'}
		</Button>
	{/snippet}
</Modal>

<Modal open={deletingId !== null} onclose={() => (deletingId = null)} title="ลบเอเจนต์นี้?" description="แชทที่ใช้เอเจนต์นี้จะยังอยู่ แต่จะใช้ผู้ช่วยเริ่มต้นแทน" size="sm">
	<p class="text-sm text-zinc-600 dark:text-zinc-300">{deletingAgent?.name ?? ''}</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (deletingId = null)} disabled={busy}>ยกเลิก</Button>
		<Button variant="danger" onclick={confirmDelete} disabled={busy}>
			{busy ? 'กำลังลบ...' : 'ลบเอเจนต์'}
		</Button>
	{/snippet}
</Modal>
