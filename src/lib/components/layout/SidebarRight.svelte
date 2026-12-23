<script lang="ts">
	import {
		SquarePaddingRight,
		Maximize,
		Minimize,
		Plus,
		X,
		Copy,
		Check,
		Pencil,
		Eye,
		Newspaper,
		Brain,
		ListCheck,
		Globe,
		Terminal,
		ToolCase,
		RotateCcw
	} from '@lucide/svelte';
	import {
		artifacts,
		defaultArtifactContent,
		type ArtifactType
	} from '#lib/stores/artifacts.svelte.ts';
	import { renderMarkdown } from '#lib/markdown.ts';
	import Popover from '#lib/components/ui/Popover.svelte';

	let { open = $bindable(true), max = $bindable(false) } = $props();

	let copiedId = $state<string | null>(null);
	let addMenuOpen = $state(false);

	const activeTab = $derived(artifacts.activeTab);
	const artifactTabs = $derived(artifacts.tabs.filter((tab) => tab.kind === 'artifact'));

	const artifactTypes: ArtifactType[] = ['article', 'memory', 'tasks', 'web', 'terminal', 'tools'];

	const typeLabels: Record<ArtifactType, string> = {
		article: 'บทความ / รายงาน',
		memory: 'ความจำ / บันทึก',
		tasks: 'เช็กลิสต์งาน',
		web: 'เว็บ',
		terminal: 'เทอร์มินัล',
		tools: 'เครื่องมือ'
	};

	const tasks = $derived.by(() => {
		if (activeTab.type !== 'tasks') return [];
		return activeTab.content
			.split('\n')
			.map((line, index) => {
				const match = line.match(/^\s*[-*]\s+\[( |x|X)\]\s*(.*)$/);
				if (!match) return null;
				return { index, checked: match[1].toLowerCase() === 'x', text: match[2] };
			})
			.filter((item): item is { index: number; checked: boolean; text: string } => item !== null);
	});

	const taskDone = $derived(tasks.filter((task) => task.checked).length);

	function toggleTask(index: number) {
		const lines = activeTab.content.split('\n');
		const line = lines[index] ?? '';
		if (/^\s*[-*]\s+\[ \]/.test(line)) lines[index] = line.replace(/^\s*([-*]\s+\[) \]/, '$1x]');
		else if (/^\s*[-*]\s+\[[xX]\]/.test(line)) lines[index] = line.replace(/^\s*([-*]\s+\[)[xX]\]/, '$1 ]');
		artifacts.updateTab(activeTab.id, { content: lines.join('\n') });
	}

	function toggle() {
		open = !open;
		max = false;
	}

	async function copyContent(tabId: string, content: string) {
		try {
			await navigator.clipboard.writeText(content);
			copiedId = tabId;
			setTimeout(() => {
				if (copiedId === tabId) copiedId = null;
			}, 1500);
		} catch {
			// clipboard access may be denied
		}
	}

	function addArtifact(type: ArtifactType) {
		artifacts.addArtifact(type);
		addMenuOpen = false;
	}

	function resetContent() {
		if (!activeTab.type) return;
		artifacts.updateTab(activeTab.id, { content: defaultArtifactContent(activeTab.type) });
	}
</script>

<aside
	class="flex h-full flex-col border-l border-zinc-200 bg-white text-zinc-700 transition-[width] duration-200 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 {open
		? max
			? 'min-w-0 flex-1'
			: 'w-[34rem] shrink-0'
		: 'w-14 shrink-0'}"
