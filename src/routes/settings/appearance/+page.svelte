<script lang="ts">
	import {
		Palette,
		Monitor,
		Sun,
		Moon,
		RotateCcw,
		ChevronDown,
		Settings,
		Check,
		Sparkles
	} from '@lucide/svelte';
	import {
		theme,
		THEME_PRESETS,
		ACCENT_COLORS,
		THEME_MODES,
		CONTRAST_MODES,
		FONT_SIZE_MIN,
		FONT_SIZE_MAX,
		CODE_FONT_SIZE_MIN,
		CODE_FONT_SIZE_MAX,
		normalizeHex,
		type ThemeMode,
		type ThemePreset
	} from '#lib/stores/theme.svelte.ts';
	import ThemePreview from '#lib/components/ui/ThemePreview.svelte';

	let advancedOpen = $state(false);
	let backgroundText = $state('');
	let foregroundText = $state('');
	let presetFilter = $state<'all' | 'dark' | 'light'>('all');

	const presetFilters: Array<{ id: 'all' | 'dark' | 'light'; label: string }> = [
		{ id: 'all', label: 'ทั้งหมด' },
		{ id: 'dark', label: 'มืด' },
		{ id: 'light', label: 'สว่าง' }
	];

	$effect(() => {
		backgroundText = theme.effectiveBackground;
	});

	$effect(() => {
		foregroundText = theme.effectiveForeground;
	});

	const backgroundValid = $derived(normalizeHex(backgroundText) !== null);
	const foregroundValid = $derived(normalizeHex(foregroundText) !== null);
	const filteredPresets = $derived(
		THEME_PRESETS.filter((preset) => presetFilter === 'all' || preset.tone === presetFilter)
	);
	const presetThemes = $derived(filteredPresets.filter((preset) => preset.group === 'preset'));
	const gradientThemes = $derived(filteredPresets.filter((preset) => preset.group === 'gradient'));

	function previewPalette(mode: ThemeMode) {
		const active = theme.activePreset;
		if (mode === 'light') return active.light;
		if (mode === 'dark') return active.dark;
		return null;
	}

	function handleBackgroundText(event: Event) {
		const value = (event.currentTarget as HTMLInputElement).value;
		backgroundText = value;
		const hex = normalizeHex(value);
		if (hex) theme.setBackground(hex);
	}

	function handleBackgroundPicker(event: Event) {
		theme.setBackground((event.currentTarget as HTMLInputElement).value);
	}

	function handleForegroundText(event: Event) {
		const value = (event.currentTarget as HTMLInputElement).value;
		foregroundText = value;
		const hex = normalizeHex(value);
		if (hex) theme.setForeground(hex);
	}

	function handleForegroundPicker(event: Event) {
		theme.setForeground((event.currentTarget as HTMLInputElement).value);
	}

	function resetBackgroundText() {
		backgroundText = theme.effectiveBackground;
	}

	function resetForegroundText() {
		foregroundText = theme.effectiveForeground;
	}
</script>

