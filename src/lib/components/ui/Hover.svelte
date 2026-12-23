<script lang="ts">
	import type { Snippet } from 'svelte';
	import { portal } from '#lib/actions/portal.ts';

	export type HoverPlacement = 'top' | 'bottom' | 'left' | 'right';

	type Props = {
		content?: string;
		placement?: HoverPlacement;
		delay?: number;
		disabled?: boolean;
		class?: string;
		panelClass?: string;
		trigger: Snippet;
		children?: Snippet;
	};

	let {
		content = '',
		placement = 'top',
		delay = 150,
		disabled = false,
		class: className = '',
		panelClass = '',
		trigger,
		children
	}: Props = $props();

	let triggerEl = $state<HTMLSpanElement | undefined>(undefined);
	let panelEl = $state<HTMLDivElement | undefined>(undefined);
	let visible = $state(false);
	let positioned = $state(false);
	let top = $state(0);
	let left = $state(0);
	let timer: ReturnType<typeof setTimeout> | undefined;

	function updatePosition() {
		if (!triggerEl) return;
		const rect = triggerEl.getBoundingClientRect();
		const panelWidth = panelEl?.offsetWidth ?? 120;
		const panelHeight = panelEl?.offsetHeight ?? 30;
		const gap = 8;
		let x = rect.left + rect.width / 2 - panelWidth / 2;
		let y = rect.top - panelHeight - gap;

		if (placement === 'bottom') {
			y = rect.bottom + gap;
		} else if (placement === 'left') {
			x = rect.left - panelWidth - gap;
			y = rect.top + rect.height / 2 - panelHeight / 2;
		} else if (placement === 'right') {
			x = rect.right + gap;
			y = rect.top + rect.height / 2 - panelHeight / 2;
		}

		left = Math.round(Math.max(8, Math.min(x, window.innerWidth - panelWidth - 8)));
		top = Math.round(Math.max(8, Math.min(y, window.innerHeight - panelHeight - 8)));
		positioned = true;
	}

	function show() {
		if (disabled) return;
		clearTimeout(timer);
		timer = setTimeout(() => {
			visible = true;
		}, delay);
	}

	function hide() {
		clearTimeout(timer);
		visible = false;
		positioned = false;
	}

	$effect(() => {
		if (!visible) return;
		let alive = true;
		const refresh = () => {
			if (alive) updatePosition();
		};
		queueMicrotask(refresh);
		window.addEventListener('resize', refresh);
		window.addEventListener('scroll', refresh, true);
		return () => {
			alive = false;
			window.removeEventListener('resize', refresh);
			window.removeEventListener('scroll', refresh, true);
		};
	});

	$effect(() => {
		return () => clearTimeout(timer);
	});
</script>

<span
	bind:this={triggerEl}
	role="group"
	class="inline-flex {className}"
	onpointerenter={show}
	onpointerleave={hide}
	onfocusin={show}
	onfocusout={hide}
>
	{@render trigger()}
</span>

{#if visible}
	<div
		{@attach portal}
		bind:this={panelEl}
		role="tooltip"
		class="pointer-events-none fixed z-[80] max-w-xs rounded-lg bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-50 shadow-lg dark:bg-zinc-100 dark:text-zinc-900 {panelClass}"
		style:top="{top}px"
		style:left="{left}px"
		style:visibility={positioned ? 'visible' : 'hidden'}
	>
		{#if children}
			{@render children()}
		{:else}
			{content}
		{/if}
	</div>
{/if}
