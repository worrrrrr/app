<script lang="ts">
	import { untrack } from 'svelte';
	import { goto, refreshAll } from '$app/navigation';
	import { ArrowLeft, Bot, Plus, Trash2, Save, Wrench } from '@lucide/svelte';
	import type { Agent, ToolName } from '#lib/types.ts';
	import { editAgent, removeAgent } from '#lib/remote/agent.remote.ts';
	import { startChat } from '#lib/remote/chat.remote.ts';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';

	type Props = {
		agent: Agent;
		projects: Array<{ id: string; name: string }>;
		defaultModel: string;
		providerName: string;
	};

	let { agent, projects, defaultModel, providerName }: Props = $props();

	let name = $state(untrack(() => agent.name));
	let description = $state(untrack(() => agent.description));
	let systemPrompt = $state(untrack(() => agent.systemPrompt));
	let model = $state(untrack(() => agent.model));
	let projectId = $state(untrack(() => agent.projectId ?? ''));
	let tools = $state<ToolName[]>(untrack(() => [...agent.tools]));

	let saving = $state(false);
	let savedMessage = $state('');
	let errorMessage = $state('');
	let deleteOpen = $state(false);
	let deleting = $state(false);

	const toolInfo: Record<ToolName, { label: string; description: string }> = {
		read: { label: 'อ่านไฟล์', description: 'อ่านเนื้อหาไฟล์ใน workspace' },
		write: { label: 'เขียนไฟล์', description: 'สร้างหรือเขียนไฟล์ใหม่ใน workspace' },
		edit: { label: 'แก้ไขไฟล์', description: 'แทนที่ข้อความบางส่วนในไฟล์' },
		glob: { label: 'ค้นหาไฟล์', description: 'ค้นหาไฟล์ตาม glob pattern' },
		grep: { label: 'ค้นหาในไฟล์', description: 'ค้นหาข้อความหรือ regex ในไฟล์' },
		shell: { label: 'เทอร์มินัล', description: 'รันคำสั่งเชลล์ในโฟลเดอร์ทำงาน' },
		webfetch: { label: 'เปิดเว็บ', description: 'ดึงเนื้อหาจาก URL บนอินเทอร์เน็ต' },
		websearch: { label: 'ค้นหาเว็บ', description: 'ค้นหาข้อมูลบนอินเทอร์เน็ต' }
	};

	async function handleSave(event: SubmitEvent) {
		event.preventDefault();
		if (!name.trim()) {
			errorMessage = 'กรุณากรอกชื่อเอเจนต์';
			return;
		}
		if (tools.length === 0) {
			errorMessage = 'เลือกเครื่องมืออย่างน้อยหนึ่งอย่าง';
			return;
		}
		saving = true;
		errorMessage = '';
		savedMessage = '';
		try {
			await editAgent({
				id: agent.id,
				name: name.trim(),
				description: description.trim(),
				systemPrompt: systemPrompt.trim(),
				model: model.trim(),
				tools: [...tools],
				projectId: projectId || null
			});
			savedMessage = 'บันทึกแล้ว';
			await refreshAll();
			setTimeout(() => (savedMessage = ''), 2500);
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'บันทึกไม่สำเร็จ';
		} finally {
			saving = false;
		}
	}

	async function confirmDelete() {
		deleting = true;
		try {
			await removeAgent({ id: agent.id });
			deleteOpen = false;
			await goto('/agent');
		} finally {
			deleting = false;
		}
	}

	async function startAgentChat() {
		const id = crypto.randomUUID().slice(0, 8);
		await startChat({ id, agentId: agent.id, projectId: agent.projectId });
		await goto(`/chat/${id}`);
	}
</script>

