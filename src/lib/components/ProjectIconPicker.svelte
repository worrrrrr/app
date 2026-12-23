<script lang="ts">
	import {
		PROJECT_COLORS,
		PROJECT_ICONS,
		getProjectColor,
		getProjectIcon
	} from '#lib/project-appearance.ts';
	import { portal } from '#lib/actions/portal.ts';

	let {
		icon = $bindable('folder'),
		color = $bindable('default'),
		label = 'เปลี่ยนไอคอนและสีของโปรเจกต์'
	}: { icon?: string; color?: string; label?: string } = $props();

	let open = $state(false);
	let query = $state('');
	let triggerEl = $state<HTMLButtonElement | undefined>(undefined);
	let popoverEl = $state<HTMLDivElement | undefined>(undefined);
	let popoverTop = $state(0);
	let popoverLeft = $state(0);

	const SelectedIcon = $derived(getProjectIcon(icon));
	const selectedColor = $derived(getProjectColor(color));
	const filteredIcons = $derived.by(() => {
		const term = query.trim().toLowerCase();
		if (!term) return PROJECT_ICONS;
		return PROJECT_ICONS.filter((item) => item.label.toLowerCase().includes(term));
	});

	function toggle() {
		if (!open && triggerEl) {
			const rect = triggerEl.getBoundingClientRect();
			const width = 288;
			const height = 290;
			popoverLeft = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
			popoverTop = Math.max(8, Math.min(rect.bottom + 8, window.innerHeight - height - 8));
		}
		open = !open;
		if (!open) query = '';
	}

	function close() {
		open = false;
		query = '';
	}

	function chooseIcon(id: string) {
		icon = id;
		close();
	}

	function handlePointerDown(event: PointerEvent) {
		if (!open) return;
		const target = event.target as Node | null;
		if (!target) return;
		if (popoverEl?.contains(target) || triggerEl?.contains(target)) return;
		close();
	}
</script>

<svelte:window onpointerdown={handlePointerDown} />

<button
	bind:this={triggerEl}
	type="button"
	onclick={toggle}
	class="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 {selectedColor.text}"
	aria-label={label}
	title={label}
	aria-expanded={open}
>
	<SelectedIcon class="size-4" />
</button>

{#if open}
	<div
		{@attach portal}
		bind:this={popoverEl}
		role="dialog"
		aria-label={label}
		class="fixed z-[70] w-72 rounded-2xl border border-zinc-200 bg-white p-3 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
		style="top: {popoverTop}px; left: {popoverLeft}px;"
	>
		<input
			type="search"
			bind:value={query}
			placeholder="ค้นหาไอคอน"
			class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200/70 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
		/>

		<div class="mt-3 flex flex-wrap items-center gap-2">
			{#each PROJECT_COLORS as item (item.id)}
				<button
					type="button"
					onclick={() => (color = item.id)}
					class="size-5 cursor-pointer rounded-full transition-transform hover:scale-110 {item.dot} {color ===
					item.id
						? 'ring-2 ring-zinc-400 ring-offset-2 dark:ring-zinc-500 dark:ring-offset-zinc-900'
						: ''}"
					aria-label={item.label}
					title={item.label}
					aria-pressed={color === item.id}
				></button>
			{/each}
		</div>

		<div class="mt-3 grid max-h-52 grid-cols-6 gap-1 overflow-y-auto">
			{#each filteredIcons as item (item.id)}
				<button
					type="button"
					onclick={() => chooseIcon(item.id)}
					class="flex size-9 cursor-pointer items-center justify-center rounded-lg transition-colors {icon ===
					item.id
						? 'bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-zinc-50'
						: 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'}"
					aria-label={item.label}
					title={item.label}
					aria-pressed={icon === item.id}
				>
					<item.icon class="size-4" />
				</button>
			{/each}
		</div>
		{#if filteredIcons.length === 0}
			<p class="py-4 text-center text-[11px] text-zinc-400">ไม่พบไอคอนที่ค้นหา</p>
		{/if}
	</div>
{/if}
