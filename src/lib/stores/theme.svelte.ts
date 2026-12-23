export type ThemeMode = 'light' | 'dark' | 'system';
export type ThemeContrast = 'system' | 'always' | 'never';
export type ThemePresetId =
	| 'default'
	| 'paper'
	| 'ocean'
	| 'forest'
	| 'rose'
	| 'lavender'
	| 'sunset'
	| 'midnight'
	| 'alpine'
	| 'dune'
	| 'tide'
	| 'blossom'
	| 'orbit'
	| 'after-rain'
	| 'ember'
	| 'kanagawa'
	| 'aurora'
	| 'violet-hour'
	| 'phosphor'
	| 'mirage'
	| 'nebula'
	| 'frost'
	| 'carbon'
	| 'peach'
	| 'lilac'
	| 'dusk';
export type AccentId = 'neutral' | 'red' | 'orange' | 'amber' | 'green' | 'blue' | 'violet' | 'pink';

export type ThemePalette = {
	bg: string;
	fg: string;
	accent: string;
	gradient?: string;
};

export type ThemePreset = {
	id: ThemePresetId;
	label: string;
	swatch: AccentId;
	tone: 'light' | 'dark';
	group: 'preset' | 'gradient';
	featured?: boolean;
	light: ThemePalette;
	dark: ThemePalette;
};