<div class="mx-auto flex h-full max-w-3xl flex-col px-4 text-zinc-800 dark:text-zinc-100">
	<header class="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800">
		<div class="flex min-w-0 items-center gap-2">
			<a
				href="/agent"
				class="flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
				aria-label="กลับไปหน้าเอเจนต์"
			>
				<ArrowLeft class="size-4" />
			</a>
			<div class="min-w-0">
				<h1 class="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-50">{agent.name}</h1>
				<p class="truncate text-[10px] text-zinc-400">#{agent.id}</p>
			</div>
		</div>
		<div class="flex items-center gap-1.5">
			<Button variant="primary" size="sm" onclick={startAgentChat}>
				<Plus class="size-3.5" />
				แชทกับเอเจนต์นี้
			</Button>
			<Button variant="danger" size="sm" onclick={() => (deleteOpen = true)}>
				<Trash2 class="size-3.5" />
				ลบ
			</Button>
		</div>
	</header>

	<main class="min-h-0 flex-1 overflow-y-auto py-5">
		<form id="edit-agent-form" onsubmit={handleSave} class="space-y-5">
			<section class="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
				<div class="mb-4 flex items-center gap-2">
					<span class="flex size-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
						<Bot class="size-4" />
					</span>
					<div>
						<p class="text-sm font-medium text-zinc-800 dark:text-zinc-100">ข้อมูลเอเจนต์</p>
						<p class="text-[11px] text-zinc-400">ชื่อ คำอธิบาย และโปรเจกต์ที่ผูกไว้</p>
					</div>
				</div>

				<div class="grid gap-3 sm:grid-cols-2">
					<label class="block">
						<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">ชื่อเอเจนต์</span>
						<input
							type="text"
							bind:value={name}
							required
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
							{#each projects as project (project.id)}
								<option value={project.id}>{project.name}</option>
							{/each}
						</select>
					</label>
				</div>

				<label class="mt-3 block">
					<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">คำอธิบาย</span>
					<input
						type="text"
						bind:value={description}
						placeholder="คำอธิบายสั้น ๆ ว่าเอเจนต์นี้ทำอะไร"
						class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
					/>
				</label>

				<label class="mt-3 block">
					<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">โมเดล</span>
					<input
						type="text"
						bind:value={model}
						placeholder={defaultModel}
						class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
					/>
					<span class="mt-1 block text-[11px] text-zinc-400">
						เว้นว่างเพื่อใช้ค่าเริ่มต้นจาก {providerName}: <span class="font-mono">{defaultModel}</span>
					</span>
				</label>
			</section>

			<section class="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
				<div class="mb-4 flex items-center gap-2">
					<span class="flex size-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
						<Wrench class="size-4" />
					</span>
					<div>
						<p class="text-sm font-medium text-zinc-800 dark:text-zinc-100">เครื่องมือ</p>
						<p class="text-[11px] text-zinc-400">เลือกความสามารถที่เอเจนต์ใช้ได้ระหว่างสนทนา</p>
					</div>
				</div>
				<div class="space-y-2">
					{#each Object.entries(toolInfo) as [value, info]}
						<label class="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-200 px-3 py-2.5 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800/60">
							<input
								type="checkbox"
								bind:group={tools}
								value={value as ToolName}
								class="mt-0.5 accent-[var(--accent)]"
							/>
							<span>
								<span class="block text-xs font-medium text-zinc-700 dark:text-zinc-200">{info.label}</span>
								<span class="mt-0.5 block text-[11px] text-zinc-400">{info.description}</span>
							</span>
						</label>
					{/each}
				</div>
			</section>

			<section class="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
				<p class="mb-3 text-sm font-medium text-zinc-800 dark:text-zinc-100">System prompt</p>
				<textarea
					bind:value={systemPrompt}
					rows="10"
					placeholder="บอกบทบาท ข้อจำกัด และสไตล์การตอบของเอเจนต์..."
					class="w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 font-mono text-xs leading-relaxed outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				></textarea>
				<p class="mt-2 text-[11px] text-zinc-400">
					คำสั่งนี้จะถูกส่งเป็น instructions ให้โมเดลทุกครั้งที่ใช้เอเจนต์นี้
				</p>
			</section>

			{#if errorMessage}
				<p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">{errorMessage}</p>
			{/if}
		</form>
	</main>

	<footer class="flex shrink-0 items-center justify-between gap-3 border-t border-zinc-100 py-3 dark:border-zinc-800">
		<span class="text-xs text-emerald-600 dark:text-emerald-400">{savedMessage}</span>
		<Button variant="primary" type="submit" form="edit-agent-form" disabled={saving}>
			<Save class="size-3.5" />
			{saving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
		</Button>
	</footer>
</div>

<Modal open={deleteOpen} onclose={() => (deleteOpen = false)} title="ลบเอเจนต์นี้?" description="แชทที่ใช้เอเจนต์นี้จะยังอยู่ แต่จะใช้ผู้ช่วยเริ่มต้นแทน" size="sm">
	<p class="text-sm text-zinc-600 dark:text-zinc-300">{agent.name}</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (deleteOpen = false)} disabled={deleting}>ยกเลิก</Button>
		<Button variant="danger" onclick={confirmDelete} disabled={deleting}>
			{deleting ? 'กำลังลบ...' : 'ลบเอเจนต์'}
		</Button>
	{/snippet}
</Modal>
