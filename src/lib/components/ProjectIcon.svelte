<script lang="ts">
	import { getProjectIcon } from '#lib/project-appearance.ts';

	let { name = 'folder', class: className = 'size-3.5' }: { name?: string; class?: string } = $props();
	const Icon = $derived(getProjectIcon(name));
</script>

<Icon class={className} />
