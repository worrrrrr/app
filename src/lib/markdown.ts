function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function safeUrl(url: string): string {
	const trimmed = url.trim();
	if (/^(javascript|data|vbscript):/i.test(trimmed)) return '#';
	return trimmed;
}

function renderInline(text: string): string {
	let html = escapeHtml(text);
	const tokens: string[] = [];
	const stash = (value: string) => {
		const index = tokens.push(value) - 1;
		return `\u0000${index}\u0000`;
	};

	html = html.replace(/`([^`]+)`/g, (_, code: string) => stash(`<code>${code}</code>`));
	html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt: string, url: string) =>
		stash(
			`<img src="${escapeHtml(safeUrl(url))}" alt="${escapeHtml(alt)}" class="max-w-full rounded-lg" />`
		)
	);
	html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label: string, url: string) => {
		const href = escapeHtml(safeUrl(url));
		return stash(
			`<a href="${href}" target="_blank" rel="noreferrer noopener">${label}</a>`
		);
	});
	html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
	html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
	html = html.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
	html = html.replace(/(^|[^_])_([^_\n]+)_/g, '$1<em>$2</em>');
	html = html.replace(/~~([^~]+)~~/g, '<del>$1</del>');

	return html.replace(/\u0000(\d+)\u0000/g, (_, index: string) => tokens[Number(index)] ?? '');
}

export function renderMarkdown(source: string): string {
	const lines = source.replace(/\r\n?/g, '\n').split('\n');
	const output: string[] = [];
	let paragraph: string[] = [];
	let listType: 'ul' | 'ol' | null = null;
	let inCode = false;
	let codeLanguage = '';
	let codeLines: string[] = [];

	const flushParagraph = () => {
		if (paragraph.length === 0) return;
		output.push(`<p>${paragraph.map(renderInline).join('<br />')}</p>`);
		paragraph = [];
	};

	const closeList = () => {
		if (!listType) return;
		output.push(`</${listType}>`);
		listType = null;
	};

	for (const line of lines) {
		const fence = line.match(/^\s*```(\S*)\s*$/);
		if (fence) {
			if (inCode) {
				output.push(
					`<pre><code${codeLanguage ? ` class="language-${escapeHtml(codeLanguage)}"` : ''}>${escapeHtml(
						codeLines.join('\n')
					)}</code></pre>`
				);
				inCode = false;
				codeLanguage = '';
				codeLines = [];
			} else {
				flushParagraph();
				closeList();
				inCode = true;
				codeLanguage = fence[1] ?? '';
			}
			continue;
		}

		if (inCode) {
			codeLines.push(line);
			continue;
		}

		if (line.trim() === '') {
			flushParagraph();
			closeList();
			continue;
		}

		const heading = line.match(/^\s*(#{1,6})\s+(.*)$/);
		if (heading) {
			flushParagraph();
			closeList();
			const level = heading[1].length;
			output.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
			continue;
		}

		if (/^\s*([-*_])\s*(\1\s*){2,}$/.test(line)) {
			flushParagraph();
			closeList();
			output.push('<hr />');
			continue;
		}

		const quote = line.match(/^\s*>\s?(.*)$/);
		if (quote) {
			flushParagraph();
			closeList();
			output.push(`<blockquote>${renderInline(quote[1])}</blockquote>`);
			continue;
		}

		const unordered = line.match(/^\s*[-*+]\s+(.*)$/);
		if (unordered) {
			flushParagraph();
			if (listType !== 'ul') {
				closeList();
				output.push('<ul>');
				listType = 'ul';
			}
			output.push(`<li>${renderInline(unordered[1])}</li>`);
			continue;
		}

		const ordered = line.match(/^\s*\d+[.)]\s+(.*)$/);
		if (ordered) {
			flushParagraph();
			if (listType !== 'ol') {
				closeList();
				output.push('<ol>');
				listType = 'ol';
			}
			output.push(`<li>${renderInline(ordered[1])}</li>`);
			continue;
		}

		closeList();
		paragraph.push(line);
	}

	if (inCode) {
		output.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
	}
	flushParagraph();
	closeList();

	return output.join('\n');
}
