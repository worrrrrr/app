<script lang="ts">
	import {
		SquarePaddingLeft,
		MessagesSquare,
		Bot,
		FolderClosed,
		Search,
		Bookmark,
		SquarePen,
		Palette,
		Settings,
		Settings2,
		ChevronDown,
		ChevronRight,
		X,
		Plus,
		Ellipsis,
		Pencil,
		Trash
	} from '@lucide/svelte';
	import { goto, refreshAll } from '$app/navigation';
	import { page } from '$app/state';
	import Theme from '#lib/components/ui/Theme.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import ProjectIcon from '#lib/components/ProjectIcon.svelte';
	import ProjectIconPicker from '#lib/components/ProjectIconPicker.svelte';
	import Hover from '#lib/components/ui/Hover.svelte';
	import { getProjectColor } from '#lib/project-appearance.ts';
	import { addProject, editProject, removeProject } from '#lib/remote/project.remote.ts';
	import { bookmarkChat, removeChat, startChat } from '#lib/remote/chat.remote.ts';
	import type { AgentSummary, ChatSummary, ProjectSummary } from '#lib/types.ts';

	type Props = {
		open?: boolean;
		projects?: ProjectSummary[];
		chats?: ChatSummary[];
		agents?: AgentSummary[];
		auth?: { enabled: boolean; authenticated: boolean };
	};

	let {
		open = $bindable(true),
		projects = [],
		chats = [],
		agents = [],
		auth = { enabled: false, authenticated: false }
	}: Props = $props();

	const navItem = [
		{ icon: SquarePen, href: '/', label: 'แชทใหม่' },
		{ icon: FolderClosed, href: '/project', label: 'โปรเจกต์' },
		{ icon: MessagesSquare, href: '/chat', label: 'แชททั้งหมด' },
		{ icon: Bot, href: '/agent', label: 'เอเจนต์' }
	];

	let view = $state<'recent' | 'search' | 'projects' | 'bookmarks'>('recent');
	let searchTerm = $state('');
	let searchInputEl = $state<HTMLInputElement | undefined>(undefined);
	let projectsOpen = $state(true);
	let bookmarksOpen = $state(true);
	let recentOpen = $state(true);
	let expandedProjects = $state<Record<string, boolean>>({});
	let openMenuProjectId = $state<string | null>(null);
	let newChatProjectId = $state<string | null>(null);
	let projectOptionsOpen = $state(false);

	let createProjectOpen = $state(false);
	let projectName = $state('');
	let projectDescription = $state('');
	let projectPath = $state('');
	let projectIcon = $state('folder');
	let projectColor = $state('default');
	let creatingProject = $state(false);
	let createProjectError = $state('');

	let settingsOpen = $state(false);
	let settingsProjectId = $state('');
	let settingsName = $state('');
	let settingsDescription = $state('');
	let settingsPath = $state('');
	let settingsIcon = $state('folder');
	let settingsColor = $state('default');
	let savingSettings = $state(false);
	let settingsError = $state('');

	let deleteTarget = $state<ProjectSummary | null>(null);
	let deletingProject = $state(false);
	let deleteChatTarget = $state<ChatSummary | null>(null);
	let deletingChat = $state(false);
	let bookmarkBusyId = $state<string | null>(null);

	const activePath = $derived(page.url.pathname);
	const searching = $derived(searchTerm.trim().length > 0);

	const filteredChats = $derived.by(() => {
		const term = searchTerm.trim().toLowerCase();
		if (!term) return chats;
		return chats.filter(
			(chat) =>
				chat.title.toLowerCase().includes(term) ||
				chat.id.toLowerCase().includes(term) ||
				(chat.projectName ?? '').toLowerCase().includes(term) ||
				(chat.agentName ?? '').toLowerCase().includes(term)
		);
	});

	const searchResults = $derived(searching ? filteredChats.slice(0, 20) : chats.slice(0, 12));

	const chatsByProject = $derived.by(() => {
		const map = new Map<string, ChatSummary[]>();
		for (const chat of chats) {
			if (!chat.projectId) continue;
			const list = map.get(chat.projectId) ?? [];
			list.push(chat);
			map.set(chat.projectId, list);
		}
		return map;
	});

	const activeChat = $derived(chats.find((chat) => activePath === `/chat/${chat.id}`) ?? null);
	const bookmarkedChats = $derived(chats.filter((chat) => chat.bookmarked));

	const groupedRecentChats = $derived.by(() => {
		const startOfToday = new Date();
		startOfToday.setHours(0, 0, 0, 0);
		const today = startOfToday.getTime();
		const day = 86_400_000;
		const source = [...chats]
			.filter((chat) => !chat.projectId)
			.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
		const groups: Array<{ label: string; chats: ChatSummary[] }> = [
			{ label: 'วันนี้', chats: [] },
			{ label: 'เมื่อวาน', chats: [] },
			{ label: '7 วันก่อน', chats: [] },
			{ label: 'เก่ากว่า', chats: [] }
		];
		for (const chat of source) {
			const time = new Date(chat.updatedAt).getTime();
			if (time >= today) groups[0].chats.push(chat);
			else if (time >= today - day) groups[1].chats.push(chat);
			else if (time >= today - day * 7) groups[2].chats.push(chat);
			else groups[3].chats.push(chat);
		}
		return groups.filter((group) => group.chats.length > 0);
	});

	const primaryNav = $derived([
		{ href: '/chat', label: 'แชททั้งหมด', icon: MessagesSquare },
		{ href: '/agent', label: 'เอเจนต์', icon: Bot, count: agents.length }
	]);

	$effect(() => {
		if (view === 'search' && searchInputEl) searchInputEl.focus();
	});

	function isActive(href: string) {
		if (href === '/') return activePath === '/';
		if (href === '/chat') return activePath === '/chat';
		return activePath === href || activePath.startsWith(`${href}/`);
	}

	function toggleProject(id: string) {
		const defaultOpen = activeChat?.projectId === id;
		const current = expandedProjects[id] ?? defaultOpen;
		expandedProjects = { ...expandedProjects, [id]: !current };
	}

	function isProjectExpanded(id: string) {
		return expandedProjects[id] ?? activeChat?.projectId === id;
	}

	function collapseAllProjects() {
		const next: Record<string, boolean> = {};
		for (const project of projects) next[project.id] = false;
		expandedProjects = next;
		projectsOpen = true;
		projectOptionsOpen = false;
	}

	function toggleView(next: 'search' | 'projects' | 'bookmarks') {
		view = view === next ? 'recent' : next;
	}

	function openSearch() {
		view = 'search';
	}

	function openCreateProject() {
		projectName = '';
		projectDescription = '';
		projectPath = '';
		projectIcon = 'folder';
		projectColor = 'default';
		createProjectError = '';
		createProjectOpen = true;
	}

	async function handleCreateProject(event: SubmitEvent) {
		event.preventDefault();
		if (!projectName.trim()) return;
		creatingProject = true;
		createProjectError = '';
		try {
			const project = await addProject({
				name: projectName.trim(),
				description: projectDescription.trim() || undefined,
				path: projectPath.trim() || undefined,
				icon: projectIcon,
				color: projectColor
			});
			createProjectOpen = false;
			projectsOpen = true;
			expandedProjects = { ...expandedProjects, [project.id]: true };
			await refreshAll();
		} catch (error) {
			createProjectError = error instanceof Error ? error.message : 'สร้างโปรเจกต์ไม่สำเร็จ';
		} finally {
			creatingProject = false;
		}
	}

	function openProjectSettings(project: ProjectSummary) {
		openMenuProjectId = null;
		settingsProjectId = project.id;
		settingsName = project.name;
		settingsDescription = project.description;
		settingsPath = project.path;
		settingsIcon = project.icon || 'folder';
		settingsColor = project.color || 'default';
		settingsError = '';
		settingsOpen = true;
	}

	async function handleSaveSettings(event: SubmitEvent) {
		event.preventDefault();
		if (!settingsProjectId || !settingsName.trim()) {
			settingsError = 'กรุณากรอกชื่อโปรเจกต์';
			return;
		}
		savingSettings = true;
		settingsError = '';
		try {
			await editProject({
				id: settingsProjectId,
				name: settingsName.trim(),
				description: settingsDescription.trim(),
				path: settingsPath.trim(),
				icon: settingsIcon,
				color: settingsColor
			});
			settingsOpen = false;
			await refreshAll();
		} catch (error) {
			settingsError = error instanceof Error ? error.message : 'บันทึกไม่สำเร็จ';
		} finally {
			savingSettings = false;
		}
	}

	function requestDeleteProject(project: ProjectSummary) {
		openMenuProjectId = null;
		settingsOpen = false;
		deleteTarget = project;
	}

	async function confirmDeleteProject() {
		if (!deleteTarget) return;
		const id = deleteTarget.id;
		deletingProject = true;
		try {
			await removeProject({ id });
			deleteTarget = null;
			if (activePath.startsWith(`/project/${id}`)) await goto('/project');
			else await refreshAll();
		} finally {
			deletingProject = false;
		}
	}

	async function toggleBookmark(chat: ChatSummary) {
		bookmarkBusyId = chat.id;
		try {
			await bookmarkChat({ id: chat.id, bookmarked: !chat.bookmarked });
			await refreshAll();
		} finally {
			bookmarkBusyId = null;
		}
	}

	async function confirmDeleteChat() {
		if (!deleteChatTarget) return;
		const id = deleteChatTarget.id;
		deletingChat = true;
		try {
			await removeChat({ id });
			deleteChatTarget = null;
			if (activePath === `/chat/${id}`) await goto('/');
			else await refreshAll();
		} finally {
			deletingChat = false;
		}
	}

	async function handleNewChatInProject(projectId: string) {
		newChatProjectId = projectId;
		openMenuProjectId = null;
		try {
			const id = crypto.randomUUID().slice(0, 8);
			await startChat({ id, projectId });
			await goto(`/chat/${id}`);
		} finally {
			newChatProjectId = null;
		}
	}
