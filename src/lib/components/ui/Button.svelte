<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
	type Size = 'sm' | 'md' | 'icon';

	type Props = HTMLButtonAttributes & {
		variant?: Variant;
		size?: Size;
		class?: string;
		children: Snippet;
	};

	let {
		variant = 'secondary',
		size = 'md',
		class: className = '',
		children,
		type = 'button',
		disabled,
		...rest
	}: Props = $props();

	const variants: Record<Variant, string> = {
		primary: 'bg-accent text-accent-foreground hover:bg-accent-hover',
		secondary:
			'bg-white text-zinc-800 ring-1 ring-zinc-200 hover:bg-zinc-50 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700 dark:hover:bg-zinc-700',
		outline:
			'bg-transparent text-zinc-700 ring-1 ring-zinc-300 hover:bg-zinc-100 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-zinc-800',
		ghost:
			'bg-transparent text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50',
		danger:
			'bg-red-50 text-red-600 ring-1 ring-red-200 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400 dark:ring-red-900 dark:hover:bg-red-950/70'
	};

	const sizes: Record<Size, string> = {
		sm: 'h-8 gap-1.5 px-2.5 text-xs',
		md: 'h-9 gap-2 px-3 text-sm',
		icon: 'size-8 justify-center p-0'
	};
</script>

<button
	type={type}
	disabled={disabled}
	class="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:pointer-events-none disabled:opacity-40 {variants[
		variant
	]} {sizes[size]} {className}"
	{...rest}
>
	{@render children()}
</button>
