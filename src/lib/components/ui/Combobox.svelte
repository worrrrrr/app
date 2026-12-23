<script lang="ts">
	import { Check, ChevronDown, Search } from '@lucide/svelte';
	import Popover from './Popover.svelte';

	export interface ComboboxOption {
		value: string;
		label: string;
		description?: string;
		disabled?: boolean;
	}

	type Props = {
		value?: string;
		options: ComboboxOption[];
		label?: string;
		placeholder?: string;
		searchPlaceholder?: string;
		emptyText?: string;
		disabled?: boolean;
		size?: 'sm' | 'md';
		class?: string;
		onchange?: (value: string) => void;
	};

	let {
		value = $bindable(''),
		options,
		label = '',
		placeholder = 'เลือก...',
		searchPlaceholder = 'ค้นหา...',
		emptyText = 'ไม่พบตัวเลือก',
		disabled = false,
		size = 'md',
		class: className = '',
		onchange
	}: Props = $props();

	let open = $state(false);
	let query = $state('');
	let activeIndex = $state(0);
	let inputEl = $state<HTMLInputElement | undefined>(undefined);

	const selected = $derived(options.find((option) => option.value === value) ?? null);
	const filtered = $derived.by(() => {
		const term = query.trim().toLowerCase();
		if (!term) return options;
		return options.filter(
			(option) =>
				option.label.toLowerCase().includes(term) ||
				option.value.toLowerCase().includes(term) ||
				(option.description ?? '').toLowerCase().includes(term)
		);
	});

	const triggerSize = $derived(size === 'sm' ? 'h-7 px-2 text-[11px]' : 'h-9 px-2.5 text-sm');

	$effect(() => {
		if (open && inputEl) {
			inputEl.focus();
		}
	});

	function handleOpenChange(next: boolean) {
		if (next) {
			query = '';
			const selectedIndex = options.findIndex((option) => option.value === value);
			activeIndex = Math.max(0, selectedIndex);
		} else {
			query = '';
		}
	}

	function choose(option: ComboboxOption) {
		if (option.disabled) return;
		value = option.value;
		open = false;
		query = '';
		onchange?.(option.value);
	}

	function moveActive(delta: number) {
		if (filtered.length === 0) return;
		let index = activeIndex;
		for (let step = 0; step < filtered.length; step++) {
			index = (index + delta + filtered.length) % filtered.length;
			if (!filtered[index].disabled) {
				activeIndex = index;
				return;
			}
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			moveActive(1);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			moveActive(-1);
		} else if (event.key === 'Enter') {
			event.preventDefault();
			const option = filtered[activeIndex];
			if (option) choose(option);
		} else if (event.key === 'Escape') {
			event.preventDefault();
			open = false;
			query = '';
		}
	}
</script>

<div class="flex flex-col gap-1.5 {className}">
	{#if label}
		<span class="text-xs font-medium text-zinc-600 dark:text-zinc-400">{label}</span>
	{/if}

	<Popover
		bind:open
		matchWidth
		disabled={disabled}
		onOpenChange={handleOpenChange}
		panelClass="rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
	>
		{#snippet trigger({ open, toggle })}
			<button
				type="button"
				onclick={toggle}
				disabled={disabled}
				aria-haspopup="listbox"
				aria-expanded={open}
				class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white text-left text-zinc-700 outline-none transition-colors hover:border-zinc-300 focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 {triggerSize}"
			>
				<span class="min-w-0 truncate {selected ? '' : 'text-zinc-400'}">
					{selected?.label ?? placeholder}
				</span>
				<ChevronDown
					class="size-3.5 shrink-0 text-zinc-400 transition-transform {open ? 'rotate-180' : ''}"
				/>
			</button>
		{/snippet}

		<div class="overflow-hidden rounded-xl">
			<div class="border-b border-zinc-100 p-1.5 dark:border-zinc-800">
				<div class="flex h-8 items-center gap-2 rounded-lg bg-zinc-50 px-2 dark:bg-zinc-800">
					<Search class="size-3.5 shrink-0 text-zinc-400" />
					<input
						bind:this={inputEl}
						bind:value={query}
						oninput={() => (activeIndex = 0)}
						onkeydown={handleKeydown}
						type="search"
						placeholder={searchPlaceholder}
						class="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-zinc-400 dark:text-zinc-100"
					/>
				</div>
			</div>

			<div role="listbox" class="max-h-60 overflow-y-auto p-1">
				{#if filtered.length === 0}
					<p class="px-2 py-4 text-center text-xs text-zinc-400">{emptyText}</p>
				{:else}
					{#each filtered as option, index (option.value)}
						<button
							type="button"
							role="option"
							aria-selected={option.value === value}
							disabled={option.disabled}
							onclick={() => choose(option)}
							onpointermove={() => {
								if (!option.disabled) activeIndex = index;
							}}
							class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 {option.value ===
							value
								? 'bg-accent-soft font-medium text-accent-soft-foreground'
								: index === activeIndex
									? 'bg-accent-soft/60 text-accent-soft-foreground'
									: 'text-zinc-600 dark:text-zinc-300'}"
						>
							<span class="min-w-0">
								<span class="block truncate">{option.label}</span>
								{#if option.description}
									<span class="mt-0.5 block truncate text-[10px] text-zinc-400">
										{option.description}
									</span>
								{/if}
							</span>
							{#if option.value === value}
								<Check class="size-3.5 shrink-0 text-accent" />
							{/if}
						</button>
					{/each}
				{/if}
			</div>
		</div>
	</Popover>
</div>
