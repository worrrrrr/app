<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import { FolderClosed, Plus, Trash2, MessageSquare, Bot, FolderOpen, Pencil } from '@lucide/svelte';
	import { addProject, getProjects, removeProject } from '#lib/remote/project.remote.ts';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';

	const data = $derived({ projects: await getProjects() });

	let createOpen = $state(false);
	let deletingId = $state<string | null>(null);
	let busy = $state(false);
	let errorMessage = $state('');

	let name = $state('');
	let description = $state('');
	let path = $state('');

	const deletingProject = $derived(
		data.projects.find((project) => project.id === deletingId) ?? null
	);

	function openCreate() {
		name = '';
		description = '';
		path = '';
		errorMessage = '';
		createOpen = true;
	}

	async function handleCreate(event: SubmitEvent) {
		event.preventDefault();
		if (!name.trim()) {
			errorMessage = 'กรุณากรอกชื่อโปรเจกต์';
			return;
		}
		busy = true;
		errorMessage = '';
		try {
			await addProject({
				name: name.trim(),
				description: description.trim() || undefined,
				path: path.trim() || undefined
			});
			createOpen = false;
			await refreshAll();
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'สร้างโปรเจกต์ไม่สำเร็จ';
		} finally {
			busy = false;
		}
	}

	async function confirmDelete() {
		if (!deletingId) return;
		busy = true;
		try {
			await removeProject({ id: deletingId });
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
			<FolderClosed class="size-4 text-zinc-400" />
			<h1 class="text-sm font-semibold">โปรเจกต์</h1>
			<span class="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
				{data.projects.length}
			</span>
		</div>
		<Button variant="primary" size="sm" onclick={openCreate}>
			<Plus class="size-3.5" />
			สร้างโปรเจกต์
		</Button>
	</header>

	<main class="min-h-0 flex-1 overflow-y-auto py-4">
		{#if data.projects.length === 0}
			<div class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 py-16 text-center dark:border-zinc-800">
				<FolderClosed class="size-8 text-zinc-300 dark:text-zinc-700" />
				<p class="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-300">ยังไม่มีโปรเจกต์</p>
				<p class="mt-1 text-xs text-zinc-400">สร้างโปรเจกต์เพื่อกำหนดโฟลเดอร์ทำงานให้เอเจนต์</p>
				<Button variant="primary" size="sm" class="mt-4" onclick={openCreate}>
					<Plus class="size-3.5" />
					สร้างโปรเจกต์แรก
				</Button>
			</div>
		{:else}
			<div class="grid gap-3 sm:grid-cols-2">
				{#each data.projects as project (project.id)}
					<article class="group flex flex-col rounded-2xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700">
						<div class="flex items-start justify-between gap-2">
							<a href="/project/{project.id}" class="flex min-w-0 items-center gap-2">
								<span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
									<FolderClosed class="size-4" />
								</span>
								<h2 class="truncate text-sm font-semibold text-zinc-900 group-hover:underline dark:text-zinc-50">
									{project.name}
								</h2>
							</a>
							<div class="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
								<a
									href="/project/{project.id}"
									class="flex size-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
									title="แก้ไข"
								>
									<Pencil class="size-3.5" />
								</a>
								<button
									type="button"
									onclick={() => (deletingId = project.id)}
									class="flex size-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
									title="ลบโปรเจกต์"
								>
									<Trash2 class="size-3.5" />
								</button>
							</div>
						</div>

						<p class="mt-2 line-clamp-2 min-h-8 text-xs leading-relaxed text-zinc-400">
							{project.description || 'ไม่มีคำอธิบาย'}
						</p>

						{#if project.path}
							<div class="mt-3 flex items-center gap-1.5 rounded-lg bg-zinc-50 px-2 py-1.5 font-mono text-[10px] text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
								<FolderOpen class="size-3 shrink-0" />
								<span class="truncate" title={project.path}>{project.path}</span>
							</div>
						{/if}

						<div class="mt-3 flex items-center gap-3 border-t border-zinc-100 pt-3 text-[11px] text-zinc-400 dark:border-zinc-800">
							<span class="inline-flex items-center gap-1">
								<MessageSquare class="size-3" /> {project.chatCount} แชท
							</span>
							<span class="inline-flex items-center gap-1">
								<Bot class="size-3" /> {project.agentCount} เอเจนต์
							</span>
							<a href="/project/{project.id}" class="ml-auto font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200">
								เปิดโปรเจกต์ →
							</a>
						</div>
					</article>
				{/each}
			</div>
		{/if}
	</main>
</div>

<Modal open={createOpen} onclose={() => (createOpen = false)} title="สร้างโปรเจกต์ใหม่" description="กำหนดชื่อและโฟลเดอร์ทำงานสำหรับโปรเจกต์">
	<form id="create-project-form" onsubmit={handleCreate} class="space-y-4">
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">ชื่อโปรเจกต์</span>
			<input
				type="text"
				bind:value={name}
				required
				placeholder="เช่น เว็บไซต์บริษัท"
				class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			/>
		</label>
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">คำอธิบาย</span>
			<textarea
				bind:value={description}
				rows="2"
				placeholder="รายละเอียดสั้น ๆ ของโปรเจกต์"
				class="w-full resize-none rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			></textarea>
		</label>
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">โฟลเดอร์ทำงาน (workspace path)</span>
			<input
				type="text"
				bind:value={path}
				placeholder="เช่น C:\Users\you\projects\my-app (เว้นว่างเพื่อใช้โฟลเดอร์ปัจจุบัน)"
				class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			/>
			<span class="mt-1 block text-[11px] text-zinc-400">
				เครื่องมืออ่าน/เขียนไฟล์และเทอร์มินัลจะถูกจำกัดอยู่ภายในโฟลเดอร์นี้
			</span>
		</label>
		{#if errorMessage}
			<p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">{errorMessage}</p>
		{/if}
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (createOpen = false)} disabled={busy}>ยกเลิก</Button>
		<Button variant="primary" type="submit" form="create-project-form" disabled={busy}>
			{busy ? 'กำลังสร้าง...' : 'สร้างโปรเจกต์'}
		</Button>
	{/snippet}
</Modal>

<Modal
	open={deletingId !== null}
	onclose={() => (deletingId = null)}
	title="ลบโปรเจกต์นี้?"
	description="แชทและเอเจนต์ที่เกี่ยวข้องจะยังอยู่ แต่จะถูกตัดออกจากโปรเจกต์"
	size="sm"
>
	<p class="text-sm text-zinc-600 dark:text-zinc-300">{deletingProject?.name ?? ''}</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (deletingId = null)} disabled={busy}>ยกเลิก</Button>
		<Button variant="danger" onclick={confirmDelete} disabled={busy}>
			{busy ? 'กำลังลบ...' : 'ลบโปรเจกต์'}
		</Button>
	{/snippet}
</Modal>
