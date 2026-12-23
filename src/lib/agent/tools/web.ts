const USER_AGENT =
	'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';
const API_USER_AGENT = 'WorHarness/1.0 (local AI assistant)';

function decodeEntities(text: string) {
	return text
		.replace(/&nbsp;/gi, ' ')
		.replace(/&amp;/gi, '&')
		.replace(/&lt;/gi, '<')
		.replace(/&gt;/gi, '>')
		.replace(/&quot;/gi, '"')
		.replace(/&#39;|&apos;/gi, "'")
		.replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
		.replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number(dec)));
}

function stripNoise(html: string) {
	return html
		.replace(/<script[\s\S]*?<\/script>/gi, '')
		.replace(/<style[\s\S]*?<\/style>/gi, '')
		.replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
		.replace(/<svg[\s\S]*?<\/svg>/gi, '')
		.replace(/<!--[\s\S]*?-->/g, '');
}

function htmlToText(html: string) {
	const cleaned = stripNoise(html)
		.replace(/<(br|hr)\s*\/?>/gi, '\n')
		.replace(/<\/(p|div|section|article|header|footer|li|tr|h[1-6]|blockquote|pre)>/gi, '\n')
		.replace(/<li[^>]*>/gi, '- ')
		.replace(/<[^>]+>/g, ' ');
	return decodeEntities(cleaned)
		.replace(/[ \t]+/g, ' ')
		.replace(/\n\s*\n\s*\n+/g, '\n\n')
		.replace(/[ \t]+\n/g, '\n')
		.trim();
}

