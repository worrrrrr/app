<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { goto, refreshAll } from '$app/navigation';
	import { Chat, type UIMessage } from '@ai-sdk/svelte';
	import { DefaultChatTransport } from 'ai';
	import {
		Send,
		Square,
		Plus,
		ArrowLeft,
		Trash2,
		Bot,
		FolderClosed,
		ChevronDown,
		Wrench,
		User
	} from '@lucide/svelte';
	import type { AgentSummary, ChatSummary, ProjectSummary } from '#lib/types.ts';
	import { editChat, removeChat } from '#lib/remote/chat.remote.ts';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';

	type Props = {
		chatSummary: ChatSummary;
		initialMessages: UIMessage[];
		agents: AgentSummary[];
		projects: ProjectSummary[];
	};

	let { chatSummary, initialMessages, agents, projects }: Props = $props();

	const initial = untrack(() => ({
		id: chatSummary.id,
		messages: initialMessages
	}));

	const chat = new Chat({
		id: initial.id,
		messages: initial.messages,
		transport: new DefaultChatTransport({ api: '/api/chat' }),
		onFinish: async () => {
			try {
				await refreshAll();
			} catch {
				// refreshing sidebar data is best-effort
			}
		}
	});

	let input = $state('');
	let selectedProjectId = $state(untrack(() => chatSummary.projectId ?? ''));
	let selectedAgentId = $state(untrack(() => chatSummary.agentId ?? ''));
	let deleteOpen = $state(false);
	let deleting = $state(false);
	let savingMeta = $state(false);
	let textarea = $state<HTMLTextAreaElement | undefined>(undefined);
	let bottomEl = $state<HTMLDivElement | undefined>(undefined);

	const isBusy = $derived(chat.status === 'submitted' || chat.status === 'streaming');

	const selectedAgent = $derived(agents.find((agent) => agent.id === selectedAgentId) ?? null);

	type RenderPart = {
		type: string;
		text?: string;
		state?: string;
		input?: unknown;
		output?: unknown;
		errorText?: string;
	};

	function asPart(part: unknown): RenderPart {
		return part as RenderPart;
	}

	function pretty(value: unknown): string {
		if (value === undefined || value === null) return '';
		if (typeof value === 'string') return value;
		try {
			return JSON.stringify(value, null, 2);
		} catch {
			return String(value);
		}
	}

	function stateLabel(state: string | undefined) {
		switch (state) {
			case 'input-streaming':
				return 'กำลังเตรียม';
			case 'input-available':
				return 'กำลังทำงาน';
			case 'output-available':
				return 'สำเร็จ';
			case 'output-error':
				return 'ผิดพลาด';
			default:
				return state ?? '';
		}
	}

	function stateClass(state: string | undefined) {
		switch (state) {
			case 'output-available':
				return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400';
			case 'output-error':
				return 'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400';
			default:
				return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400';
		}
	}

	function toolName(type: string) {
		return type.startsWith('tool-') ? type.slice(5) : type;
	}

	function sendOptions() {
		return {
			body: {
				projectId: selectedProjectId || null,
				agentId: selectedAgentId || null
			}
		};
	}

	onMount(() => {
		const key = `pending:${chatSummary.id}`;
		const metaKey = `pending-meta:${chatSummary.id}`;
		const metaRaw = sessionStorage.getItem(metaKey);
		if (metaRaw) {
			sessionStorage.removeItem(metaKey);
			try {
				const meta = JSON.parse(metaRaw) as { projectId?: string | null; agentId?: string | null };
				selectedProjectId = meta.projectId ?? '';
				selectedAgentId = meta.agentId ?? '';
			} catch {
				// ignore malformed pending metadata
			}
		}

		const pending = sessionStorage.getItem(key);
		if (pending) {
			sessionStorage.removeItem(key);
			chat.sendMessage({ text: pending }, sendOptions());
		}
	});

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		const text = input.trim();
		if (!text || isBusy) return;
		chat.sendMessage({ text }, sendOptions());
		input = '';
		if (textarea) textarea.style.height = 'auto';
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
			event.preventDefault();
			handleSubmit(event as unknown as SubmitEvent);
		}
	}

	function autoResize() {
		if (!textarea) return;
		textarea.style.height = 'auto';
		textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
	}

	async function saveMeta() {
		savingMeta = true;
		try {
			await editChat({
				id: chatSummary.id,
				projectId: selectedProjectId || null,
				agentId: selectedAgentId || null
			});
			await refreshAll();
		} catch (error) {
			console.error(error);
		} finally {
			savingMeta = false;
		}
	}

	function onAgentChange() {
		if (selectedAgent?.projectId && !selectedProjectId) {
			selectedProjectId = selectedAgent.projectId;
		}
		void saveMeta();
	}

	async function confirmDelete() {
		deleting = true;
		try {
			await removeChat({ id: chatSummary.id });
			deleteOpen = false;
			await goto('/chat');
		} finally {
			deleting = false;
		}
	}

	$effect(() => {
		// Track message additions/streaming updates so the view follows new content.
		const count = chat.messages.length;
		const last = chat.messages[count - 1];
		if (last) JSON.stringify(last.parts);
		bottomEl?.scrollIntoView({ block: 'end' });
	});
