<script lang="ts">
	import { goto, refreshAll } from '$app/navigation';
	import { page } from '$app/state';
	import {
		ArrowLeft,
		FolderClosed,
		FolderOpen,
		Pencil,
		Trash2,
		MessageSquare,
		Bot,
		Plus,
		Wrench
	} from '@lucide/svelte';
	import { editProject, getProjectDetail, removeProject } from '#lib/remote/project.remote.ts';
	import { startChat } from '#lib/remote/chat.remote.ts';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';

	const data = $derived(await getProjectDetail({ id: page.params.id ?? '' }));

	let editOpen = $state(false);
	let deleteOpen = $state(false);
	let busy = $state(false);
	let errorMessage = $state('');

	let name = $state('');
	let description = $state('');
	let path = $state('');

	function openEdit() {
		if (!data) return;
		name = data.project.name;
		description = data.project.description;
		path = data.project.path;
		errorMessage = '';
		editOpen = true;
	}

	async function handleSave(event: SubmitEvent) {
		event.preventDefault();
		if (!data) return;
		if (!name.trim()) {
			errorMessage = 'กรุณากรอกชื่อโปรเจกต์';
			return;
		}
		busy = true;
		errorMessage = '';
		try {
			await editProject({
				id: data.project.id,
				name: name.trim(),
				description: description.trim(),
				path: path.trim()
			});
			editOpen = false;
			await refreshAll();
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'บันทึกไม่สำเร็จ';
		} finally {
			busy = false;
		}
	}

	async function confirmDelete() {
		if (!data) return;
		busy = true;
		try {
			await removeProject({ id: data.project.id });
			deleteOpen = false;
			await goto('/project');
		} finally {
			busy = false;
		}
	}

	async function newChatInProject() {
		if (!data) return;
		const id = crypto.randomUUID().slice(0, 8);
		await startChat({ id, projectId: data.project.id });
		await goto(`/chat/${id}`);
	}

	function formatDate(value: string) {
		return new Date(value).toLocaleString('th-TH', {
			day: 'numeric',
			month: 'short',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

{#if data}
<div class="mx-auto flex h-full max-w-4xl flex-col px-4 text-zinc-800 dark:text-zinc-100">
	<header class="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800">
		<div class="flex min-w-0 items-center gap-2">
			<a
				href="/project"
				class="flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
				aria-label="กลับไปหน้าโปรเจกต์"
			>
				<ArrowLeft class="size-4" />
			</a>
			<div class="min-w-0">
				<h1 class="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-50">
					{data.project.name}
				</h1>
				<p class="truncate text-[10px] text-zinc-400">#{data.project.id}</p>
			</div>
		</div>
		<div class="flex items-center gap-1.5">
			<Button variant="secondary" size="sm" onclick={openEdit}>
				<Pencil class="size-3.5" />
				แก้ไข
			</Button>
			<Button variant="danger" size="sm" onclick={() => (deleteOpen = true)}>
				<Trash2 class="size-3.5" />
				ลบ
			</Button>
		</div>
	</header>

	<main class="min-h-0 flex-1 space-y-5 overflow-y-auto py-5">
		<section class="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
			<div class="flex items-start gap-3">
				<span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
					<FolderClosed class="size-5" />
				</span>
				<div class="min-w-0 flex-1">
					<p class="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
						{data.project.description || 'ไม่มีคำอธิบายสำหรับโปรเจกต์นี้'}
					</p>
					{#if data.project.path}
						<p class="mt-2 flex items-center gap-1.5 rounded-lg bg-zinc-50 px-2.5 py-2 font-mono text-[11px] text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
							<FolderOpen class="size-3.5 shrink-0" />
							<span class="break-all">{data.project.path}</span>
						</p>
					{:else}
						<p class="mt-2 rounded-lg bg-amber-50 px-2.5 py-2 text-[11px] text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
							ยังไม่ได้กำหนดโฟลเดอร์ทำงาน ระบบจะใช้โฟลเดอร์ของแอปแทน
						</p>
					{/if}
				</div>
			</div>
			<div class="mt-4 flex flex-wrap gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
				<Button variant="primary" size="sm" onclick={newChatInProject}>
					<Plus class="size-3.5" />
					เริ่มแชทในโปรเจกต์นี้
				</Button>
				<Button variant="secondary" size="sm" onclick={() => goto(`/agent?project=${data.project.id}`)}>
					<Bot class="size-3.5" />
					สร้างเอเจนต์ในโปรเจกต์
				</Button>
			</div>
		</section>

		<section>
			<div class="mb-2 flex items-center justify-between">
				<h2 class="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
					<MessageSquare class="size-3.5 text-zinc-400" />
					แชทในโปรเจกต์
					<span class="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
						{data.chats.length}
					</span>
				</h2>
				<button
					type="button"
					onclick={newChatInProject}
					class="text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
				>
					+ แชทใหม่
				</button>
			</div>
			{#if data.chats.length === 0}
				<p class="rounded-xl border border-dashed border-zinc-200 px-4 py-6 text-center text-xs text-zinc-400 dark:border-zinc-800">
					ยังไม่มีแชทในโปรเจกต์นี้
				</p>
			{:else}
				<div class="space-y-1.5">
					{#each data.chats as chat (chat.id)}
						<a
							href="/chat/{chat.id}"
							class="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
						>
							<MessageSquare class="size-4 shrink-0 text-zinc-400" />
							<span class="min-w-0 flex-1">
								<span class="block truncate text-sm font-medium text-zinc-800 dark:text-zinc-100">
									{chat.title}
								</span>
								<span class="mt-0.5 block text-[10px] text-zinc-400">
									{chat.messageCount} ข้อความ · {formatDate(chat.updatedAt)}
								</span>
							</span>
							{#if chat.agentName}
								<span class="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
									{chat.agentName}
								</span>
							{/if}
						</a>
					{/each}
				</div>
			{/if}
		</section>

		<section>
			<div class="mb-2 flex items-center justify-between">
				<h2 class="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
					<Bot class="size-3.5 text-zinc-400" />
					เอเจนต์ในโปรเจกต์
					<span class="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
						{data.agents.length}
					</span>
				</h2>
				<a
					href="/agent?project={data.project.id}"
					class="text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
				>
					+ เอเจนต์ใหม่
				</a>
			</div>
			{#if data.agents.length === 0}
				<p class="rounded-xl border border-dashed border-zinc-200 px-4 py-6 text-center text-xs text-zinc-400 dark:border-zinc-800">
					ยังไม่มีเอเจนต์ในโปรเจกต์นี้
				</p>
			{:else}
				<div class="space-y-1.5">
					{#each data.agents as agent (agent.id)}
						<a
							href="/agent/{agent.id}"
							class="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
						>
							<Bot class="size-4 shrink-0 text-zinc-400" />
							<span class="min-w-0 flex-1">
								<span class="block truncate text-sm font-medium text-zinc-800 dark:text-zinc-100">
									{agent.name}
								</span>
								<span class="mt-0.5 block truncate text-[10px] text-zinc-400">
									{agent.description || 'ไม่มีคำอธิบาย'}
								</span>
							</span>
							<span class="inline-flex items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
								<Wrench class="size-3" /> {agent.tools.join(', ')}
							</span>
						</a>
					{/each}
				</div>
			{/if}
		</section>
	</main>
</div>

<Modal open={editOpen} onclose={() => (editOpen = false)} title="แก้ไขโปรเจกต์">
	<form id="edit-project-form" onsubmit={handleSave} class="space-y-4">
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">ชื่อโปรเจกต์</span>
			<input
				type="text"
				bind:value={name}
				required
				class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			/>
		</label>
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">คำอธิบาย</span>
			<textarea
				bind:value={description}
				rows="3"
				class="w-full resize-none rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			></textarea>
		</label>
		<label class="block">
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">โฟลเดอร์ทำงาน</span>
			<input
				type="text"
				bind:value={path}
				class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
			/>
		</label>
		{#if errorMessage}
			<p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">{errorMessage}</p>
		{/if}
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (editOpen = false)} disabled={busy}>ยกเลิก</Button>
		<Button variant="primary" type="submit" form="edit-project-form" disabled={busy}>
			{busy ? 'กำลังบันทึก...' : 'บันทึก'}
		</Button>
	{/snippet}
</Modal>

<Modal open={deleteOpen} onclose={() => (deleteOpen = false)} title="ลบโปรเจกต์นี้?" description="แชทและเอเจนต์จะไม่ถูกลบ แต่จะถูกตัดออกจากโปรเจกต์" size="sm">
	<p class="text-sm text-zinc-600 dark:text-zinc-300">{data.project.name}</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (deleteOpen = false)} disabled={busy}>ยกเลิก</Button>
		<Button variant="danger" onclick={confirmDelete} disabled={busy}>
			{busy ? 'กำลังลบ...' : 'ลบโปรเจกต์'}
		</Button>
	{/snippet}
</Modal>
{:else}
	<div class="flex h-full items-center justify-center text-sm text-zinc-400">
		ไม่พบโปรเจกต์นี้
	</div>
{/if}