export const THEME_PRESETS: ThemePreset[] = [
	{
		id: 'default',
		label: 'ค่าเริ่มต้น',
		swatch: 'neutral',
		tone: 'light',
		group: 'preset',
		featured: true,
		light: { bg: '#ffffff', fg: '#18181b', accent: '#18181b' },
		dark: { bg: '#09090b', fg: '#fafafa', accent: '#f4f4f5' }
	},
	{
		id: 'paper',
		label: 'Paper',
		swatch: 'amber',
		tone: 'light',
		group: 'preset',
		featured: true,
		light: { bg: '#fbf7ef', fg: '#2b241b', accent: '#b45309' },
		dark: { bg: '#1b1712', fg: '#f5efe4', accent: '#f59e0b' }
	},
	{
		id: 'ocean',
		label: 'Ocean',
		swatch: 'blue',
		tone: 'light',
		group: 'preset',
		featured: true,
		light: {
			bg: '#f4fafd',
			fg: '#0f2937',
			accent: '#0284c7',
			gradient: 'linear-gradient(135deg, #f7fcff 0%, #e3f2fb 55%, #cfe8f7 100%)'
		},
		dark: {
			bg: '#06151e',
			fg: '#e6f4fb',
			accent: '#38bdf8',
			gradient: 'linear-gradient(135deg, #04121a 0%, #0a2a3d 55%, #10425f 100%)'
		}
	},
	{
		id: 'forest',
		label: 'Forest',
		swatch: 'green',
		tone: 'light',
		group: 'preset',
		featured: true,
		light: {
			bg: '#f5faf5',
			fg: '#14261a',
			accent: '#16a34a',
			gradient: 'linear-gradient(135deg, #f8fcf8 0%, #e2f1e5 55%, #c8e4cf 100%)'
		},
		dark: {
			bg: '#07150d',
			fg: '#e8f5eb',
			accent: '#4ade80',
			gradient: 'linear-gradient(135deg, #05110a 0%, #0f2b1a 55%, #1a452b 100%)'
		}
	},
	{
		id: 'rose',
		label: 'Rose',
		swatch: 'pink',
		tone: 'light',
		group: 'preset',
		featured: true,
		light: {
			bg: '#fdf6f8',
			fg: '#2c141b',
			accent: '#e11d48',
			gradient: 'linear-gradient(135deg, #fff8fa 0%, #fbe4eb 55%, #f5cdd9 100%)'
		},
		dark: {
			bg: '#1c0a10',
			fg: '#fce8ee',
			accent: '#fb7185',
			gradient: 'linear-gradient(135deg, #17070d 0%, #34101d 55%, #4c1829 100%)'
		}
	},
	{
		id: 'lavender',
		label: 'Lavender',
		swatch: 'violet',
		tone: 'light',
		group: 'preset',
		featured: true,
		light: {
			bg: '#faf8ff',
			fg: '#1e1730',
			accent: '#7c3aed',
			gradient: 'linear-gradient(135deg, #fcfaff 0%, #eee8ff 55%, #ddd0fb 100%)'
		},
		dark: {
			bg: '#130d24',
			fg: '#ede8fb',
			accent: '#a78bfa',
			gradient: 'linear-gradient(135deg, #0f0a1e 0%, #221744 55%, #32205f 100%)'
		}
	},
	{
		id: 'sunset',
		label: 'Sunset',
		swatch: 'orange',
		tone: 'light',
		group: 'preset',
		featured: true,
		light: {
			bg: '#fff8f4',
			fg: '#2d1810',
			accent: '#ea580c',
			gradient: 'linear-gradient(135deg, #fffaf6 0%, #ffe9d9 55%, #ffd3b5 100%)'
		},
		dark: {
			bg: '#1f0f09',
			fg: '#fdeee5',
			accent: '#fb923c',
			gradient: 'linear-gradient(135deg, #1a0c07 0%, #35180d 55%, #4f2212 100%)'
		}
	},
	{
		id: 'midnight',
		label: 'Midnight',
		swatch: 'violet',
		tone: 'dark',
		group: 'gradient',
		featured: true,
		light: {
			bg: '#f4f6fb',
			fg: '#111827',
			accent: '#4f46e5',
			gradient: 'linear-gradient(135deg, #f7f8fd 0%, #e6e9f8 55%, #d4d9f2 100%)'
		},
		dark: {
			bg: '#050914',
			fg: '#e8edfb',
			accent: '#818cf8',
			gradient:
				'radial-gradient(circle at 78% 18%, rgba(99, 102, 241, 0.32), transparent 46%), linear-gradient(135deg, #05070f 0%, #101736 55%, #1d2554 100%)'
		}
	},
	{
		id: 'alpine',
		label: 'Alpine',
		swatch: 'green',
		tone: 'dark',
		group: 'preset',
		light: {
			bg: '#f1f6f1',
			fg: '#14241a',
			accent: '#15803d',
			gradient: 'linear-gradient(135deg, #edf5ed 0%, #cfe2d2 55%, #9fb9a3 100%)'
		},
		dark: {
			bg: '#09150f',
			fg: '#e4f3e8',
			accent: '#4ade80',
			gradient: 'linear-gradient(135deg, #07130d 0%, #163324 55%, #2b5a3f 100%)'
		}
	},
	{
		id: 'dune',
		label: 'Dune',
		swatch: 'amber',
		tone: 'light',
		group: 'preset',
		light: {
			bg: '#faf3e7',
			fg: '#322413',
			accent: '#b45309',
			gradient: 'linear-gradient(135deg, #fbf4e8 0%, #efdcc0 55%, #ddc09a 100%)'
		},
		dark: {
			bg: '#1c150d',
			fg: '#f5e9d6',
			accent: '#f59e0b',
			gradient: 'linear-gradient(135deg, #17110b 0%, #2d2114 55%, #44301b 100%)'
		}
	},
	{
		id: 'tide',
		label: 'Tide',
		swatch: 'blue',
		tone: 'dark',
		group: 'preset',
		light: {
			bg: '#f0fafa',
			fg: '#0c2a2a',
			accent: '#0d9488',
			gradient: 'linear-gradient(135deg, #f3fbfb 0%, #d9f0f0 55%, #b9e2e2 100%)'
		},
		dark: {
			bg: '#041416',
			fg: '#daf7f5',
			accent: '#2dd4bf',
			gradient:
				'radial-gradient(circle at 75% 25%, rgba(45, 212, 191, 0.22), transparent 45%), linear-gradient(135deg, #031113 0%, #0a2a2c 100%)'
		}
	},
	{
		id: 'blossom',
		label: 'Blossom',
		swatch: 'pink',
		tone: 'light',
		group: 'preset',
		light: {
			bg: '#fdf5f8',
			fg: '#2e1620',
			accent: '#db2777',
			gradient: 'linear-gradient(135deg, #fef7fa 0%, #f6dce8 55%, #e9bdd0 100%)'
		},
		dark: {
			bg: '#1e0d15',
			fg: '#fbe6ef',
			accent: '#f472b6',
			gradient: 'linear-gradient(135deg, #180a11 0%, #321524 55%, #4b1d35 100%)'
		}
	},
	{
		id: 'orbit',
		label: 'Orbit',
		swatch: 'violet',
		tone: 'dark',
		group: 'preset',
		light: {
			bg: '#f5f6ff',
			fg: '#171a36',
			accent: '#4f46e5'
		},
		dark: {
			bg: '#0b0e24',
			fg: '#e6e9ff',
			accent: '#818cf8',
			gradient:
				'radial-gradient(circle at 80% 15%, rgba(99, 102, 241, 0.28), transparent 45%), linear-gradient(135deg, #070a1c 0%, #12173a 100%)'
		}
	},
	{
		id: 'after-rain',
		label: 'After rain',
		swatch: 'blue',
		tone: 'light',
		group: 'preset',
		light: {
			bg: '#eef3f5',
			fg: '#1a2a32',
			accent: '#0f766e',
			gradient: 'linear-gradient(135deg, #f3f7f8 0%, #dde8eb 55%, #c5d6db 100%)'
		},
		dark: {
			bg: '#0c1619',
			fg: '#e4f0f3',
			accent: '#2dd4bf',
			gradient: 'linear-gradient(135deg, #091114 0%, #172a30 55%, #243f47 100%)'
		}
	},
	{
		id: 'ember',
		label: 'Ember',
		swatch: 'orange',
		tone: 'dark',
		group: 'preset',
		light: {
			bg: '#fbf2ed',
			fg: '#32180f',
			accent: '#c2410c'
		},
		dark: {
			bg: '#170b08',
			fg: '#f9e7de',
			accent: '#fb923c',
			gradient:
				'radial-gradient(circle at 25% 20%, rgba(251, 146, 60, 0.22), transparent 45%), linear-gradient(135deg, #120806 0%, #2b140c 100%)'
		}
	},
	{
		id: 'kanagawa',
		label: 'Kanagawa',
		swatch: 'blue',
		tone: 'light',
		group: 'preset',
		light: {
			bg: '#f3f1e9',
			fg: '#18233a',
			accent: '#1d4ed8',
			gradient: 'linear-gradient(135deg, #f6f4ec 0%, #e9e5d8 55%, #d7d3c6 100%)'
		},
		dark: {
			bg: '#0d1422',
			fg: '#e8ecf5',
			accent: '#60a5fa',
			gradient: 'linear-gradient(135deg, #0a101b 0%, #16233b 55%, #223458 100%)'
		}
	},
	{
		id: 'aurora',
		label: 'Aurora',
		swatch: 'green',
		tone: 'dark',
		group: 'gradient',
		light: {
			bg: '#eefaf5',
			fg: '#0e2a20',
			accent: '#10b981'
		},
		dark: {
			bg: '#04120f',
			fg: '#e2fbf2',
			accent: '#34d399',
			gradient:
				'radial-gradient(circle at 25% 20%, rgba(52, 211, 153, 0.25), transparent 48%), radial-gradient(circle at 80% 70%, rgba(59, 130, 246, 0.22), transparent 45%), linear-gradient(135deg, #03100d 0%, #0a2420 100%)'
		}
	},
	{
		id: 'violet-hour',
		label: 'Violet hour',
		swatch: 'violet',
		tone: 'dark',
		group: 'gradient',
		light: {
			bg: '#f2efff',
			fg: '#1c1838',
			accent: '#8b5cf6'
		},
		dark: {
			bg: '#120f2b',
			fg: '#ece8ff',
			accent: '#a78bfa',
			gradient:
				'radial-gradient(circle at 75% 25%, rgba(139, 92, 246, 0.3), transparent 45%), linear-gradient(135deg, #0c0a20 0%, #251b57 100%)'
		}
	},
	{
		id: 'phosphor',
		label: 'Phosphor',
		swatch: 'green',
		tone: 'dark',
		group: 'preset',
		light: {
			bg: '#f2faf4',
			fg: '#0f2416',
			accent: '#16a34a'
		},
		dark: {
			bg: '#06130c',
			fg: '#d8fbe4',
			accent: '#4ade80',
			gradient:
				'radial-gradient(circle at 20% 20%, rgba(74, 222, 128, 0.18), transparent 42%), linear-gradient(135deg, #04100a 0%, #0a2214 100%)'
		}
	},
	{
		id: 'mirage',
		label: 'Mirage',
		swatch: 'orange',
		tone: 'light',
		group: 'preset',
		light: {
			bg: '#faf4ea',
			fg: '#2c2118',
			accent: '#d97706',
			gradient: 'linear-gradient(135deg, #fbf6ec 0%, #f0e0c9 55%, #e2c9a6 100%)'
		},
		dark: {
			bg: '#1b130b',
			fg: '#f5ead9',
			accent: '#fbbf24',
			gradient: 'linear-gradient(135deg, #16100a 0%, #2b1e11 55%, #3f2c18 100%)'
		}
	},
	{
		id: 'nebula',
		label: 'Nebula',
		swatch: 'violet',
		tone: 'dark',
		group: 'preset',
		light: {
			bg: '#f5f4fb',
			fg: '#1a1730',
			accent: '#7c3aed'
		},
		dark: {
			bg: '#080b18',
			fg: '#e6ecff',
			accent: '#a78bfa',
			gradient:
				'radial-gradient(circle at 80% 25%, rgba(167, 139, 250, 0.25), transparent 45%), radial-gradient(circle at 15% 80%, rgba(244, 114, 182, 0.2), transparent 40%), linear-gradient(135deg, #050711 0%, #0d1630 100%)'
		}
	},
	{
		id: 'frost',
		label: 'Frost',
		swatch: 'blue',
		tone: 'light',
		group: 'preset',
		light: {
			bg: '#f6faff',
			fg: '#0f2136',
			accent: '#0284c7',
			gradient: 'linear-gradient(135deg, #f8fbff 0%, #e3effb 60%, #d0e4f7 100%)'
		},
		dark: {
			bg: '#0a1522',
			fg: '#e6f1fb',
			accent: '#38bdf8',
			gradient: 'linear-gradient(135deg, #08111b 0%, #13263b 55%, #1d3652 100%)'
		}
	},
	{
		id: 'carbon',
		label: 'Carbon',
		swatch: 'neutral',
		tone: 'dark',
		group: 'preset',
		light: {
			bg: '#f4f4f5',
			fg: '#18181b',
			accent: '#52525b'
		},
		dark: {
			bg: '#18181b',
			fg: '#f4f4f5',
			accent: '#a1a1aa'
		}
	},
	{
		id: 'peach',
		label: 'Peach',
		swatch: 'orange',
		tone: 'light',
		group: 'gradient',
		light: {
			bg: '#ffe9dc',
			fg: '#3b1b10',
			accent: '#ea580c',
			gradient: 'linear-gradient(135deg, #ffe8dc 0%, #ffd3bd 50%, #ffb99c 100%)'
		},
		dark: {
			bg: '#2a140d',
			fg: '#fde8de',
			accent: '#fb923c',
			gradient: 'linear-gradient(135deg, #22100a 0%, #3a1c12 100%)'
		}
	},
	{
		id: 'lilac',
		label: 'Lilac',
		swatch: 'violet',
		tone: 'light',
		group: 'gradient',
		light: {
			bg: '#f3ecff',
			fg: '#231537',
			accent: '#7c3aed',
			gradient: 'linear-gradient(135deg, #f5efff 0%, #e8dcff 50%, #d7c4ff 100%)'
		},
		dark: {
			bg: '#160d26',
			fg: '#f0e8ff',
			accent: '#a78bfa',
			gradient: 'linear-gradient(135deg, #120a20 0%, #281545 100%)'
		}
	},
	{
		id: 'dusk',
		label: 'Dusk',
		swatch: 'pink',
		tone: 'dark',
		group: 'gradient',
		light: {
			bg: '#faeef7',
			fg: '#2c1328',
			accent: '#c026d3'
		},
		dark: {
			bg: '#1b0b1e',
			fg: '#f8e6f7',
			accent: '#e879f9',
			gradient:
				'radial-gradient(circle at 20% 20%, rgba(217, 70, 239, 0.28), transparent 45%), linear-gradient(135deg, #140715 0%, #35102f 100%)'
		}
	}
];

