<script lang="ts">
	import { onMount } from 'svelte';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import SidebarLeft from '#lib/components/layout/SidebarLeft.svelte';
	import SidebarRight from '#lib/components/layout/SidebarRight.svelte';
	import { getShellData } from '#lib/remote/layout.remote.ts';
	import { getAuthStatus } from '#lib/remote/auth.remote.ts';
	import { theme } from '#lib/stores/theme.svelte.ts';

	let { children }: LayoutProps = $props();

	onMount(() => {
		theme.init();
	});

	const auth = $derived(await getAuthStatus());
	const data = $derived(auth.enabled && !auth.authenticated ? null : await getShellData());

	let max = $state(false);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app-shell flex h-dvh overflow-hidden text-zinc-900 dark:text-zinc-100">
	{#if data}
		<SidebarLeft
			projects={data.projects}
			chats={data.chats}
			agents={data.agents}
			auth={data.auth}
		/>
	{/if}
	{#if !max}
		<main class="min-w-0 flex-1 overflow-hidden">
			{@render children()}
		</main>
	{/if}
	{#if data}
		<SidebarRight bind:max />
	{/if}
</div>
