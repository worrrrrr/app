export type ArtifactKind = 'start' | 'artifact';
export type ArtifactType = 'article' | 'memory' | 'tasks' | 'web' | 'terminal' | 'tools';
export type ArtifactView = 'edit' | 'preview';

export interface ArtifactTab {
	id: string;
	kind: ArtifactKind;
	type: ArtifactType | null;
	title: string;
	content: string;
	view: ArtifactView;
}

export function defaultArtifactContent(type: ArtifactType): string {
	switch (type) {
		case 'article':
			return '# Untitled\n';
		case 'memory':
			return '# Memory\n\n- ';
		case 'tasks':
			return '- [ ] งานแรก\n- [ ] งานถัดไป\n';
		case 'web':
			return '<div style="font-family: system-ui, sans-serif; padding: 24px;">\n  <h1>Hello Web</h1>\n  <p>Start typing your web content here...</p>\n</div>';
		case 'terminal':
			return '# บันทึกคำสั่งหรือสคริปต์\n';
		case 'tools':
			return '{\n  "tool": "",\n  "input": {}\n}\n';
	}
}

function defaultView(type: ArtifactType): ArtifactView {
	if (type === 'web' || type === 'tasks') return 'preview';
	return 'edit';
}

const START_TAB: ArtifactTab = {
	id: 'start',
	kind: 'start',
	type: null,
	title: 'Start',
	content: '',
	view: 'edit'
};

class ArtifactStore {
	tabs = $state<ArtifactTab[]>([{ ...START_TAB }]);
	activeId = $state('start');
	private counter = 1;

	get activeTab(): ArtifactTab {
		return this.tabs.find((tab) => tab.id === this.activeId) ?? this.tabs[0];
	}

	setActive(id: string) {
		if (this.tabs.some((tab) => tab.id === id)) {
			this.activeId = id;
		}
	}

	addArtifact(type: ArtifactType = 'article'): ArtifactTab {
		const id = `artifact-${Date.now().toString(36)}-${this.counter++}`;
		const tab: ArtifactTab = {
			id,
			kind: 'artifact',
			type,
			title: 'Untitled',
			content: defaultArtifactContent(type),
			view: defaultView(type)
		};
		this.tabs = [...this.tabs, tab];
		this.activeId = id;
		return tab;
	}

	closeTab(id: string) {
		if (id === 'start') return;
		const index = this.tabs.findIndex((tab) => tab.id === id);
		if (index === -1) return;
		const remaining = this.tabs.filter((tab) => tab.id !== id);
		this.tabs = remaining;
		if (this.activeId === id) {
			const next = remaining[Math.max(0, index - 1)] ?? remaining[0];
			this.activeId = next?.id ?? 'start';
		}
	}

	updateTab(id: string, patch: Partial<Pick<ArtifactTab, 'title' | 'content' | 'view'>>) {
		this.tabs = this.tabs.map((tab) => (tab.id === id ? { ...tab, ...patch } : tab));
	}
}

export const artifacts = new ArtifactStore();