</script>

{#snippet chatRow(chat: ChatSummary, showProject: boolean)}
	<div
		class="group/chat flex items-center rounded-lg pr-0.5 transition-colors {activePath ===
		`/chat/${chat.id}`
			? 'bg-accent-soft text-accent-soft-foreground'
			: 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'}"
	>
		<a href="/chat/{chat.id}" class="flex min-w-0 flex-1 items-center gap-2 py-2 pr-1 pl-2 text-xs" title={chat.title}>
			{#if chat.bookmarked}
				<Bookmark class="size-3 shrink-0 fill-current opacity-70" />
			{:else}
				<span class="size-1.5 shrink-0 rounded-full bg-zinc-300 dark:bg-zinc-600"></span>
			{/if}
			<span class="truncate">{chat.title}</span>
			{#if showProject && chat.projectName}
				<span class="ml-auto max-w-16 shrink-0 truncate rounded bg-zinc-200/70 px-1 text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
					{chat.projectName}
				</span>
			{/if}
		</a>
		<div class="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover/chat:opacity-100 focus-within:opacity-100">
			<button
				type="button"
				onclick={() => toggleBookmark(chat)}
				disabled={bookmarkBusyId === chat.id}
				class="flex size-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-200/80 hover:text-zinc-700 disabled:opacity-50 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
				aria-label={chat.bookmarked ? 'เลิกบุ๊กมาร์ก' : 'เพิ่มบุ๊กมาร์ก'}
				title={chat.bookmarked ? 'เลิกบุ๊กมาร์ก' : 'บุ๊กมาร์ก'}
			>
				<Bookmark class="size-3 {chat.bookmarked ? 'fill-current' : ''}" />
			</button>
			<button
				type="button"
				onclick={() => (deleteChatTarget = chat)}
				class="flex size-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/40"
				aria-label="ลบแชท"
				title="ลบแชท"
			>
				<Trash class="size-3" />
			</button>
		</div>
	</div>
{/snippet}

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape' && openMenuProjectId) openMenuProjectId = null;
	}}
/>

<aside
	class="flex h-full shrink-0 flex-col border-r border-zinc-200 bg-zinc-50 text-zinc-700 transition-[width] duration-200 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 {open
		? 'w-64'
		: 'w-14'}"