export const FEATURED_PRESETS = THEME_PRESETS.filter((item) => item.featured);

export const ACCENT_COLORS: Array<{ id: AccentId; label: string; color: string }> = [
	{ id: 'neutral', label: 'ค่าเริ่มต้น', color: '#18181b' },
	{ id: 'red', label: 'แดง', color: '#dc2626' },
	{ id: 'orange', label: 'ส้ม', color: '#ea580c' },
	{ id: 'amber', label: 'เหลือง', color: '#d97706' },
	{ id: 'green', label: 'เขียว', color: '#16a34a' },
	{ id: 'blue', label: 'น้ำเงิน', color: '#2563eb' },
	{ id: 'violet', label: 'ม่วง', color: '#7c3aed' },
	{ id: 'pink', label: 'ชมพู', color: '#db2777' }
];

export const THEME_MODES: Array<{ id: ThemeMode; label: string }> = [
	{ id: 'light', label: 'สว่าง' },
	{ id: 'dark', label: 'มืด' },
	{ id: 'system', label: 'ตามระบบ' }
];

export const CONTRAST_MODES: Array<{ id: ThemeContrast; label: string }> = [
	{ id: 'system', label: 'ตามระบบ' },
	{ id: 'always', label: 'เปิด' },
	{ id: 'never', label: 'ปิด' }
];

