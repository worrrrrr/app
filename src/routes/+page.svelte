<script lang="ts">
	import { goto } from '$app/navigation';
	import { Send, Sparkles, FolderClosed, Bot, MessageSquare } from '@lucide/svelte';
	import { getHomeData } from '#lib/remote/layout.remote.ts';
	import { startChat } from '#lib/remote/chat.remote.ts';

	const data = $derived(await getHomeData());
	let input = $state('');
	let projectId = $state('');
	let agentId = $state('');
	let sending = $state(false);
	let errorMessage = $state('');

	const suggestions = [
		'ช่วยสรุปструктураโปรเจกต์นี้ให้หน่อย',
		'เขียนฟังก์ชันสำหรับอ่านไฟล์และอธิบายการทำงาน',
		'ตรวจสอบบั๊กในโค้ดและเสนอวิธีแก้',
		'ช่วยตั้งชื่อโปรเจกต์ใหม่พร้อมคำอธิบายสั้น ๆ'
	];

	function handleAgentChange() {
		if (!agentId) return;
		const agent = data.agents.find((item) => item.id === agentId);
		if (agent?.projectId) projectId = agent.projectId;
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		const text = input.trim();
		if (!text || sending) return;

		sending = true;
		errorMessage = '';
		try {
			const newId = crypto.randomUUID().slice(0, 8);
			await startChat({
				id: newId,
				projectId: projectId || null,
				agentId: agentId || null
			});
			sessionStorage.setItem(`pending:${newId}`, text);
			await goto(`/chat/${newId}`);
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'เริ่มแชทไม่สำเร็จ';
		} finally {
			sending = false;
		}
	}

	function useSuggestion(text: string) {
		input = text;
	}
</script>

<div class="mx-auto flex h-full max-w-2xl flex-col px-4 text-zinc-800 dark:text-zinc-100">
	<main class="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto py-6 text-center">
		<div
			class="mb-5 flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground shadow-sm"
		>
			<Sparkles class="size-5" />
		</div>
		<h1 class="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
			Eziest AI
		</h1>
		<p class="mt-1 text-sm text-zinc-400">พิมพ์ข้อความเพื่อเริ่มแชทใหม่</p>

		<div class="mt-6 grid w-full max-w-xl gap-2 sm:grid-cols-2">
			{#each suggestions as suggestion}
				<button
					type="button"
					onclick={() => useSuggestion(suggestion)}
					class="rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-left text-xs leading-relaxed text-zinc-500 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
				>
					{suggestion}
				</button>
			{/each}
		</div>

		<div class="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] text-zinc-400">
			<a
				href="/project"
				class="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 transition-colors hover:bg-zinc-50 hover:text-zinc-700 dark:border-zinc-800 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
			>
				<FolderClosed class="size-3" /> {data.projects.length} โปรเจกต์
			</a>
			<a
				href="/agent"
				class="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 transition-colors hover:bg-zinc-50 hover:text-zinc-700 dark:border-zinc-800 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
			>
				<Bot class="size-3" /> {data.agents.length} เอเจนต์
			</a>
			<a
				href="/chat"
				class="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 transition-colors hover:bg-zinc-50 hover:text-zinc-700 dark:border-zinc-800 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
			>
				<MessageSquare class="size-3" /> ดูประวัติแชท
			</a>
			<span class="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 dark:border-zinc-800">
				<span class="size-1.5 rounded-full bg-emerald-500"></span>
				{data.provider.name} · {data.provider.model}
			</span>
		</div>
	</main>

	<form
		onsubmit={handleSubmit}
		class="border-t border-zinc-100 py-3 dark:border-zinc-800"
	>
		<div class="mb-2 grid grid-cols-2 gap-2">
			<label class="flex flex-col gap-1 text-left">
				<span class="px-1 text-[10px] font-medium text-zinc-400">โปรเจกต์ (ไม่บังคับ)</span>
				<select
					bind:value={projectId}
					class="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-zinc-700 outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
				>
					<option value="">ไม่เลือกโปรเจกต์</option>
					{#each data.projects as project (project.id)}
						<option value={project.id}>{project.name}</option>
					{/each}
				</select>
			</label>
			<label class="flex flex-col gap-1 text-left">
				<span class="px-1 text-[10px] font-medium text-zinc-400">เอเจนต์ (ไม่บังคับ)</span>
				<select
					bind:value={agentId}
					onchange={handleAgentChange}
					class="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-zinc-700 outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
				>
					<option value="">ผู้ช่วยเริ่มต้น</option>
					{#each data.agents as agent (agent.id)}
						<option value={agent.id}>{agent.name}</option>
					{/each}
				</select>
			</label>
		</div>
		{#if errorMessage}
			<p class="mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">
				{errorMessage}
			</p>
		{/if}
		<div class="flex items-center gap-2">
			<input
				type="text"
				bind:value={input}
				placeholder="พิมพ์ข้อความเริ่มต้น..."
				disabled={sending}
				class="h-11 flex-1 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200/70 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-600 dark:focus:ring-zinc-800"
			/>
			<button
				type="submit"
				disabled={!input.trim() || sending}
				class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-30"
				aria-label="ส่ง"
			>
				<Send class="size-4" />
			</button>
		</div>
	</form>
</div>