>
	<header class="flex h-12 shrink-0 items-center justify-between gap-1 border-b border-zinc-200 px-2 dark:border-zinc-800">
		<div class="flex items-center gap-0.5">
			<button
				type="button"
				onclick={() => {
					open = !open;
					if (!open) searchTerm = '';
				}}
				class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
				aria-label={open ? 'ย่อแถบด้านซ้าย' : 'ขยายแถบด้านซ้าย'}
				title={open ? 'ย่อแถบด้านซ้าย' : 'ขยายแถบด้านซ้าย'}
			>
				<SquarePaddingLeft class="size-5" />
			</button>

			{#if open}
				<button
					type="button"
					onclick={() => toggleView('search')}
					class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors {view ===
					'search'
						? 'bg-accent-soft text-accent-soft-foreground'
						: 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'}"
					aria-label="ค้นหา"
					title="ค้นหา"
					aria-pressed={view === 'search'}
				>
					<Search class="size-4" />
				</button>
				<button
					type="button"
					onclick={() => toggleView('projects')}
					class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors {view ===
					'projects'
						? 'bg-accent-soft text-accent-soft-foreground'
						: 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'}"
					aria-label="โปรเจกต์"
					title="โปรเจกต์"
					aria-pressed={view === 'projects'}
				>
					<FolderClosed class="size-4" />
				</button>
				<button
					type="button"
					onclick={() => toggleView('bookmarks')}
					class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors {view ===
					'bookmarks'
						? 'bg-accent-soft text-accent-soft-foreground'
						: 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'}"
					aria-label="บุ๊กมาร์ก"
					title="บุ๊กมาร์ก"
					aria-pressed={view === 'bookmarks'}
				>
					<Bookmark class="size-4" />
				</button>
			{/if}
		</div>

		{#if open}
			<div class="flex shrink-0 items-center gap-1 pr-0.5">
				<span class="text-xs font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Wor</span>
				<span class="rounded bg-zinc-900 px-1 py-0.5 font-mono text-[9px] font-medium tracking-widest text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900">
					HARNESS
				</span>
			</div>
		{/if}
	</header>

	{#if open}

		<div class="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
			{#if view === 'search'}
				<div class="pt-3">
					<label class="flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950">
						<Search class="size-3.5 shrink-0 text-zinc-400" />
						<input
							bind:this={searchInputEl}
							bind:value={searchTerm}
							type="search"
							placeholder="ค้นหาแชท..."
							class="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-zinc-400 dark:text-zinc-100"
						/>
						{#if searchTerm}
							<button
								type="button"
								onclick={() => (searchTerm = '')}
								class="flex size-5 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
								aria-label="ล้างคำค้นหา"
							>
								<X class="size-3" />
							</button>
						{/if}
					</label>
					{#if searchResults.length === 0}
						<div class="flex justify-center py-5 text-zinc-300 dark:text-zinc-600">
							<Search class="size-5" />
						</div>
					{:else}
						<nav class="mt-2 flex flex-col gap-0.5">
							{#each searchResults as chat (chat.id)}
								{@render chatRow(chat, true)}
							{/each}
						</nav>
					{/if}
				</div>
			{/if}

			<nav class="{(view === 'recent' ? '' : 'hidden')} mt-2 flex items-center gap-1 px-1">
				<Hover content="แชทใหม่">
					{#snippet trigger()}
						<a
							href="/"
							class="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-colors hover:bg-accent-hover"
							aria-label="แชทใหม่"
						>
							<SquarePen class="size-4" />
						</a>
					{/snippet}
				</Hover>
				{#each primaryNav as item}
					<Hover content={item.label}>
						{#snippet trigger()}
							<a
								href={item.href}
								class="flex size-9 items-center justify-center rounded-lg transition-colors {isActive(item.href)
									? 'bg-accent-soft text-accent-soft-foreground'
									: 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'}"
								aria-label={item.label}
							>
								<item.icon class="size-4" />
							</a>
						{/snippet}
					</Hover>
				{/each}
			</nav>

			<div class="{(view === 'projects' ? '' : 'hidden')} relative mt-4">
				<div class="flex items-center justify-between px-1">
					<button
						type="button"
						onclick={() => (projectsOpen = !projectsOpen)}
						class="flex h-7 min-w-0 cursor-pointer items-center gap-1 rounded-md px-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
						aria-label={projectsOpen ? 'ย่อโปรเจกต์' : 'ขยายโปรเจกต์'}
						title="โปรเจกต์"
					>
						{#if projectsOpen}
							<ChevronDown class="size-3" />
						{:else}
							<ChevronRight class="size-3" />
						{/if}
						<FolderClosed class="size-3.5" />
					</button>
					<div class="flex items-center gap-0.5">
						<button
							type="button"
							onclick={() => (projectOptionsOpen = !projectOptionsOpen)}
							class="flex size-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
							aria-label="ตัวเลือกแถบด้านข้างโปรเจกต์"
							title="ตัวเลือกแถบด้านข้างโปรเจกต์"
						>
							<Settings2 class="size-3.5" />
						</button>
						<button
							type="button"
							onclick={openCreateProject}
							class="flex size-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
							aria-label="เพิ่มโปรเจกต์ใหม่"
							title="สร้างโปรเจกต์ใหม่"
						>
							<Plus class="size-3.5" />
						</button>
					</div>
				</div>

				{#if projectOptionsOpen}
					<button
						type="button"
						class="fixed inset-0 z-20 cursor-default"
						aria-label="ปิดตัวเลือกแถบด้านข้าง"
						onclick={() => (projectOptionsOpen = false)}
					></button>
					<div
						role="menu"
						class="absolute top-7 right-0 z-30 w-48 rounded-xl border border-zinc-200 bg-white p-1 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
					>
						<a
							href="/project"
							class="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
						>
							<FolderClosed class="size-3.5 text-zinc-400" />
							โปรเจกต์ทั้งหมด
						</a>
						<button
							type="button"
							onclick={collapseAllProjects}
							class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
						>
							<ChevronDown class="size-3.5 text-zinc-400" />
							ย่อโปรเจกต์ทั้งหมด
						</button>
					</div>
				{/if}

				{#if projectsOpen}
					{#if projects.length === 0}
						<div class="flex justify-center py-4 text-zinc-300 dark:text-zinc-600">
							<FolderClosed class="size-5" />
						</div>
					{:else}
						<nav class="mt-0.5 flex flex-col gap-0.5">
							{#each projects as project (project.id)}
								<div class="relative">
									<div
										class="group flex items-center gap-1 rounded-lg pr-1 transition-colors {activePath ===
										`/project/${project.id}` || activeChat?.projectId === project.id
											? 'bg-accent-soft'
											: 'hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70'}"
									>
										<button
											type="button"
											onclick={() => toggleProject(project.id)}
											class="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
											aria-label={isProjectExpanded(project.id) ? 'ย่อโปรเจกต์' : 'ขยายโปรเจกต์'}
										>
											{#if isProjectExpanded(project.id)}
												<ChevronDown class="size-3.5" />
											{:else}
												<ChevronRight class="size-3.5" />
											{/if}
										</button>
										<a
											href="/project/{project.id}"
											class="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
											title={project.name}
										>
											<ProjectIcon name={project.icon} class="size-3.5 shrink-0 {getProjectColor(project.color).text}" />
											<span class="truncate">{project.name}</span>
										</a>
										<div class="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 {openMenuProjectId === project.id ? 'opacity-100' : ''}">
											<Hover content="ตัวเลือกโปรเจกต์">
												{#snippet trigger()}
													<button
														type="button"
														onclick={() => (openMenuProjectId = openMenuProjectId === project.id ? null : project.id)}
														class="flex size-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-200/80 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
														aria-label={`คำสั่งโปรเจกต์สำหรับ ${project.name}`}
													>
														<Ellipsis class="size-3.5" />
													</button>
												{/snippet}
											</Hover>
											<Hover content="แชตใหม่ในโปรเจกต์">
												{#snippet trigger()}
													<button
														type="button"
														onclick={() => handleNewChatInProject(project.id)}
														disabled={newChatProjectId === project.id}
														class="flex size-6 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-200/80 hover:text-zinc-700 disabled:opacity-50 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
														aria-label={`แชตใหม่ใน ${project.name}`}
													>
														<SquarePen class="size-3.5" />
													</button>
												{/snippet}
											</Hover>
										</div>
									</div>

									{#if openMenuProjectId === project.id}
										<button
											type="button"
											class="fixed inset-0 z-20 cursor-default"
											aria-label="ปิดเมนูโปรเจกต์"
											onclick={() => (openMenuProjectId = null)}
										></button>
										<div
											role="menu"
											class="absolute top-8 right-1 z-30 w-52 rounded-xl border border-zinc-200 bg-white p-1 shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
										>
											<button
												type="button"
												role="menuitem"
												onclick={() => openProjectSettings(project)}
												class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
											>
												<Settings2 class="size-3.5 text-zinc-400" />
												การตั้งค่าโปรเจกต์
											</button>
											<button
												type="button"
												role="menuitem"
												onclick={() => openProjectSettings(project)}
												class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
											>
												<Pencil class="size-3.5 text-zinc-400" />
												เปลี่ยนชื่อโปรเจกต์
											</button>
											<a
												href="/project/{project.id}"
												role="menuitem"
												onclick={() => (openMenuProjectId = null)}
												class="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
											>
												<FolderClosed class="size-3.5 text-zinc-400" />
												หน้าหลักโปรเจกต์
											</a>
											<div class="my-1 h-px bg-zinc-100 dark:bg-zinc-800"></div>
											<button
												type="button"
												role="menuitem"
												onclick={() => requestDeleteProject(project)}
												class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
											>
												<Trash class="size-3.5" />
												ลบโปรเจกต์
											</button>
										</div>
									{/if}

									{#if isProjectExpanded(project.id)}
										{#if (chatsByProject.get(project.id) ?? []).length === 0}
											<p class="py-1 pl-8 text-[11px] text-zinc-400">ไม่มีแชท</p>
										{:else}
											<nav class="ml-4 flex flex-col gap-0.5 border-l border-zinc-200 pl-2 dark:border-zinc-800">
												{#each chatsByProject.get(project.id) ?? [] as chat (chat.id)}
													{@render chatRow(chat, false)}
												{/each}
											</nav>
										{/if}
									{/if}
								</div>
							{/each}
						</nav>
					{/if}
				{/if}
			</div>

			<div class="{(view === 'bookmarks' ? '' : 'hidden')} mt-4">
				<button
					type="button"
					onclick={() => (bookmarksOpen = !bookmarksOpen)}
					class="flex h-7 cursor-pointer items-center gap-1 rounded-md px-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
					aria-label={bookmarksOpen ? 'ย่อบุ๊กมาร์ก' : 'ขยายบุ๊กมาร์ก'}
					title="บุ๊กมาร์ก"
				>
					{#if bookmarksOpen}
						<ChevronDown class="size-3" />
					{:else}
						<ChevronRight class="size-3" />
					{/if}
					<Bookmark class="size-3.5" />
					{#if bookmarkedChats.length > 0}
						<span class="text-[10px] text-zinc-400">{bookmarkedChats.length}</span>
					{/if}
				</button>
				{#if bookmarksOpen}
					{#if bookmarkedChats.length === 0}
						<div class="flex justify-center py-4 text-zinc-300 dark:text-zinc-600">
							<Bookmark class="size-5" />
						</div>
					{:else}
						<nav class="mt-0.5 flex flex-col gap-0.5">
							{#each bookmarkedChats as chat (chat.id)}
								{@render chatRow(chat, true)}
							{/each}
						</nav>
					{/if}
				{/if}
			</div>

			<div class="{(view === 'recent' ? '' : 'hidden')} mt-4">
				<button
					type="button"
					onclick={() => (recentOpen = !recentOpen)}
					class="flex h-7 cursor-pointer items-center gap-1 rounded-md px-1 text-[11px] font-medium text-zinc-400 transition-colors hover:text-zinc-700 dark:hover:text-zinc-200"
				>
					{#if recentOpen}
						<ChevronDown class="size-3" />
					{:else}
						<ChevronRight class="size-3" />
					{/if}
					<span>ล่าสุด</span>
				</button>
				{#if recentOpen}
					{#if groupedRecentChats.length === 0}
						<div class="flex justify-center py-4 text-zinc-300 dark:text-zinc-600">
							<MessagesSquare class="size-5" />
						</div>
					{:else}
						{#each groupedRecentChats as group (group.label)}
							<div class="mt-1.5">
								<p class="px-2 pb-1 text-[10px] font-medium text-zinc-400">{group.label}</p>
								<nav class="flex flex-col gap-0.5">
									{#each group.chats as chat (chat.id)}
										{@render chatRow(chat, false)}
									{/each}
								</nav>
							</div>
						{/each}
					{/if}
				{/if}
			</div>
		</div>

		<footer class="flex shrink-0 items-center gap-1 border-t border-zinc-200 p-2 dark:border-zinc-800">
			<Theme collapsed={true} />
			<Hover content="ตั้งค่าผู้ให้บริการ">
				{#snippet trigger()}
					<a
						href="/settings/provider"
						class="flex size-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
						aria-label="ตั้งค่าผู้ให้บริการ"
					>
						<Settings class="size-4" />
					</a>
				{/snippet}
			</Hover>
		</footer>
	{:else}
		<div class="flex min-h-0 flex-1 flex-col items-center gap-1 px-2 py-2">
			{#each navItem as item}
				<a
					href={item.href}
					class="flex size-9 items-center justify-center rounded-lg transition-colors {isActive(item.href)
						? 'bg-accent-soft text-accent-soft-foreground'
						: 'text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'}"
					title={item.label}
					aria-label={item.label}
				>
					<item.icon class="size-4" />
				</a>
			{/each}
			<button
				type="button"
				onclick={() => {
					open = true;
					openSearch();
				}}
				class="flex size-9 cursor-pointer items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
				aria-label="ค้นหา"
				title="ค้นหา"
			>
				<Search class="size-4" />
			</button>
		</div>
		<footer class="flex shrink-0 flex-col items-center gap-1 border-t border-zinc-200 p-2 dark:border-zinc-800">
			<Theme collapsed={true} />
			<a
				href="/settings/provider"
				class="flex size-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
				aria-label="ตั้งค่า"
				title="ตั้งค่าผู้ให้บริการ"
			>
				<Settings class="size-4" />
			</a>
		</footer>
	{/if}
</aside>

<Modal open={createProjectOpen} onclose={() => (createProjectOpen = false)} title="สร้างโปรเจกต์" size="md">
	<form id="sidebar-create-project-form" onsubmit={handleCreateProject} class="space-y-3">
		<div>
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">ชื่อโปรเจกต์</span>
			<div class="relative">
				<div class="absolute top-1/2 left-1 -translate-y-1/2">
					<ProjectIconPicker bind:icon={projectIcon} bind:color={projectColor} label="เปลี่ยนไอคอนและสีของโปรเจกต์ใหม่" />
				</div>
				<input
					type="text"
					bind:value={projectName}
					required
					placeholder="ทริปโตเกียว"
					class="h-11 w-full rounded-xl border border-zinc-200 bg-white pr-3 pl-12 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				/>
			</div>
		</div>
		<div class="grid gap-3 sm:grid-cols-2">
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">คำอธิบาย (ไม่บังคับ)</span>
				<textarea
					bind:value={projectDescription}
					rows="2"
					placeholder="รายละเอียดสั้น ๆ ของโปรเจกต์"
					class="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				></textarea>
			</label>
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">โฟลเดอร์ทำงาน (ไม่บังคับ)</span>
				<input
					type="text"
					bind:value={projectPath}
					placeholder="C:\\Users\\you\\projects\\my-app"
					class="h-[60px] w-full rounded-xl border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				/>
			</label>
		</div>
		{#if createProjectError}
			<p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">{createProjectError}</p>
		{/if}
	</form>
	{#snippet footer()}
		<Button variant="primary" type="submit" form="sidebar-create-project-form" disabled={!projectName.trim() || creatingProject}>
			{creatingProject ? 'กำลังสร้าง...' : 'สร้างโปรเจกต์'}
		</Button>
	{/snippet}
</Modal>

<Modal open={settingsOpen} onclose={() => (settingsOpen = false)} title="การตั้งค่าโปรเจกต์" size="md">
	<form id="sidebar-project-settings-form" onsubmit={handleSaveSettings} class="space-y-3.5">
		<div>
			<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">ชื่อโปรเจกต์</span>
			<div class="relative">
				<div class="absolute top-1/2 left-1 -translate-y-1/2">
					<ProjectIconPicker bind:icon={settingsIcon} bind:color={settingsColor} label="เปลี่ยนไอคอนและสีของโปรเจกต์" />
				</div>
				<input
					type="text"
					bind:value={settingsName}
					required
					class="h-11 w-full rounded-xl border border-zinc-200 bg-white pr-3 pl-12 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900"
				/>
			</div>
		</div>
		<div class="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-700 dark:bg-zinc-800/50">
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">คำอธิบาย</span>
				<textarea
					bind:value={settingsDescription}
					rows="2"
					placeholder="รายละเอียดสั้น ๆ ของโปรเจกต์"
					class="w-full resize-none rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
				></textarea>
			</label>
			<label class="block">
				<span class="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">โฟลเดอร์ทำงาน</span>
				<input
					type="text"
					bind:value={settingsPath}
					placeholder="C:\\Users\\you\\projects\\my-app"
					class="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-xs outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
				/>
			</label>
		</div>
		{#if settingsError}
			<p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400">{settingsError}</p>
		{/if}
	</form>
	{#snippet footer()}
		<div class="flex w-full items-center justify-between gap-2">
			<Button
				variant="danger"
				size="sm"
				onclick={() => {
					const project = projects.find((item) => item.id === settingsProjectId);
					if (project) requestDeleteProject(project);
				}}
			>
				<Trash class="size-3.5" />
				ลบโปรเจกต์
			</Button>
			<div class="flex items-center gap-2">
				<Button variant="ghost" onclick={() => (settingsOpen = false)} disabled={savingSettings}>ยกเลิก</Button>
				<Button variant="primary" type="submit" form="sidebar-project-settings-form" disabled={savingSettings || !settingsName.trim()}>
					{savingSettings ? 'กำลังบันทึก...' : 'บันทึก'}
				</Button>
			</div>
		</div>
	{/snippet}
</Modal>

<Modal
	open={deleteTarget !== null}
	onclose={() => (deleteTarget = null)}
	title="ลบโปรเจกต์นี้?"
	description="แชทและเอเจนต์ที่เกี่ยวข้องจะยังอยู่ แต่จะถูกตัดออกจากโปรเจกต์"
	size="sm"
>
	<p class="text-sm text-zinc-600 dark:text-zinc-300">{deleteTarget?.name ?? ''}</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (deleteTarget = null)} disabled={deletingProject}>ยกเลิก</Button>
		<Button variant="danger" onclick={confirmDeleteProject} disabled={deletingProject}>
			{deletingProject ? 'กำลังลบ...' : 'ลบโปรเจกต์'}
		</Button>
	{/snippet}
</Modal>

<Modal
	open={deleteChatTarget !== null}
	onclose={() => (deleteChatTarget = null)}
	title="ลบแชทนี้?"
	description="ประวัติข้อความทั้งหมดในแชทจะถูกลบอย่างถาวร"
	size="sm"
>
	<p class="text-sm text-zinc-600 dark:text-zinc-300">{deleteChatTarget?.title ?? ''}</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (deleteChatTarget = null)} disabled={deletingChat}>ยกเลิก</Button>
		<Button variant="danger" onclick={confirmDeleteChat} disabled={deletingChat}>
			{deletingChat ? 'กำลังลบ...' : 'ลบแชท'}
		</Button>
	{/snippet}
</Modal>