<div class="mx-auto flex h-full max-w-3xl flex-col px-4 text-zinc-800 dark:text-zinc-100">
	<header class="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800">
		<div class="flex items-center gap-2">
			<Palette class="size-4 text-zinc-400" />
			<h1 class="text-sm font-semibold">การแสดงผล</h1>
		</div>
		<a
			href="/settings/provider"
			class="flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
		>
			<Settings class="size-3.5" />
			ผู้ให้บริการโมเดล
		</a>
	</header>

	{#snippet presetCard(preset: ThemePreset)}
		<button
			type="button"
			onclick={() => theme.setPreset(preset.id)}
			class="group block min-w-0 cursor-pointer text-left"
			aria-pressed={theme.preset === preset.id}
			title={preset.label}
		>
			<div
				class="relative overflow-hidden rounded-xl border-2 shadow-sm transition-all {theme.preset ===
				preset.id
					? 'border-accent ring-2 ring-accent/20'
					: 'border-zinc-200 hover:border-zinc-300 hover:shadow-md dark:border-zinc-700 dark:hover:border-zinc-500'}"
			>
				<ThemePreview palette={preset[preset.tone]} />
				{#if theme.preset === preset.id}
					<span
						class="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-accent text-accent-foreground shadow"
					>
						<Check class="size-3" />
					</span>
				{/if}
			</div>
			<span
				class="mt-1.5 block truncate px-0.5 text-[11px] font-medium {theme.preset === preset.id
					? 'text-accent'
					: 'text-zinc-600 dark:text-zinc-300'}">{preset.label}</span
			>
		</button>
	{/snippet}

	<main class="min-h-0 flex-1 overflow-y-auto py-6 pb-10">
		<h2 class="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">การแสดงผล</h2>
		<p class="mt-1 text-xs text-zinc-500 dark:text-zinc-400">เลือกสีและฟอนต์ที่แสดงในแอป</p>

		<section class="mt-7">
			<h3 class="text-sm font-semibold text-zinc-900 dark:text-zinc-50">รูปแบบการแสดงผล</h3>
			<div class="mt-2 border-t border-zinc-100 dark:border-zinc-800">
				<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-zinc-100 py-4 dark:border-zinc-800">
					<div class="min-w-0 flex-1 basis-48">
						<p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">โหมดสี</p>
						<p class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
							ใช้โหมดสว่างหรือโหมดมืด หรือปรับตามการตั้งค่าระบบของคุณ
						</p>
					</div>
					<div class="ml-auto flex shrink-0 items-center gap-2">
						{#each THEME_MODES as item (item.id)}
							<button
								type="button"
								onclick={() => theme.setMode(item.id)}
								class="group relative flex h-12 w-[76px] cursor-pointer items-center justify-center rounded-xl border-2 p-1.5 transition-all {theme.mode ===
								item.id
									? 'border-accent ring-2 ring-accent/25'
									: 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600'}"
								aria-label={item.label}
								title={item.label}
								aria-pressed={theme.mode === item.id}
							>
								{#if item.id === 'system'}
									<span class="relative flex h-full w-full overflow-hidden rounded-lg border border-zinc-200/70 dark:border-zinc-700">
										<span
											class="flex h-full w-1/2 flex-col justify-center gap-1 p-1"
											style="background-color: {theme.activePreset.light.bg}; background-image: {theme
												.activePreset.light.gradient ?? 'none'}; background-size: cover;"
										>
											<span class="h-1 w-3/4 rounded-full" style="background-color: {theme.activePreset.light.fg}; opacity: 0.65"></span>
											<span class="h-1 w-full rounded-full" style="background-color: {theme.activePreset.light.fg}; opacity: 0.18"></span>
											<span class="h-1 w-1/2 rounded-full" style="background-color: {theme.activePreset.light.accent}"></span>
										</span>
										<span
											class="flex h-full w-1/2 flex-col justify-center gap-1 p-1"
											style="background-color: {theme.activePreset.dark.bg}; background-image: {theme
												.activePreset.dark.gradient ?? 'none'}; background-size: cover;"
										>
											<span class="h-1 w-3/4 rounded-full" style="background-color: {theme.activePreset.dark.fg}; opacity: 0.75"></span>
											<span class="h-1 w-full rounded-full" style="background-color: {theme.activePreset.dark.fg}; opacity: 0.22"></span>
											<span class="h-1 w-1/2 rounded-full" style="background-color: {theme.activePreset.dark.accent}"></span>
										</span>
									</span>
								{:else}
									<span
										class="flex h-full w-full flex-col justify-center gap-1 rounded-lg border border-zinc-200/70 p-1.5 dark:border-zinc-700"
										style="background-color: {previewPalette(item.id)?.bg}; background-image: {previewPalette(
											item.id
										)?.gradient ?? 'none'}; background-size: cover;"
									>
										<span class="h-1 w-2/3 rounded-full" style="background-color: {previewPalette(item.id)?.fg}; opacity: 0.7"></span>
										<span class="h-1 w-full rounded-full" style="background-color: {previewPalette(item.id)?.fg}; opacity: 0.18"></span>
										<span class="h-1 w-4/5 rounded-full" style="background-color: {previewPalette(item.id)?.fg}; opacity: 0.18"></span>
										<span class="mt-0.5 h-1 w-1/2 rounded-full" style="background-color: {previewPalette(item.id)?.accent}"></span>
									</span>
								{/if}
							</button>
						{/each}
					</div>
				</div>

				<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-zinc-100 py-4 dark:border-zinc-800">
					<div class="min-w-0 flex-1 basis-48">
						<p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">โหมดคอนทราสต์สูง</p>
						<p class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
							ทำให้มองเห็นข้อความ ไอคอน และตัวควบคุมที่มีสีจางได้ง่ายขึ้น
						</p>
					</div>
					<div class="ml-auto flex shrink-0 items-center gap-0.5 rounded-full border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-900">
						{#each CONTRAST_MODES as item (item.id)}
							<button
								type="button"
								onclick={() => theme.setContrast(item.id)}
								class="flex h-7 cursor-pointer items-center justify-center rounded-full px-2.5 text-[11px] font-medium transition-colors {theme.contrast ===
								item.id
									? 'bg-accent-soft text-accent-soft-foreground'
									: 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'}"
								aria-pressed={theme.contrast === item.id}
							>
								{item.label}
							</button>
						{/each}
					</div>
				</div>
			</div>
		</section>

		<section class="mt-7">
			<h3 class="text-sm font-semibold text-zinc-900 dark:text-zinc-50">ธีม</h3>
			<div class="mt-2 border-t border-zinc-100 dark:border-zinc-800">
				<div class="border-b border-zinc-100 py-4 dark:border-zinc-800">
					<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
						<div class="min-w-0 flex-1 basis-48">
							<p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">เลือกธีมสำเร็จรูป</p>
							<p class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
								เริ่มจากธีมสำเร็จรูป แล้วปรับสีและแบบอักษร
							</p>
						</div>
						<div
							class="ml-auto flex shrink-0 items-center gap-0.5 rounded-full border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-900"
						>
							{#each presetFilters as item (item.id)}
								<button
									type="button"
									onclick={() => (presetFilter = item.id)}
									class="flex h-7 cursor-pointer items-center justify-center rounded-full px-2.5 text-[11px] font-medium transition-colors {presetFilter ===
									item.id
										? 'bg-accent text-accent-foreground'
										: 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'}"
									aria-pressed={presetFilter === item.id}
								>
									{item.label}
								</button>
							{/each}
						</div>
					</div>

					<div class="mt-4 space-y-6">
						{#if presetThemes.length > 0}
							<div>
								<div class="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
									<Palette class="size-3.5" />
									พรีเซ็ต
								</div>
								<div class="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-x-3 gap-y-4">
									{#each presetThemes as preset (preset.id)}
										{@render presetCard(preset)}
									{/each}
								</div>
							</div>
						{/if}

						{#if gradientThemes.length > 0}
							<div>
								<div class="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
									<Sparkles class="size-3.5" />
									ไล่สี
								</div>
								<div class="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-x-3 gap-y-4">
									{#each gradientThemes as preset (preset.id)}
										{@render presetCard(preset)}
									{/each}
								</div>
							</div>
						{/if}
					</div>
				</div>

				<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-zinc-100 py-4 dark:border-zinc-800">
					<div class="min-w-0 flex-1 basis-48">
						<p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">สีหลัก</p>
						<p class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
							กำหนดสีสำหรับส่วนที่ไฮไลต์และตัวควบคุมที่เลือก
						</p>
					</div>
					<div class="ml-auto flex shrink-0 flex-wrap items-center justify-end gap-2">
						{#each ACCENT_COLORS as item (item.id)}
							<button
								type="button"
								onclick={() => theme.setAccent(item.id)}
								class="flex size-6 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110 {theme.activeAccentId ===
								item.id
									? 'ring-2 ring-accent ring-offset-2 ring-offset-white dark:ring-offset-zinc-900'
									: ''}"
								style="background-color: {item.color}"
								aria-label={item.label}
								title={item.label}
								aria-pressed={theme.activeAccentId === item.id}
							>
								{#if theme.activeAccentId === item.id}
									<Check class="size-3" style="color: #fff" />
								{/if}
							</button>
						{/each}
						<label
							class="relative flex size-6 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-zinc-300 bg-[conic-gradient(from_0deg,#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7,#ef4444)] transition-transform hover:scale-110 dark:border-zinc-600 {theme.activeAccentId ===
							'custom'
								? 'ring-2 ring-accent ring-offset-2 ring-offset-white dark:ring-offset-zinc-900'
								: ''}"
							title="สีกำหนดเอง"
						>
							<input
								type="color"
								value={theme.baseAccent}
								oninput={(event) => theme.setCustomAccent(event.currentTarget.value)}
								class="absolute inset-0 size-full cursor-pointer opacity-0"
								aria-label="สีหลักกำหนดเอง"
							/>
							{#if theme.activeAccentId === 'custom'}
								<Check class="pointer-events-none size-3" style="color: #fff" />
							{/if}
						</label>
					</div>
				</div>

				<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-zinc-100 py-4 dark:border-zinc-800">
					<div class="min-w-0 flex-1 basis-48">
						<p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">พื้นหลัง</p>
						<p class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
							ตั้งค่าสีพื้นหลังของคอนเทนต์ในแอป
						</p>
					</div>
					<div class="ml-auto flex shrink-0 items-center gap-2">
						{#if theme.backgroundOverride}
							<button
								type="button"
								onclick={() => theme.resetBackground()}
								class="flex size-7 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
								aria-label="ใช้สีพื้นหลังจากธีม"
								title="ใช้สีจากธีม"
							>
								<RotateCcw class="size-3.5" />
							</button>
						{/if}
						<label
							class="relative flex size-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-zinc-300 dark:border-zinc-600"
							style="background-color: {theme.effectiveBackground}"
							title="เลือกสีพื้นหลัง"
						>
							<input
								type="color"
								value={theme.effectiveBackground}
								oninput={handleBackgroundPicker}
								class="absolute inset-0 size-full cursor-pointer opacity-0"
								aria-label="เลือกสีพื้นหลัง"
							/>
						</label>
						<input
							type="text"
							value={backgroundText}
							oninput={handleBackgroundText}
							onblur={resetBackgroundText}
							maxlength="7"
							spellcheck="false"
							class="h-8 w-21 rounded-full border bg-white px-2.5 font-mono text-[11px] uppercase outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20 dark:bg-zinc-900 {backgroundValid
								? 'border-zinc-200 text-zinc-700 dark:border-zinc-700 dark:text-zinc-200'
								: 'border-red-400 text-red-600 dark:border-red-500 dark:text-red-400'}"
							aria-label="รหัสสีพื้นหลัง"
						/>
					</div>
				</div>

				<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-zinc-100 py-4 dark:border-zinc-800">
					<div class="min-w-0 flex-1 basis-48">
						<p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">พื้นหน้า</p>
						<p class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">เลือกสีข้อความหลัก</p>
					</div>
					<div class="ml-auto flex shrink-0 items-center gap-2">
						{#if theme.foregroundOverride}
							<button
								type="button"
								onclick={() => theme.resetForeground()}
								class="flex size-7 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
								aria-label="ใช้สีพื้นหน้าจากธีม"
								title="ใช้สีจากธีม"
							>
								<RotateCcw class="size-3.5" />
							</button>
						{/if}
						<label
							class="relative flex size-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-zinc-300 dark:border-zinc-600"
							style="background-color: {theme.effectiveForeground}"
							title="เลือกสีพื้นหน้า"
						>
							<input
								type="color"
								value={theme.effectiveForeground}
								oninput={handleForegroundPicker}
								class="absolute inset-0 size-full cursor-pointer opacity-0"
								aria-label="เลือกสีพื้นหน้า"
							/>
						</label>
						<input
							type="text"
							value={foregroundText}
							oninput={handleForegroundText}
							onblur={resetForegroundText}
							maxlength="7"
							spellcheck="false"
							class="h-8 w-21 rounded-full border bg-white px-2.5 font-mono text-[11px] uppercase outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20 dark:bg-zinc-900 {foregroundValid
								? 'border-zinc-200 text-zinc-700 dark:border-zinc-700 dark:text-zinc-200'
								: 'border-red-400 text-red-600 dark:border-red-500 dark:text-red-400'}"
							aria-label="รหัสสีพื้นหน้า"
						/>
					</div>
				</div>
			</div>
		</section>

		<section class="mt-7">
			<button
				type="button"
				onclick={() => (advancedOpen = !advancedOpen)}
				class="flex h-9 cursor-pointer items-center gap-1.5 rounded-lg text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
				aria-expanded={advancedOpen}
			>
				<ChevronDown class="size-4 transition-transform {advancedOpen ? '' : '-rotate-90'}" />
				การตั้งค่าขั้นสูง
			</button>

			{#if advancedOpen}
				<div class="mt-2 border-t border-zinc-100 dark:border-zinc-800">
					<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-zinc-100 py-4 dark:border-zinc-800">
						<div class="min-w-0 flex-1 basis-48">
							<p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">ขนาดแบบอักษร</p>
							<p class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
								ขนาดตัวอักษรหลักของอินเทอร์เฟซ
							</p>
						</div>
						<div class="ml-auto flex shrink-0 items-center gap-1.5">
							<input
								type="number"
								min={FONT_SIZE_MIN}
								max={FONT_SIZE_MAX}
								value={theme.fontSize}
								oninput={(event) => theme.setFontSize(event.currentTarget.valueAsNumber)}
								class="h-8 w-16 rounded-full border border-zinc-200 bg-white px-2.5 text-center font-mono text-xs text-zinc-700 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
								aria-label="ขนาดแบบอักษร"
							/>
							<span class="text-[11px] text-zinc-400">px</span>
						</div>
					</div>

					<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-zinc-100 py-4 dark:border-zinc-800">
						<div class="min-w-0 flex-1 basis-48">
							<p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">
								ขนาดแบบอักษรสำหรับโค้ด
							</p>
							<p class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
								ขนาดตัวอักษรในบล็อกโค้ด
							</p>
						</div>
						<div class="ml-auto flex shrink-0 items-center gap-1.5">
							<input
								type="number"
								min={CODE_FONT_SIZE_MIN}
								max={CODE_FONT_SIZE_MAX}
								value={theme.codeFontSize}
								oninput={(event) => theme.setCodeFontSize(event.currentTarget.valueAsNumber)}
								class="h-8 w-16 rounded-full border border-zinc-200 bg-white px-2.5 text-center font-mono text-xs text-zinc-700 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
								aria-label="ขนาดแบบอักษรสำหรับโค้ด"
							/>
							<span class="text-[11px] text-zinc-400">px</span>
						</div>
					</div>

					<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-zinc-100 py-4 dark:border-zinc-800">
						<div class="min-w-0 flex-1 basis-48">
							<p class="text-sm font-medium text-zinc-900 dark:text-zinc-50">รีเซ็ตธีม</p>
							<p class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
								คืนค่าสี โหมด และขนาดตัวอักษรเป็นค่าเริ่มต้น
							</p>
						</div>
						<button
							type="button"
							onclick={() => theme.reset()}
							class="ml-auto flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 px-3 text-[11px] font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
						>
							<RotateCcw class="size-3.5" />
							รีเซ็ต
						</button>
					</div>
				</div>
			{/if}
		</section>
	</main>
</div>