function htmlToMarkdown(html: string) {
	let text = stripNoise(html);
	text = text.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level: string, body: string) => {
		return `\n\n${'#'.repeat(Number(level))} ${htmlToText(body)}\n\n`;
	});
	text = text.replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, (_, code: string) => {
		return `\n\n\`\`\`\n${decodeEntities(code.replace(/<[^>]+>/g, ''))}\n\`\`\`\n\n`;
	});
	text = text.replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, body: string) => {
		const label = htmlToText(body);
		return label ? `[${label}](${href})` : href;
	});
	text = text.replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**');
	text = text.replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*');
	text = text.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
	text = text.replace(/<li[^>]*>/gi, '\n- ');
	text = text.replace(/<(br)\s*\/?>/gi, '\n');
	text = text.replace(/<\/(p|div|section|article|header|footer|li|tr|blockquote)>/gi, '\n');
	text = text.replace(/<[^>]+>/g, '');
	return decodeEntities(text)
		.replace(/[ \t]+\n/g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

export interface WebFetchInput {
	url: string;
	format?: 'text' | 'markdown' | 'html';
	maxChars?: number;
}

export async function fetchWebPage(input: WebFetchInput) {
	let target: URL;
	try {
		target = new URL(input.url);
	} catch {
		throw new Error(`URL ไม่ถูกต้อง: ${input.url}`);
	}
	if (target.protocol !== 'http:' && target.protocol !== 'https:') {
		throw new Error('รองรับเฉพาะ URL แบบ http/https เท่านั้น');
	}

	const maxChars = Math.min(Math.max(input.maxChars ?? 20_000, 1_000), 80_000);
	const response = await fetch(target.href, {
		headers: {
			'user-agent': USER_AGENT,
			accept: 'text/html,application/xhtml+xml,application/json,text/plain;q=0.9,*/*;q=0.8',
			'accept-language': 'th,en;q=0.8'
		},
		redirect: 'follow',
		signal: AbortSignal.timeout(25_000)
	});
	const contentType = response.headers.get('content-type') ?? '';
	const raw = await response.text();
	const format = input.format ?? 'markdown';

	let content = raw;
	if (contentType.includes('html') || /^\s*<!doctype html/i.test(raw) || /<html[\s>]/i.test(raw)) {
		if (format === 'text') content = htmlToText(raw);
		else if (format === 'markdown') content = htmlToMarkdown(raw);
	} else if (format !== 'html') {
		content = raw.trim();
	}

	const truncated = content.length > maxChars;
	return {
		url: response.url || target.href,
		status: response.status,
		ok: response.ok,
		contentType,
		format,
		truncated,
		content: truncated ? `${content.slice(0, maxChars)}\n... (truncated)` : content
	};
}

export interface WebSearchInput {
	query: string;
	maxResults?: number;
}

export async function searchWeb(input: WebSearchInput) {
	const query = input.query.trim();
	if (!query) throw new Error('กรุณาระบุคำค้นหา');
	const maxResults = Math.min(Math.max(input.maxResults ?? 5, 1), 10);
	const results: Array<{ title: string; url: string; snippet: string; source: string }> = [];

	const addResult = (item: { title: string; url: string; snippet: string; source: string }) => {
		if (!item.title || !item.url || !/^https?:\/\//i.test(item.url)) return;
		if (results.some((existing) => existing.url === item.url)) return;
		results.push({ ...item, snippet: item.snippet.replace(/\s+/g, ' ').trim().slice(0, 500) });
	};

	// DuckDuckGo Instant Answer API (abstract + related topics)
	try {
		const ddgResponse = await fetch(
			`https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`,
			{
				headers: { 'user-agent': API_USER_AGENT },
				signal: AbortSignal.timeout(15_000)
			}
		);
		if (ddgResponse.ok) {
			const data = (await ddgResponse.json()) as {
				Heading?: string;
				AbstractText?: string;
				AbstractURL?: string;
				Results?: Array<{ Text?: string; FirstURL?: string }>;
				RelatedTopics?: Array<{ Text?: string; FirstURL?: string; Topics?: Array<{ Text?: string; FirstURL?: string }> }>;
			};
			if (data.AbstractText && data.AbstractURL) {
				addResult({
					title: data.Heading || query,
					url: data.AbstractURL,
					snippet: data.AbstractText,
					source: 'DuckDuckGo'
				});
			}
			for (const item of data.Results ?? []) {
				if (item.FirstURL && item.Text) {
					addResult({
						title: item.Text.slice(0, 100),
						url: item.FirstURL,
						snippet: item.Text,
						source: 'DuckDuckGo'
					});
				}
			}
			for (const topic of data.RelatedTopics ?? []) {
				const entries = topic.Topics?.length ? topic.Topics : [topic];
				for (const entry of entries) {
					if (entry.FirstURL && entry.Text) {
						addResult({
							title: entry.Text.slice(0, 100),
							url: entry.FirstURL,
							snippet: entry.Text,
							source: 'DuckDuckGo'
						});
					}
				}
			}
		}
	} catch {
		// Instant Answer API is best-effort
	}

	// Wikipedia search API (good for encyclopedic and technical topics)
	try {
		const language = /[\u0E00-\u0E7F]/.test(query) ? 'th' : 'en';
		const wikiResponse = await fetch(
			`https://${language}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
				query
			)}&format=json&srlimit=${maxResults}&origin=*`,
			{
				headers: { 'user-agent': API_USER_AGENT },
				signal: AbortSignal.timeout(15_000)
			}
		);
		if (wikiResponse.ok) {
			const data = (await wikiResponse.json()) as {
				query?: { search?: Array<{ title: string; snippet: string }> };
			};
			for (const item of data.query?.search ?? []) {
				addResult({
					title: item.title,
					url: `https://${language}.wikipedia.org/wiki/${encodeURIComponent(
						item.title.replace(/ /g, '_')
					)}`,
					snippet: decodeEntities(item.snippet.replace(/<[^>]+>/g, '')),
					source: 'Wikipedia'
				});
			}
		}
	} catch {
		// Wikipedia API is best-effort
	}

	return { query, count: results.length, results: results.slice(0, maxResults) };
}
