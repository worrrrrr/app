<script lang="ts">
	import { Palette, Check, Sun, Moon, Monitor, SlidersHorizontal, ChevronRight } from '@lucide/svelte';
	import Popover from './Popover.svelte';
	import {
		theme,
		FEATURED_PRESETS,
		ACCENT_COLORS,
		THEME_MODES,
		type ThemePreset
	} from '#lib/stores/theme.svelte.ts';

	let { collapsed = false }: { collapsed?: boolean } = $props();
	let open = $state(false);

	const activeColorLabel = $derived(
		ACCENT_COLORS.find((item) => item.id === theme.activeAccentId)?.label ?? 'กำหนดเอง'
	);

	function presetPalette(preset: ThemePreset) {
		return preset[preset.tone];
	}

	function pickCustomAccent(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		theme.setCustomAccent(input.value);
	}
</script>

<Popover
	bind:open
	placement="top-start"
	class={collapsed ? '' : 'w-full'}
	panelClass="w-72 rounded-2xl border border-zinc-200 bg-white p-3 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
>
	{#snippet trigger({ toggle, open })}
		<button
			type="button"
			onclick={toggle}
			aria-expanded={open}
			aria-label="ตั้งค่าธีม"
			title="ธีม"
			class="flex h-9 cursor-pointer items-center rounded-lg text-sm font-medium text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 {collapsed
				? 'w-9 justify-center px-0'
				: 'w-full gap-3 px-2.5'}"
		>
			<Palette class="size-4 shrink-0 text-accent" />
			{#if !collapsed}
				<span class="flex-1 truncate text-left">ธีม: {theme.activePreset.label}</span>
			{/if}
		</button>
	{/snippet}

	<div class="flex items-center justify-between">
		<span class="text-xs font-semibold text-zinc-800 dark:text-zinc-100">ธีมสำเร็จรูป</span>
		<span class="text-[10px] text-zinc-400">{theme.activePreset.label}</span>
	</div>
	<div class="mt-2 grid grid-cols-2 gap-1.5">
		{#each FEATURED_PRESETS as preset (preset.id)}
			<button
				type="button"
				onclick={() => theme.setPreset(preset.id)}
				class="flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-2 text-left text-[11px] font-medium transition-colors {theme.preset ===
				preset.id
					? 'border-accent bg-accent-soft text-accent-soft-foreground'
					: 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800'}"
				aria-pressed={theme.preset === preset.id}
			>
				<span
					class="relative flex size-5 shrink-0 items-center justify-center rounded-md border"
					style="background-color: {presetPalette(preset).bg}; background-image: {presetPalette(preset)
						.gradient ?? 'none'}; background-size: cover; border-color: {presetPalette(preset).fg}33"
				>
					<span class="size-2 rounded-full" style="background-color: {presetPalette(preset).accent}"></span>
				</span>
				<span class="min-w-0 flex-1 truncate">{preset.label}</span>
				{#if theme.preset === preset.id}
					<Check class="size-3 shrink-0" />
				{/if}
			</button>
		{/each}
	</div>

	<div class="my-3 h-px bg-zinc-100 dark:bg-zinc-800"></div>

	<div class="flex items-center justify-between">
		<span class="text-xs font-semibold text-zinc-800 dark:text-zinc-100">สีหลัก</span>
		<span class="text-[10px] text-zinc-400">{activeColorLabel}</span>
	</div>
	<div class="mt-2.5 flex flex-wrap items-center gap-2">
		{#each ACCENT_COLORS as item (item.id)}
			<button
				type="button"
				onclick={() => theme.setAccent(item.id)}
				class="flex size-5 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110 {theme.activeAccentId ===
				item.id
					? 'ring-2 ring-accent ring-offset-2 ring-offset-white dark:ring-offset-zinc-900'
					: ''}"
				style="background-color: {item.color}"
				aria-label={item.label}
				title={item.label}
				aria-pressed={theme.activeAccentId === item.id}
			>
				{#if theme.activeAccentId === item.id}
					<Check class="size-2.5" style="color: #fff" />
				{/if}
			</button>
		{/each}
		<label
			class="relative flex size-5 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-zinc-300 bg-[conic-gradient(from_0deg,#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7,#ef4444)] transition-transform hover:scale-110 dark:border-zinc-600 {theme.activeAccentId ===
			'custom'
				? 'ring-2 ring-accent ring-offset-2 ring-offset-white dark:ring-offset-zinc-900'
				: ''}"
			title="สีกำหนดเอง"
		>
			<input
				type="color"
				value={theme.baseAccent}
				oninput={pickCustomAccent}
				class="absolute inset-0 size-full cursor-pointer opacity-0"
				aria-label="สีกำหนดเอง"
			/>
			{#if theme.activeAccentId === 'custom'}
				<Check class="pointer-events-none size-2.5" style="color: #fff" />
			{/if}
		</label>
	</div>

	<div class="my-3 h-px bg-zinc-100 dark:bg-zinc-800"></div>

	<p class="text-xs font-semibold text-zinc-800 dark:text-zinc-100">โหมด</p>
	<div class="mt-2 grid grid-cols-3 gap-1">
		{#each THEME_MODES as item (item.id)}
			<button
				type="button"
				onclick={() => theme.setMode(item.id)}
				class="flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[11px] font-medium transition-colors {theme.mode ===
				item.id
					? 'bg-accent-soft text-accent-soft-foreground'
					: 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'}"
				aria-pressed={theme.mode === item.id}
			>
				{#if item.id === 'light'}
					<Sun class="size-3.5" />
				{:else if item.id === 'dark'}
					<Moon class="size-3.5" />
				{:else}
					<Monitor class="size-3.5" />
				{/if}
				{item.label}
			</button>
		{/each}
	</div>

	<div class="my-3 h-px bg-zinc-100 dark:bg-zinc-800"></div>

	<a
		href="/settings/appearance"
		onclick={() => (open = false)}
		class="flex h-8 items-center justify-between rounded-lg px-2 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
	>
		<span class="flex items-center gap-2">
			<SlidersHorizontal class="size-3.5" />
			การตั้งค่าการแสดงผล
		</span>
		<ChevronRight class="size-3.5" />
	</a>
</Popover>