export const FONT_SIZE_MIN = 12;
export const FONT_SIZE_MAX = 18;
export const DEFAULT_FONT_SIZE = 14;
export const CODE_FONT_SIZE_MIN = 10;
export const CODE_FONT_SIZE_MAX = 18;
export const DEFAULT_CODE_FONT_SIZE = 12;

const STORAGE_KEY = 'wor-appearance';
const VARS_KEY = 'wor-appearance-vars';
const LEGACY_MODE_KEY = 'wor-theme';
const LEGACY_COLOR_KEY = 'wor-theme-color';

type RGB = [number, number, number];

function clamp(value: number, min: number, max: number) {
	return Math.min(max, Math.max(min, value));
}

export function normalizeHex(value: string | null | undefined): string | null {
	if (!value) return null;
	let hex = value.trim().replace(/^#/, '');
	if (hex.length === 3) {
		hex = hex
			.split('')
			.map((char) => char + char)
			.join('');
	}
	if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
	return `#${hex.toLowerCase()}`;
}

function parseHex(hex: string): RGB {
	const normalized = normalizeHex(hex) ?? '#000000';
	const value = parseInt(normalized.slice(1), 16);
	return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toHex(rgb: RGB) {
	return `#${rgb.map((channel) => Math.round(clamp(channel, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
}

function mix(a: string, b: string, amount: number) {
	const [ar, ag, ab] = parseHex(a);
	const [br, bg, bb] = parseHex(b);
	const t = clamp(amount, 0, 1);
	return toHex([ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t]);
}

function luminance(hex: string) {
	const [r, g, b] = parseHex(hex).map((channel) => {
		const value = channel / 255;
		return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string) {
	const la = luminance(a);
	const lb = luminance(b);
	return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function readableOn(background: string) {
	return contrastRatio('#ffffff', background) >= contrastRatio('#09090b', background)
		? '#ffffff'
		: '#09090b';
}

function sameColor(a: string | null | undefined, b: string | null | undefined) {
	return normalizeHex(a) === normalizeHex(b);
}

type BuildParams = {
	bg: string;
	fg: string;
	accentBase: string;
	gradient?: string;
	dark: boolean;
	highContrast: boolean;
	fontSize: number;
	codeFontSize: number;
};

function buildCssVars({
	bg,
	fg,
	accentBase,
	gradient,
	dark,
	highContrast,
	fontSize,
	codeFontSize
}: BuildParams): Record<string, string> {
	let background = bg;
	let foreground = fg;

	if (highContrast) {
		background = dark ? '#000000' : '#ffffff';
		foreground = dark ? '#ffffff' : '#000000';
	}

	let accent = accentBase;
	if (dark) {
		let guard = 0;
		while (luminance(accent) < 0.34 && guard < 8) {
			accent = mix(accent, '#ffffff', 0.22);
			guard++;
		}
	} else {
		let guard = 0;
		while (luminance(accent) > 0.72 && guard < 8) {
			accent = mix(accent, '#000000', 0.22);
			guard++;
		}
	}

	const accentForeground = readableOn(accent);
	const accentHover = dark ? mix(accent, '#ffffff', 0.18) : mix(accent, '#000000', 0.16);
	const accentSoft = mix(background, accent, dark ? 0.22 : 0.12);
	const accentSoftForeground = mix(accent, foreground, 0.38);

	const lightWeights = highContrast
		? { 50: 0.05, 100: 0.12, 200: 0.28, 300: 0.45, 400: 0.62, 500: 0.72, 600: 0.82, 700: 0.9, 800: 0.95, 900: 0.98, 950: 1 }
		: { 50: 0.03, 100: 0.065, 200: 0.12, 300: 0.22, 400: 0.36, 500: 0.48, 600: 0.6, 700: 0.72, 800: 0.84, 900: 0.94, 950: 1 };
	const darkWeights = highContrast
		? { 50: 1, 100: 0.97, 200: 0.92, 300: 0.84, 400: 0.72, 500: 0.58, 600: 0.48, 700: 0.36, 800: 0.24, 900: 0.1, 950: 0 }
		: { 50: 1, 100: 0.93, 200: 0.85, 300: 0.75, 400: 0.62, 500: 0.48, 600: 0.32, 700: 0.19, 800: 0.11, 900: 0.055, 950: 0 };

	const weights = dark ? darkWeights : lightWeights;
	const zinc: Record<number, string> = {};
	for (const [step, weight] of Object.entries(weights)) {
		zinc[Number(step)] = mix(background, foreground, weight);
	}

	const surface = dark ? mix(background, foreground, 0.055) : mix(background, '#ffffff', 0.65);

	const vars: Record<string, string> = {
		'--app-bg': background,
		'--app-bg-image': highContrast ? 'none' : (gradient ?? 'none'),
		'--app-surface': surface,
		'--app-fg': foreground,
		'--app-font-scale': String(clamp(fontSize, FONT_SIZE_MIN, FONT_SIZE_MAX) / DEFAULT_FONT_SIZE),
		'--code-font-size': `${clamp(codeFontSize, CODE_FONT_SIZE_MIN, CODE_FONT_SIZE_MAX)}px`,
		'--accent': accent,
		'--accent-hover': accentHover,
		'--accent-foreground': accentForeground,
		'--accent-soft': accentSoft,
		'--accent-soft-foreground': accentSoftForeground
	};

	for (const [step, value] of Object.entries(zinc)) {
		vars[`--color-zinc-${step}`] = value;
	}
	if (!dark) {
		// In light mode, `bg-white` is the main surface color of the app.
		vars['--color-white'] = surface;
	}

	return vars;
}

type SavedAppearance = {
	mode?: ThemeMode;
	preset?: ThemePresetId;
	accentOverride?: string | null;
	backgroundOverride?: string | null;
	foregroundOverride?: string | null;
	contrast?: ThemeContrast;
	fontSize?: number;
	codeFontSize?: number;
};

class ThemeStore {
	mode = $state<ThemeMode>('system');
	preset = $state<ThemePresetId>('default');
	accentOverride = $state<string | null>(null);
	backgroundOverride = $state<string | null>(null);
	foregroundOverride = $state<string | null>(null);
	contrast = $state<ThemeContrast>('system');
	fontSize = $state<number>(DEFAULT_FONT_SIZE);
	codeFontSize = $state<number>(DEFAULT_CODE_FONT_SIZE);

	systemDark = $state(false);
	systemContrast = $state(false);
	initialized = $state(false);
	private mediaDark: MediaQueryList | null = null;
	private mediaContrast: MediaQueryList | null = null;

	get activePreset() {
		return THEME_PRESETS.find((item) => item.id === this.preset) ?? THEME_PRESETS[0];
	}

	get dark() {
		return this.mode === 'dark' || (this.mode === 'system' && this.systemDark);
	}

	get highContrast() {
		if (this.contrast === 'always') return true;
		if (this.contrast === 'never') return false;
		return this.systemContrast;
	}

	get activePalette() {
		return this.activePreset[this.dark ? 'dark' : 'light'];
	}

	get effectiveBackground() {
		return this.backgroundOverride ?? this.activePalette.bg;
	}

	get effectiveForeground() {
		return this.foregroundOverride ?? this.activePalette.fg;
	}

	get effectiveGradient() {
		return this.backgroundOverride ? undefined : this.activePalette.gradient;
	}

	get baseAccent() {
		return this.accentOverride ?? this.activePalette.accent;
	}

	get activeAccentId(): AccentId | 'custom' {
		if (this.accentOverride) {
			const match = ACCENT_COLORS.find((item) => sameColor(item.color, this.accentOverride));
			return match ? match.id : 'custom';
		}
		return this.activePreset.swatch;
	}

	init() {
		if (this.initialized || typeof window === 'undefined') return;
		this.initialized = true;

		this.mediaDark = window.matchMedia('(prefers-color-scheme: dark)');
		this.mediaContrast = window.matchMedia('(prefers-contrast: more)');
		this.systemDark = this.mediaDark.matches;
		this.systemContrast = this.mediaContrast.matches;

		this.load();

		this.mediaDark.addEventListener('change', (event) => {
			this.systemDark = event.matches;
			if (this.mode === 'system') this.apply();
		});
		this.mediaContrast.addEventListener('change', (event) => {
			this.systemContrast = event.matches;
			if (this.contrast === 'system') this.apply();
		});

		this.apply();
	}

	private load() {
		let saved: SavedAppearance = {};
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) saved = JSON.parse(raw) as SavedAppearance;
		} catch {
			saved = {};
		}

		if (saved.mode === 'light' || saved.mode === 'dark' || saved.mode === 'system') {
			this.mode = saved.mode;
		} else {
			try {
				const legacyMode = localStorage.getItem(LEGACY_MODE_KEY);
				if (legacyMode === 'light' || legacyMode === 'dark' || legacyMode === 'system') {
					this.mode = legacyMode;
				}
			} catch {
				// ignore storage restrictions
			}
		}

		if (saved.preset && THEME_PRESETS.some((item) => item.id === saved.preset)) {
			this.preset = saved.preset;
		}

		const savedAccent = normalizeHex(saved.accentOverride ?? null);
		if (savedAccent) {
			this.accentOverride = savedAccent;
		} else if (saved.accentOverride === undefined) {
			try {
				const legacyColor = localStorage.getItem(LEGACY_COLOR_KEY);
				const legacyMatch = ACCENT_COLORS.find(
					(item) => item.id === legacyColor && item.id !== 'neutral'
				);
				if (legacyMatch) this.accentOverride = legacyMatch.color;
			} catch {
				// ignore storage restrictions
			}
		}

		if (saved.backgroundOverride !== undefined) {
			this.backgroundOverride = normalizeHex(saved.backgroundOverride);
		}
		if (saved.foregroundOverride !== undefined) {
			this.foregroundOverride = normalizeHex(saved.foregroundOverride);
		}

		if (saved.contrast === 'system' || saved.contrast === 'always' || saved.contrast === 'never') {
			this.contrast = saved.contrast;
		}
		if (typeof saved.fontSize === 'number' && Number.isFinite(saved.fontSize)) {
			this.fontSize = clamp(Math.round(saved.fontSize), FONT_SIZE_MIN, FONT_SIZE_MAX);
		}
		if (typeof saved.codeFontSize === 'number' && Number.isFinite(saved.codeFontSize)) {
			this.codeFontSize = clamp(
				Math.round(saved.codeFontSize),
				CODE_FONT_SIZE_MIN,
				CODE_FONT_SIZE_MAX
			);
		}
	}

	private save() {
		const data: SavedAppearance = {
			mode: this.mode,
			preset: this.preset,
			accentOverride: this.accentOverride,
			backgroundOverride: this.backgroundOverride,
			foregroundOverride: this.foregroundOverride,
			contrast: this.contrast,
			fontSize: this.fontSize,
			codeFontSize: this.codeFontSize
		};
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
		} catch {
			// ignore storage restrictions
		}
	}

	apply() {
		if (typeof window === 'undefined') return;
		const root = document.documentElement;
		const dark = this.dark;
		const highContrast = this.highContrast;

		root.classList.toggle('dark', dark);
		root.dataset.theme = this.mode;
		root.dataset.themePreset = this.preset;
		root.dataset.themeColor = this.activeAccentId;
		root.dataset.contrast = highContrast ? 'high' : 'normal';

		const vars = buildCssVars({
			bg: this.effectiveBackground,
			fg: this.effectiveForeground,
			accentBase: this.baseAccent,
			gradient: this.effectiveGradient,
			dark,
			highContrast,
			fontSize: this.fontSize,
			codeFontSize: this.codeFontSize
		});

		for (const [key, value] of Object.entries(vars)) {
			root.style.setProperty(key, value);
		}
		try {
			localStorage.setItem(VARS_KEY, JSON.stringify(vars));
		} catch {
			// ignore storage restrictions
		}
	}

	setMode(mode: ThemeMode) {
		this.mode = mode;
		this.save();
		this.apply();
	}

	setPreset(preset: ThemePresetId) {
		const next = THEME_PRESETS.find((item) => item.id === preset);
		if (!next) return;
		this.preset = preset;
		this.mode = next.tone;
		this.accentOverride = null;
		this.backgroundOverride = null;
		this.foregroundOverride = null;
		this.save();
		this.apply();
	}

	setAccent(accent: AccentId) {
		const match = ACCENT_COLORS.find((item) => item.id === accent);
		if (!match) return;
		this.accentOverride = match.color;
		this.save();
		this.apply();
	}

	setCustomAccent(value: string) {
		const hex = normalizeHex(value);
		if (!hex) return;
		this.accentOverride = hex;
		this.save();
		this.apply();
	}

	setBackground(value: string) {
		const hex = normalizeHex(value);
		if (!hex) return;
		this.backgroundOverride = hex;
		this.save();
		this.apply();
	}

	setForeground(value: string) {
		const hex = normalizeHex(value);
		if (!hex) return;
		this.foregroundOverride = hex;
		this.save();
		this.apply();
	}

	setContrast(contrast: ThemeContrast) {
		this.contrast = contrast;
		this.save();
		this.apply();
	}

	setFontSize(value: number) {
		if (!Number.isFinite(value)) return;
		this.fontSize = clamp(Math.round(value), FONT_SIZE_MIN, FONT_SIZE_MAX);
		this.save();
		this.apply();
	}

	setCodeFontSize(value: number) {
		if (!Number.isFinite(value)) return;
		this.codeFontSize = clamp(Math.round(value), CODE_FONT_SIZE_MIN, CODE_FONT_SIZE_MAX);
		this.save();
		this.apply();
	}

	resetBackground() {
		this.backgroundOverride = null;
		this.save();
		this.apply();
	}

	resetForeground() {
		this.foregroundOverride = null;
		this.save();
		this.apply();
	}

	reset() {
		this.mode = 'system';
		this.preset = 'default';
		this.accentOverride = null;
		this.backgroundOverride = null;
		this.foregroundOverride = null;
		this.contrast = 'system';
		this.fontSize = DEFAULT_FONT_SIZE;
		this.codeFontSize = DEFAULT_CODE_FONT_SIZE;
		this.save();
		this.apply();
	}
}

export const theme = new ThemeStore();