</script>

<div class="mx-auto flex h-full max-w-3xl flex-col px-4 text-zinc-800 dark:text-zinc-100">
	<header class="flex h-14 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-zinc-100 py-2 dark:border-zinc-800">
		<div class="flex min-w-0 items-center gap-2">
			<a
				href="/chat"
				class="flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
				aria-label="กลับไปหน้าแชททั้งหมด"
				title="แชททั้งหมด"
			>
				<ArrowLeft class="size-4" />
			</a>
			<div class="min-w-0">
				<h1 class="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-50">
					{chatSummary.title}
				</h1>
				<div class="mt-0.5 flex items-center gap-1.5 text-[10px] text-zinc-400">
					<span class="font-mono">#{chatSummary.id}</span>
					{#if savingMeta}
						<span>กำลังบันทึก...</span>
					{/if}
				</div>
			</div>
		</div>

		<div class="flex items-center gap-1.5">
			<label class="relative">
				<span class="sr-only">โปรเจกต์</span>
				<FolderClosed class="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-zinc-400" />
				<select
					bind:value={selectedProjectId}
					onchange={saveMeta}
					class="h-8 max-w-32 appearance-none rounded-lg border border-zinc-200 bg-white pr-6 pl-7 text-xs text-zinc-600 outline-none hover:border-zinc-300 focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
					title="โปรเจกต์"
				>
					<option value="">ไม่ระบุโปรเจกต์</option>
					{#each projects as project (project.id)}
						<option value={project.id}>{project.name}</option>
					{/each}
				</select>
				<ChevronDown class="pointer-events-none absolute top-1/2 right-1.5 size-3 -translate-y-1/2 text-zinc-400" />
			</label>

			<label class="relative">
				<span class="sr-only">เอเจนต์</span>
				<Bot class="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-zinc-400" />
				<select
					bind:value={selectedAgentId}
					onchange={onAgentChange}
					class="h-8 max-w-36 appearance-none rounded-lg border border-zinc-200 bg-white pr-6 pl-7 text-xs text-zinc-600 outline-none hover:border-zinc-300 focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
					title="เอเจนต์"
				>
					<option value="">ผู้ช่วยเริ่มต้น</option>
					{#each agents as agent (agent.id)}
						<option value={agent.id}>{agent.name}</option>
					{/each}
				</select>
				<ChevronDown class="pointer-events-none absolute top-1/2 right-1.5 size-3 -translate-y-1/2 text-zinc-400" />
			</label>

			<a
				href="/"
				class="flex size-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
				aria-label="แชทใหม่"
				title="แชทใหม่"
			>
				<Plus class="size-4" />
			</a>
			<button
				type="button"
				onclick={() => (deleteOpen = true)}
				class="flex size-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
				aria-label="ลบแชท"
				title="ลบแชท"
			>
				<Trash2 class="size-4" />
			</button>
		</div>
	</header>

	<main class="min-h-0 flex-1 overflow-y-auto py-6">
		{#if chat.messages.length === 0}
			<div class="flex h-full flex-col items-center justify-center py-10 text-center">
				<div class="flex size-11 items-center justify-center rounded-2xl border border-zinc-200 text-zinc-400 dark:border-zinc-800">
					<Bot class="size-5" />
				</div>
				<p class="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-300">เริ่มการสนทนา</p>
				<p class="mt-1 max-w-sm text-xs leading-relaxed text-zinc-400">
					{selectedAgent
						? `คุยกับเอเจนต์ ${selectedAgent.name} พร้อมเครื่องมือ ${selectedAgent.tools.join(', ')}`
						: 'เลือกโปรเจกต์หรือเอเจนต์ด้านบน แล้วพิมพ์ข้อความเพื่อเริ่มต้น'}
				</p>
			</div>
		{:else}
			<div class="space-y-5">
				{#each chat.messages as message (message.id)}
					{@render messageBlock(message)}
				{/each}

				{#if isBusy && chat.messages.at(-1)?.role !== 'assistant'}
					<div class="flex items-center gap-2 text-xs text-zinc-400">
						<span class="flex gap-1">
							<span class="size-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.3s]"></span>
							<span class="size-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.15s]"></span>
							<span class="size-1.5 animate-bounce rounded-full bg-zinc-400"></span>
						</span>
						กำลังคิด...
					</div>
				{/if}
			</div>
		{/if}
		{#if chat.error}
			<div class="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400">
				เกิดข้อผิดพลาด: {chat.error.message}
			</div>
		{/if}
		<div bind:this={bottomEl} class="h-1"></div>
	</main>

	<form onsubmit={handleSubmit} class="shrink-0 border-t border-zinc-100 py-3 dark:border-zinc-800">
		<div class="flex items-end gap-2 rounded-2xl border border-zinc-200 bg-white p-1.5 pl-3.5 transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20 dark:border-zinc-800 dark:bg-zinc-900">
			<textarea
				bind:this={textarea}
				bind:value={input}
				oninput={autoResize}
				onkeydown={handleKeydown}
				rows="1"
				placeholder={isBusy ? 'กำลังสร้างคำตอบ...' : 'พิมพ์ข้อความ... (Shift+Enter ขึ้นบรรทัดใหม่)'}
				disabled={isBusy}
				class="max-h-40 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm leading-relaxed outline-none placeholder:text-zinc-400 disabled:opacity-60"
			></textarea>

			{#if isBusy}
				<button
					type="button"
					onclick={() => chat.stop()}
					class="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-red-50 text-red-500 transition-colors hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/70"
					aria-label="หยุดสร้างคำตอบ"
					title="หยุด"
				>
					<Square class="size-3.5 fill-current" />
				</button>
			{:else}
				<button
					type="submit"
					disabled={!input.trim()}
					class="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-accent text-accent-foreground transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-30"
					aria-label="ส่ง"
				>
					<Send class="size-4" />
				</button>
			{/if}
		</div>
		<p class="mt-2 px-1 text-[10px] text-zinc-400">
			{selectedAgent
				? `เอเจนต์: ${selectedAgent.name} · เครื่องมือ: ${selectedAgent.tools.join(', ')}`
				: 'ผู้ช่วยเริ่มต้น · เปิดใช้เครื่องมืออ่าน/เขียนไฟล์และเทอร์มินัล'}
		</p>
	</form>
</div>

{#snippet messageBlock(message: UIMessage)}
	<div class="flex gap-3 {message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}">
		<div
			class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg {message.role ===
			'user'
				? 'bg-accent text-accent-foreground'
				: 'border border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400'}"
		>
			{#if message.role === 'user'}
				<User class="size-3.5" />
			{:else}
				<Bot class="size-3.5" />
			{/if}
		</div>
		<div class="min-w-0 max-w-[82%] space-y-2 {message.role === 'user' ? 'items-end text-right' : ''}">
			{#each message.parts as part, i (i)}
				{@render renderPart(asPart(part), message.role)}
			{/each}
		</div>
	</div>
{/snippet}

{#snippet renderPart(part: RenderPart, role: string)}
	{#if part.type === 'text'}
		<div
			class="rounded-2xl px-4 py-2.5 text-left text-sm leading-relaxed whitespace-pre-wrap {role ===
			'user'
				? 'bg-accent-soft text-accent-soft-foreground'
				: 'text-zinc-800 dark:text-zinc-100'}"
		>
			{part.text}
		</div>
	{:else if part.type === 'reasoning'}
		<details class="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-left text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
			<summary class="cursor-pointer font-medium">กระบวนการคิด</summary>
			<div class="mt-2 whitespace-pre-wrap leading-relaxed">{part.text}</div>
		</details>
	{:else if part.type.startsWith('tool-')}
		<details class="group rounded-xl border border-zinc-200 bg-zinc-50 text-left dark:border-zinc-800 dark:bg-zinc-900/70">
			<summary class="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-xs">
				<span class="flex min-w-0 items-center gap-2 text-zinc-600 dark:text-zinc-300">
					<Wrench class="size-3.5 shrink-0 text-zinc-400" />
					<span class="truncate font-medium">{toolName(part.type)}</span>
				</span>
				{#if part.state}
					<span class="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-medium {stateClass(part.state)}">
						{stateLabel(part.state)}
					</span>
				{/if}
			</summary>
			<div class="space-y-2 border-t border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
				{#if part.input !== undefined}
					<div>
						<p class="mb-1 text-[10px] font-semibold tracking-wide text-zinc-400 uppercase">Input</p>
						<pre class="max-h-56 overflow-auto rounded-lg bg-white p-2 font-mono text-[11px] whitespace-pre-wrap text-zinc-600 dark:bg-zinc-950 dark:text-zinc-300">{pretty(part.input)}</pre>
					</div>
				{/if}
				{#if part.output !== undefined}
					<div>
						<p class="mb-1 text-[10px] font-semibold tracking-wide text-zinc-400 uppercase">Output</p>
						<pre class="max-h-72 overflow-auto rounded-lg bg-white p-2 font-mono text-[11px] whitespace-pre-wrap text-zinc-600 dark:bg-zinc-950 dark:text-zinc-300">{pretty(part.output)}</pre>
					</div>
				{/if}
				{#if part.errorText}
					<p class="text-[11px] text-red-500">{part.errorText}</p>
				{/if}
			</div>
		</details>
	{/if}
{/snippet}

<Modal
	open={deleteOpen}
	onclose={() => (deleteOpen = false)}
	title="ลบแชทนี้?"
	description="ประวัติข้อความทั้งหมดจะถูกลบอย่างถาวร"
	size="sm"
>
	<p class="text-sm text-zinc-600 dark:text-zinc-300">{chatSummary.title}</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (deleteOpen = false)} disabled={deleting}>ยกเลิก</Button>
		<Button variant="danger" onclick={confirmDelete} disabled={deleting}>
			{deleting ? 'กำลังลบ...' : 'ลบแชท'}
		</Button>
	{/snippet}
</Modal>