>
	<header class="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-zinc-200 px-2 dark:border-zinc-800">
		<div class="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
			{#if open}
				<div role="tablist" aria-label="Artifact tabs" class="flex min-w-0 items-center gap-0.5">
					{#each artifacts.tabs as tab (tab.id)}
						<div
							class="flex h-8 shrink-0 items-center rounded-lg text-xs font-medium transition-colors {tab.id ===
							artifacts.activeId
								? 'bg-accent-soft text-accent-soft-foreground shadow-sm ring-1 ring-accent/20'
								: 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'}"
						>
							<button
								type="button"
								role="tab"
								aria-selected={tab.id === artifacts.activeId}
								onclick={() => artifacts.setActive(tab.id)}
								class="flex h-full min-w-0 max-w-36 cursor-pointer items-center gap-1.5 px-2"
								title={tab.title}
							>
								{#if tab.kind === 'start'}
									<span class="text-xs font-semibold">Start</span>
								{:else if tab.type === 'article'}
									<Newspaper class="size-3.5 shrink-0" />
								{:else if tab.type === 'memory'}
									<Brain class="size-3.5 shrink-0" />
								{:else if tab.type === 'tasks'}
									<ListCheck class="size-3.5 shrink-0" />
								{:else if tab.type === 'web'}
									<Globe class="size-3.5 shrink-0" />
								{:else if tab.type === 'terminal'}
									<Terminal class="size-3.5 shrink-0" />
								{:else if tab.type === 'tools'}
									<ToolCase class="size-3.5 shrink-0" />
								{/if}
								{#if tab.kind !== 'start'}
									<span class="truncate">{tab.title}</span>
								{/if}
							</button>
							{#if tab.kind !== 'start'}
								<button
									type="button"
									onclick={() => artifacts.closeTab(tab.id)}
									class="mr-1 flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-zinc-400 transition-colors hover:bg-zinc-200 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
									aria-label="ปิดแท็บ {tab.title}"
								>
									<X class="size-3" />
								</button>
							{/if}
						</div>
					{/each}
				</div>

				<Popover
					bind:open={addMenuOpen}
					placement="bottom-start"
					panelClass="w-48 rounded-xl border border-zinc-200 bg-white p-1 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
				>
					{#snippet trigger({ open, toggle })}
						<button
							type="button"
							onclick={toggle}
							class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
							aria-label="เพิ่มแท็บ artifact"
							title="เพิ่มแท็บ"
							aria-expanded={open}
						>
							<Plus class="size-4" />
						</button>
					{/snippet}

					{#each artifactTypes as type (type)}
						<button
							type="button"
							role="menuitem"
							onclick={() => addArtifact(type)}
							class="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
						>
							{#if type === 'article'}
								<Newspaper class="size-4 text-zinc-400" />
							{:else if type === 'memory'}
								<Brain class="size-4 text-zinc-400" />
							{:else if type === 'tasks'}
								<ListCheck class="size-4 text-zinc-400" />
							{:else if type === 'web'}
								<Globe class="size-4 text-zinc-400" />
							{:else if type === 'terminal'}
								<Terminal class="size-4 text-zinc-400" />
							{:else}
								<ToolCase class="size-4 text-zinc-400" />
							{/if}
							<span class="truncate">{typeLabels[type]}</span>
						</button>
					{/each}
				</Popover>
			{/if}
		</div>

		<div class="flex shrink-0 items-center gap-1">
			{#if open}
				<button
					type="button"
					onclick={() => (max = !max)}
					class="flex size-8 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
					aria-label={max ? 'ย่อกลับ' : 'ขยายเต็มที่'}
					title={max ? 'ย่อกลับ' : 'ขยายเต็มที่'}
				>
					{#if max}
						<Minimize class="size-4" />
					{:else}
						<Maximize class="size-4" />
					{/if}
				</button>
			{/if}

			<button
				type="button"
				onclick={toggle}
				class="flex size-8 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
				aria-label={open ? 'ย่อแถบด้านขวา' : 'ขยายแถบด้านขวา'}
				title={open ? 'ย่อ' : 'ขยาย'}
			>
				<SquarePaddingRight class="size-5" />
			</button>
		</div>
	</header>

	{#if open}
		{#if activeTab.kind === 'start'}
			<div class="flex-1 overflow-y-auto px-4 py-4">
				<div class="grid grid-cols-2 gap-2">
					{#each artifactTypes as type (type)}
						<button
							type="button"
							onclick={() => addArtifact(type)}
							class="flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-left transition-colors hover:border-accent/40 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-accent/40"
						>
							<span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
								{#if type === 'article'}
									<Newspaper class="size-4" />
								{:else if type === 'memory'}
									<Brain class="size-4" />
								{:else if type === 'tasks'}
									<ListCheck class="size-4" />
								{:else if type === 'web'}
									<Globe class="size-4" />
								{:else if type === 'terminal'}
									<Terminal class="size-4" />
								{:else}
									<ToolCase class="size-4" />
								{/if}
							</span>
							<span class="min-w-0 truncate text-xs font-medium text-zinc-700 dark:text-zinc-200">{typeLabels[type]}</span>
						</button>
					{/each}
				</div>

				{#if artifactTabs.length > 0}
					<div class="mt-4">
						<div class="space-y-1">
							{#each artifactTabs as tab (tab.id)}
								<button
									type="button"
									onclick={() => artifacts.setActive(tab.id)}
									class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
								>
									{#if tab.type === 'article'}
										<Newspaper class="size-3.5 shrink-0 opacity-70" />
									{:else if tab.type === 'memory'}
										<Brain class="size-3.5 shrink-0 opacity-70" />
									{:else if tab.type === 'tasks'}
										<ListCheck class="size-3.5 shrink-0 opacity-70" />
									{:else if tab.type === 'web'}
										<Globe class="size-3.5 shrink-0 opacity-70" />
									{:else if tab.type === 'terminal'}
										<Terminal class="size-3.5 shrink-0 opacity-70" />
									{:else}
										<ToolCase class="size-3.5 shrink-0 opacity-70" />
									{/if}
									<span class="min-w-0 flex-1 truncate">{tab.title}</span>
									<span class="rounded bg-zinc-200/70 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
										{tab.type ? typeLabels[tab.type] : ''}
									</span>
								</button>
							{/each}
						</div>
					</div>
				{/if}
			</div>
		{:else}
			<div class="flex min-h-0 flex-1 flex-col">
				<div class="flex shrink-0 items-center gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
					{#if activeTab.type === 'article'}
						<Newspaper class="size-3.5 shrink-0 text-zinc-400" />
					{:else if activeTab.type === 'memory'}
						<Brain class="size-3.5 shrink-0 text-zinc-400" />
					{:else if activeTab.type === 'tasks'}
						<ListCheck class="size-3.5 shrink-0 text-zinc-400" />
					{:else if activeTab.type === 'web'}
						<Globe class="size-3.5 shrink-0 text-zinc-400" />
					{:else if activeTab.type === 'terminal'}
						<Terminal class="size-3.5 shrink-0 text-zinc-400" />
					{:else}
						<ToolCase class="size-3.5 shrink-0 text-zinc-400" />
					{/if}
					<input
						type="text"
						value={activeTab.title}
						oninput={(event) => artifacts.updateTab(activeTab.id, { title: event.currentTarget.value })}
						aria-label="ชื่อ artifact"
						class="min-w-0 flex-1 bg-transparent text-xs font-medium text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-zinc-100"
						placeholder="Untitled"
					/>
					<button
						type="button"
						onclick={resetContent}
						class="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
						title="คืนค่าเริ่มต้น"
						aria-label="คืนค่าเริ่มต้น"
					>
						<RotateCcw class="size-3.5" />
					</button>
					<button
						type="button"
						onclick={() => copyContent(activeTab.id, activeTab.content)}
						class="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
						aria-label="คัดลอกเนื้อหา"
						title="คัดลอกเนื้อหา"
					>
						{#if copiedId === activeTab.id}
							<Check class="size-3.5 text-emerald-500" />
						{:else}
							<Copy class="size-3.5" />
						{/if}
					</button>
				</div>

				{#if activeTab.view === 'preview'}
					<div class="min-h-0 flex-1 overflow-auto bg-white dark:bg-zinc-950/40">
						{#if activeTab.type === 'article' || activeTab.type === 'memory'}
							{#if activeTab.content.trim()}
								<div class="markdown-preview p-4">{@html renderMarkdown(activeTab.content)}</div>
							{:else}
								<div class="flex justify-center p-8 text-zinc-300 dark:text-zinc-600">
									{#if activeTab.type === 'article'}
										<Newspaper class="size-5" />
									{:else}
										<Brain class="size-5" />
									{/if}
								</div>
							{/if}
						{:else if activeTab.type === 'tasks'}
							<div class="p-4">
								<div class="mb-2 flex items-center justify-end text-[10px] text-zinc-400">
									<span>{taskDone}/{tasks.length}</span>
								</div>
								{#if tasks.length === 0}
									<div class="flex justify-center py-6 text-zinc-300 dark:text-zinc-600">
										<ListCheck class="size-5" />
									</div>
								{:else}
									<div class="space-y-1.5">
										{#each tasks as task (task.index)}
											<button
												type="button"
												onclick={() => toggleTask(task.index)}
												class="flex w-full cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
											>
												<span class="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border {task.checked ? 'border-accent bg-accent text-accent-foreground' : 'border-zinc-300 dark:border-zinc-600'}">
													{#if task.checked}<Check class="size-3" />{/if}
												</span>
												<span class={task.checked ? 'text-zinc-400 line-through' : 'text-zinc-700 dark:text-zinc-200'}>{task.text}</span>
											</button>
										{/each}
									</div>
								{/if}
							</div>
						{:else if activeTab.type === 'web'}
							<iframe title={activeTab.title} sandbox="allow-scripts allow-forms" srcdoc={activeTab.content} class="h-full min-h-80 w-full border-0 bg-white"></iframe>
						{:else if activeTab.type === 'terminal'}
							<div class="h-full bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-100">
								{#each activeTab.content.split('\n') as line, index (index)}
									<p class="whitespace-pre-wrap"><span class="mr-2 text-emerald-400">$</span>{line}</p>
								{/each}
							</div>
						{:else}
							<pre class="m-0 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-zinc-700 dark:text-zinc-200"><code>{activeTab.content}</code></pre>
						{/if}
					</div>
				{:else}
					<textarea
						value={activeTab.content}
						oninput={(event) => artifacts.updateTab(activeTab.id, { content: event.currentTarget.value })}
						spellcheck="false"
						placeholder={activeTab.type === 'tasks' ? '- [ ] งานแรก\n- [ ] งานถัดไป' : activeTab.type === 'web' ? 'เขียน HTML ที่นี่...' : activeTab.type === 'tools' ? 'ใส่ JSON หรือข้อมูลเครื่องมือ...' : 'เริ่มพิมพ์ที่นี่...'}
						class="min-h-0 flex-1 resize-none bg-white p-3 font-mono text-xs leading-relaxed text-zinc-800 outline-none placeholder:text-zinc-400 dark:bg-zinc-950/40 dark:text-zinc-200 {activeTab.type === 'terminal' ? 'bg-zinc-950 text-zinc-100 dark:bg-zinc-950 dark:text-zinc-100' : ''}"
					></textarea>
				{/if}

				<footer class="flex shrink-0 items-center gap-1 border-t border-zinc-200 px-2.5 py-1.5 dark:border-zinc-800">
					<div class="flex items-center gap-0.5 rounded-md bg-zinc-100 p-0.5 dark:bg-zinc-800">
						<button
							type="button"
							onclick={() => artifacts.updateTab(activeTab.id, { view: 'edit' })}
							class="flex size-6 cursor-pointer items-center justify-center rounded transition-colors {activeTab.view ===
							'edit'
								? 'bg-accent text-accent-foreground shadow-sm'
								: 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'}"
							aria-label="แก้ไข"
							title="แก้ไข"
							aria-pressed={activeTab.view === 'edit'}
						>
							<Pencil class="size-3" />
						</button>
						<button
							type="button"
							onclick={() => artifacts.updateTab(activeTab.id, { view: 'preview' })}
							class="flex size-6 cursor-pointer items-center justify-center rounded transition-colors {activeTab.view ===
							'preview'
								? 'bg-accent text-accent-foreground shadow-sm'
								: 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'}"
							aria-label="ตัวอย่าง"
							title="ตัวอย่าง"
							aria-pressed={activeTab.view === 'preview'}
						>
							<Eye class="size-3" />
						</button>
					</div>
				</footer>
			</div>
		{/if}
	{/if}
</aside>
