<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import { MessageSquare, Plus, Search, Trash2, FolderClosed, Bot } from '@lucide/svelte';
	import { getChats, removeChat } from '#lib/remote/chat.remote.ts';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';

	const data = $derived({ chats: await getChats() });
	let query = $state('');
	let deletingId = $state<string | null>(null);
	let busy = $state(false);

	const filtered = $derived.by(() => {
		const term = query.trim().toLowerCase();
		if (!term) return data.chats;
		return data.chats.filter(
			(chat) =>
				chat.title.toLowerCase().includes(term) ||
				chat.id.toLowerCase().includes(term) ||
				(chat.projectName ?? '').toLowerCase().includes(term) ||
				(chat.agentName ?? '').toLowerCase().includes(term)
		);
	});

	const deletingChat = $derived(data.chats.find((chat) => chat.id === deletingId) ?? null);

	function formatDate(value: string) {
		const date = new Date(value);
		return date.toLocaleString('th-TH', {
			day: 'numeric',
			month: 'short',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	async function confirmDelete() {
		if (!deletingId) return;
		busy = true;
		try {
			await removeChat({ id: deletingId });
			deletingId = null;
			await refreshAll();
		} finally {
			busy = false;
		}
	}
</script>

<div class="mx-auto flex h-full max-w-3xl flex-col px-4 text-zinc-800 dark:text-zinc-100">
	<header class="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800">
		<div class="flex items-center gap-2">
			<MessageSquare class="size-4 text-zinc-400" />
			<h1 class="text-sm font-semibold">แชททั้งหมด</h1>
			<span class="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
				{data.chats.length}
			</span>
		</div>
		<Button variant="primary" size="sm" onclick={() => (window.location.href = '/')}>
			<Plus class="size-3.5" />
			แชทใหม่
		</Button>
	</header>

	<div class="shrink-0 py-3">
		<label class="flex h-10 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900">
			<Search class="size-4 shrink-0 text-zinc-400" />
			<input
				type="search"
				bind:value={query}
				placeholder="ค้นหาชื่อแชท, โปรเจกต์, เอเจนต์..."
				class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-400"
			/>
		</label>
	</div>

	<main class="min-h-0 flex-1 overflow-y-auto pb-6">
		{#if filtered.length === 0}
			<div class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 py-16 text-center dark:border-zinc-800">
				<MessageSquare class="size-8 text-zinc-300 dark:text-zinc-700" />
				<p class="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-300">
					{query.trim() ? 'ไม่พบแชทที่ตรงกัน' : 'ยังไม่มีประวัติแชท'}
				</p>
				<p class="mt-1 text-xs text-zinc-400">
					{query.trim() ? 'ลองค้นหาด้วยคำอื่น' : 'เริ่มแชทแรกของคุณได้จากหน้าแรก'}
				</p>
			</div>
		{:else}
			<div class="space-y-2">
				{#each filtered as chat (chat.id)}
					<article class="group flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700">
						<a href="/chat/{chat.id}" class="min-w-0 flex-1">
							<div class="flex items-center gap-2">
								<MessageSquare class="size-4 shrink-0 text-zinc-400" />
								<h2 class="truncate text-sm font-medium text-zinc-800 dark:text-zinc-100">
									{chat.title}
								</h2>
							</div>
							<div class="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
								<span class="rounded bg-zinc-100 px-1.5 py-0.5 font-mono dark:bg-zinc-800">
									#{chat.id}
								</span>
								<span>{chat.messageCount} ข้อความ</span>
								{#if chat.projectName}
									<span class="inline-flex items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
										<FolderClosed class="size-3" /> {chat.projectName}
									</span>
								{/if}
								{#if chat.agentName}
									<span class="inline-flex items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
										<Bot class="size-3" /> {chat.agentName}
									</span>
								{/if}
								<span>{formatDate(chat.updatedAt)}</span>
							</div>
						</a>
						<button
							type="button"
							onclick={() => (deletingId = chat.id)}
							class="flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 opacity-0 transition-all hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 focus:opacity-100 dark:hover:bg-red-950/40"
							aria-label="ลบแชท"
							title="ลบแชท"
						>
							<Trash2 class="size-4" />
						</button>
					</article>
				{/each}
			</div>
		{/if}
	</main>
</div>

<Modal
	open={deletingId !== null}
	onclose={() => (deletingId = null)}
	title="ลบแชทนี้?"
	description="ประวัติข้อความทั้งหมดในแชทจะถูกลบอย่างถาวร"
	size="sm"
>
	<p class="text-sm text-zinc-600 dark:text-zinc-300">
		{deletingChat?.title ?? ''}
	</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (deletingId = null)} disabled={busy}>ยกเลิก</Button>
		<Button variant="danger" onclick={confirmDelete} disabled={busy}>
			{busy ? 'กำลังลบ...' : 'ลบแชท'}
		</Button>
	{/snippet}
</Modal>
