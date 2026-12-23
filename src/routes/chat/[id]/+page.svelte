<script lang="ts">
	import { page } from '$app/state';
	import ChatView from '#lib/components/chat/ChatView.svelte';
	import { getChatSession } from '#lib/remote/chat.remote.ts';

	const data = $derived(await getChatSession({ id: page.params.id ?? '' }));
</script>

{#if data}
	{#key data.chat.id}
		<ChatView
			chatSummary={data.chat}
			initialMessages={data.messages}
			agents={data.agents}
			projects={data.projects}
		/>
	{/key}
{:else}
	<div class="flex h-full items-center justify-center text-sm text-zinc-400">
		ไม่พบแชทนี้
	</div>
{/if}
