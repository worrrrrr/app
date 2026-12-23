<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';

	export interface SelectOption {
		value: string;
		label: string;
	}

	type Props = Omit<HTMLSelectAttributes, 'value' | 'multiple'> & {
		label?: string;
		value?: string;
		options: SelectOption[];
		placeholder?: string;
		hint?: string;
	};

	let {
		label = '',
		value = $bindable(''),
		options,
		placeholder = '',
		hint = '',
		class: className = '',
		...rest
	}: Props = $props();
</script>

<label class="flex w-full flex-col gap-1.5">
	{#if label}
		<span class="text-xs font-medium text-zinc-600 dark:text-zinc-400">{label}</span>
	{/if}
	<select
		bind:value
		class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm text-zinc-800 outline-none transition-colors focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200/70 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-700 {className}"
		{...rest}
	>
		{#if placeholder}
			<option value="">{placeholder}</option>
		{/if}
		{#each options as option (option.value)}
			<option value={option.value}>{option.label}</option>
		{/each}
	</select>
	{#if hint}
		<span class="text-[11px] text-zinc-400">{hint}</span>
	{/if}
</label>
