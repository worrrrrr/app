<script lang="ts">
	import type { Snippet } from 'svelte';
	import { X } from '@lucide/svelte';

	type Props = {
		open?: boolean;
		title: string;
		description?: string;
		size?: 'sm' | 'md' | 'lg';
		onclose?: () => void;
		children: Snippet;
		footer?: Snippet;
	};

	let {
		open = $bindable(false),
		title,
		description = '',
		size = 'md',
		onclose,
		children,
		footer
	}: Props = $props();

	const widths = {
		sm: 'max-w-sm',
		md: 'max-w-lg',
		lg: 'max-w-2xl'
	};

	function close() {
		open = false;
		onclose?.();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (open && event.key === 'Escape') {
			event.preventDefault();
			close();
		}
	}

	$effect(() => {
		if (!open) return;
		const previous = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = previous;
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
		<button
			type="button"
			class="absolute inset-0 cursor-default bg-zinc-950/40 backdrop-blur-sm"
			aria-label="ปิดหน้าต่าง"
			onclick={close}
		></button>
		<div
			role="dialog"
			aria-modal="true"
			aria-label={title}
			class="relative z-10 flex max-h-[85vh] w-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 {widths[
				size
			]}"
		>
			<header class="flex items-start justify-between gap-4 border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
				<div>
					<h2 class="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{title}</h2>
					{#if description}
						<p class="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
					{/if}
				</div>
				<button
					type="button"
					onclick={close}
					class="flex size-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
					aria-label="ปิด"
				>
					<X class="size-4" />
				</button>
			</header>
			<div class="flex-1 overflow-y-auto px-5 py-4">
				{@render children()}
			</div>
			{#if footer}
				<footer class="flex items-center justify-end gap-2 border-t border-zinc-100 px-5 py-3 dark:border-zinc-800">
					{@render footer()}
				</footer>
			{/if}
		</div>
	</div>
{/if}
