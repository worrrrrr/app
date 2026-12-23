<script lang="ts">
	import { tick } from 'svelte';
	import type { Snippet } from 'svelte';
	import { portal } from '#lib/actions/portal.ts';

	export type PopoverPlacement =
		| 'bottom-start'
		| 'bottom'
		| 'bottom-end'
		| 'top-start'
		| 'top'
		| 'top-end'
		| 'left'
		| 'right';

	export type PopoverTriggerState = {
		open: boolean;
		toggle: () => void;
		setOpen: (value: boolean) => void;
	};

	type Props = {
		open?: boolean;
		onOpenChange?: (open: boolean) => void;
		placement?: PopoverPlacement;
		offset?: number;
		matchWidth?: boolean;
		disabled?: boolean;
		class?: string;
		panelClass?: string;
		trigger: Snippet<[PopoverTriggerState]>;
		children: Snippet;
	};

	let {
		open = $bindable(false),
		onOpenChange,
		placement = 'bottom-start',
		offset = 8,
		matchWidth = false,
		disabled = false,
		class: className = '',
		panelClass = '',
		trigger,
		children
	}: Props = $props();

	let triggerEl = $state<HTMLSpanElement | undefined>(undefined);
	let panelEl = $state<HTMLDivElement | undefined>(undefined);
	let top = $state(0);
	let left = $state(0);
	let minWidth = $state<number | undefined>(undefined);
	let positioned = $state(false);

	function setOpen(next: boolean) {
		if (disabled && next) return;
		open = next;
		if (!next) positioned = false;
		onOpenChange?.(next);
	}

	function toggle() {
		setOpen(!open);
	}

	function updatePosition() {
		if (!triggerEl) return;
		const rect = triggerEl.getBoundingClientRect();
		const panelWidth = panelEl?.offsetWidth ?? 200;
		const panelHeight = panelEl?.offsetHeight ?? 120;
		const viewportWidth = window.innerWidth;
		const viewportHeight = window.innerHeight;

		let x = rect.left;
		let y = rect.bottom + offset;

		switch (placement) {
			case 'bottom':
				x = rect.left + rect.width / 2 - panelWidth / 2;
				break;
			case 'bottom-end':
				x = rect.right - panelWidth;
				break;
			case 'top-start':
				x = rect.left;
				y = rect.top - panelHeight - offset;
				break;
			case 'top':
				x = rect.left + rect.width / 2 - panelWidth / 2;
				y = rect.top - panelHeight - offset;
				break;
			case 'top-end':
				x = rect.right - panelWidth;
				y = rect.top - panelHeight - offset;
				break;
			case 'left':
				x = rect.left - panelWidth - offset;
				y = rect.top + rect.height / 2 - panelHeight / 2;
				break;
			case 'right':
				x = rect.right + offset;
				y = rect.top + rect.height / 2 - panelHeight / 2;
				break;
		}

		// Flip vertically if there is not enough space below/above.
		if (
			placement.startsWith('bottom') &&
			y + panelHeight > viewportHeight - 8 &&
			rect.top - panelHeight - offset >= 8
		) {
			y = rect.top - panelHeight - offset;
		}
		if (
			placement.startsWith('top') &&
			y < 8 &&
			rect.bottom + offset + panelHeight <= viewportHeight - 8
		) {
			y = rect.bottom + offset;
		}

		left = Math.round(Math.max(8, Math.min(x, viewportWidth - panelWidth - 8)));
		top = Math.round(Math.max(8, Math.min(y, viewportHeight - panelHeight - 8)));
		minWidth = matchWidth && triggerEl ? triggerEl.offsetWidth : undefined;
		positioned = true;
	}

	$effect(() => {
		if (!open) {
			positioned = false;
			return;
		}

		let alive = true;
		const refresh = () => {
			if (alive) updatePosition();
		};

		void tick().then(refresh);
		window.addEventListener('resize', refresh);
		window.addEventListener('scroll', refresh, true);

		const onPointerDown = (event: PointerEvent) => {
			const target = event.target as Node | null;
			if (!target) return;
			if (panelEl?.contains(target) || triggerEl?.contains(target)) return;
			setOpen(false);
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				setOpen(false);
			}
		};

		window.addEventListener('pointerdown', onPointerDown, true);
		window.addEventListener('keydown', onKeyDown);

		return () => {
			alive = false;
			window.removeEventListener('resize', refresh);
			window.removeEventListener('scroll', refresh, true);
			window.removeEventListener('pointerdown', onPointerDown, true);
			window.removeEventListener('keydown', onKeyDown);
		};
	});

	$effect(() => {
		if (open && panelEl) {
			void tick().then(() => {
				if (open) updatePosition();
			});
		}
	});
</script>

<span bind:this={triggerEl} class="inline-flex {className}">
	{@render trigger({ open, toggle, setOpen })}
</span>

{#if open}
	<div
		{@attach portal}
		bind:this={panelEl}
		class="fixed z-[70] {panelClass}"
		style:top="{top}px"
		style:left="{left}px"
		style:min-width={minWidth !== undefined ? `${minWidth}px` : undefined}
		style:visibility={positioned ? 'visible' : 'hidden'}
	>
		{@render children()}
	</div>
{/if}
