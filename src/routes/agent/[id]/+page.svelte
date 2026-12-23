<script lang="ts">
	import { page } from '$app/state';
	import AgentEditor from '#lib/components/AgentEditor.svelte';
	import { getAgentDetail } from '#lib/remote/agent.remote.ts';

	const data = $derived(await getAgentDetail({ id: page.params.id ?? '' }));
</script>

{#if data}
	{#key data.agent.id}
		<AgentEditor
			agent={data.agent}
			projects={data.projects}
			defaultModel={data.defaultModel}
			providerName={data.providerName}
		/>
	{/key}
{:else}
	<div class="flex h-full items-center justify-center text-sm text-zinc-400">
		ไม่พบเอเจนต์นี้
	</div>
{/if}
