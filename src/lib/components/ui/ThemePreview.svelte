<script lang="ts">
	import type { ThemePalette } from '#lib/stores/theme.svelte.ts';

	let { palette }: { palette: ThemePalette } = $props();
</script>

<div
	class="relative aspect-[16/10] w-full overflow-hidden"
	style="background-color: {palette.bg}; background-image: {palette.gradient ??
		'none'}; background-position: center; background-size: cover;"
	aria-hidden="true"
>
	<div
		class="absolute inset-y-0 left-0 flex w-[27%] flex-col gap-1 border-r p-1.5"
		style="background-color: color-mix(in srgb, {palette.bg} 78%, {palette.fg} 9%); border-color: color-mix(in srgb, {palette.fg} 16%, transparent);"
	>
		<div class="flex items-center gap-1">
			<span class="size-2 shrink-0 rounded-[4px]" style="background-color: {palette.accent}"></span>
			<span
				class="h-1 w-3/5 rounded-full"
				style="background-color: {palette.fg}; opacity: 0.55"
			></span>
		</div>
		<span
			class="mt-1 h-1 w-4/5 rounded-full"
			style="background-color: {palette.fg}; opacity: 0.22"
		></span>
		<span
			class="h-1 w-full rounded-full"
			style="background-color: {palette.fg}; opacity: 0.16"
		></span>
		<span
			class="h-1 w-3/4 rounded-full"
			style="background-color: {palette.fg}; opacity: 0.16"
		></span>
		<span
			class="h-1 w-4/5 rounded-full"
			style="background-color: {palette.fg}; opacity: 0.16"
		></span>
	</div>

	<div class="absolute inset-y-0 right-0 left-[27%] flex flex-col justify-between p-2">
		<div class="flex flex-col gap-1">
			<span
				class="h-1 w-1/3 rounded-full"
				style="background-color: {palette.fg}; opacity: 0.6"
			></span>
			<span
				class="h-1 w-4/5 rounded-full"
				style="background-color: {palette.fg}; opacity: 0.24"
			></span>
			<span
				class="h-1 w-2/3 rounded-full"
				style="background-color: {palette.fg}; opacity: 0.24"
			></span>
			<span
				class="h-1 w-3/4 rounded-full"
				style="background-color: {palette.fg}; opacity: 0.18"
			></span>
		</div>

		<div
			class="flex items-center justify-between rounded-md border px-1.5 py-1"
			style="background-color: color-mix(in srgb, {palette.bg} 68%, {palette.fg} 9%); border-color: color-mix(in srgb, {palette.fg} 18%, transparent);"
		>
			<span
				class="h-1 w-1/2 rounded-full"
				style="background-color: {palette.fg}; opacity: 0.28"
			></span>
			<span class="size-2 rounded-full" style="background-color: {palette.accent}"></span>
		</div>
	</div>
</div>
