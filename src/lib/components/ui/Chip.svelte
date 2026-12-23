<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';
	import { X } from '@lucide/svelte';

	type Variant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'outline';
	type Size = 'sm' | 'md';

	type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
		variant?: Variant;
		size?: Size;
		dot?: boolean;
		removable?: boolean;
		onremove?: () => void;
		class?: string;
		children: Snippet;
	};

	let {
		variant = 'default',
		size = 'sm',
		dot = false,
		removable = false,
		onremove,
		class: className = '',
		children,
		...rest
	}: Props = $props();

	const variants: Record<Variant, string> = {
		default:
			'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
		primary:
			'bg-accent text-accent-foreground',
		success:
			'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
		warning:
			'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
		danger:
			'bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400',
		outline:
			'bg-transparent text-zinc-600 ring-1 ring-zinc-200 dark:text-zinc-300 dark:ring-zinc-700'
	};

	const sizes: Record<Size, string> = {
		sm: 'h-5 gap-1 px-1.5 text-[10px]',
		md: 'h-7 gap-1.5 px-2.5 text-xs'
	};

	const dotColors: Record<Variant, string> = {
		default: 'bg-zinc-400',
		primary: 'bg-emerald-400',
		success: 'bg-emerald-500',
		warning: 'bg-amber-500',
		danger: 'bg-red-500',
		outline: 'bg-zinc-400'
	};
</script>

<span
	class="inline-flex max-w-full items-center rounded-md font-medium whitespace-nowrap {variants[
		variant
	]} {sizes[size]} {className}"
	{...rest}
>
	{#if dot}
		<span class="size-1.5 shrink-0 rounded-full {dotColors[variant]}"></span>
	{/if}
	{@render children()}
	{#if removable}
		<button
			type="button"
			onclick={(event) => {
				event.stopPropagation();
				onremove?.();
			}}
			class="-mr-0.5 flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-60 transition-opacity hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/10"
			aria-label="ลบ"
		>
			<X class="size-2.5" />
		</button>
	{/if}
</span>
