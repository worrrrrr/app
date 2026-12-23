import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { UIMessage } from 'ai';
import type {
	Agent,
	AgentSummary,
	Chat,
	ChatSummary,
	CreateAgentInput,
	CreateChatInput,
	CreateProjectInput,
	Project,
	ProjectSummary,
	ProviderConfig,
	ProviderInput,
	StoredMessage,
	ToolName,
	UpdateAgentInput,
	UpdateChatInput,
	UpdateProjectInput,
	UpdateProviderInput
} from '#lib/types.ts';
import { TOOL_NAMES } from '#lib/types.ts';

const DEFAULT_PROVIDER_ID = 'default-ollama';
const DEFAULT_OLLAMA_URL = 'http://127.0.0.1:11434';
const DEFAULT_OLLAMA_MODEL = 'lfm3:1.7b';

type Row = Record<string, unknown>;

function now() {
	return new Date().toISOString();
}

export function newId(prefix = '') {
	const id = crypto.randomUUID().replace(/-/g, '').slice(0, 10);
	return prefix ? `${prefix}_${id}` : id;
}

function parseTools(raw: unknown): ToolName[] {
	try {
		const parsed = JSON.parse(String(raw ?? '[]'));
		if (!Array.isArray(parsed)) return [...TOOL_NAMES];
		const tools = parsed.filter((item): item is ToolName =>
			TOOL_NAMES.includes(item as ToolName)
		);
		return tools.length > 0 ? tools : [...TOOL_NAMES];
	} catch {
		return [...TOOL_NAMES];
	}
}

function mapProject(row: Row): Project {
	return {
		id: String(row.id),
		name: String(row.name),
		description: String(row.description ?? ''),
		path: String(row.path ?? ''),
		icon: String(row.icon ?? 'folder'),
		color: String(row.color ?? 'default'),
		createdAt: String(row.created_at),
		updatedAt: String(row.updated_at)
	};
}

function mapAgent(row: Row): Agent {
	return {
		id: String(row.id),
		projectId: row.project_id ? String(row.project_id) : null,
		name: String(row.name),
		description: String(row.description ?? ''),
		systemPrompt: String(row.system_prompt ?? ''),
		model: String(row.model ?? ''),
		tools: parseTools(row.tools),
		createdAt: String(row.created_at),
		updatedAt: String(row.updated_at)
	};
}

function mapProvider(row: Row): ProviderConfig {
	return {
		id: String(row.id),
		name: String(row.name),
		baseUrl: String(row.base_url),
		apiKey: String(row.api_key ?? ''),
		defaultModel: String(row.default_model ?? ''),
		isDefault: Boolean(row.is_default),
		createdAt: String(row.created_at),
		updatedAt: String(row.updated_at)
	};
}

function mapChatSummary(row: Row): ChatSummary {
	return {
		id: String(row.id),
		title: String(row.title),
		projectId: row.project_id ? String(row.project_id) : null,
		projectName: row.project_name ? String(row.project_name) : null,
		agentId: row.agent_id ? String(row.agent_id) : null,
		agentName: row.agent_name ? String(row.agent_name) : null,
		createdAt: String(row.created_at),
		updatedAt: String(row.updated_at),
		messageCount: Number(row.message_count ?? 0),
		bookmarked: Boolean(row.bookmarked)
	};
}

function createDatabase() {
	const configured = process.env.DATABASE_PATH?.trim();
	const filename = configured || resolve(process.cwd(), 'data', 'wor.db');
	if (filename !== ':memory:') {
		mkdirSync(dirname(filename), { recursive: true });
	}

	const db = new DatabaseSync(filename, { timeout: 5000 });
	db.exec('PRAGMA journal_mode = WAL;');
	db.exec('PRAGMA foreign_keys = ON;');

	db.exec(`
		CREATE TABLE IF NOT EXISTS projects (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			description TEXT NOT NULL DEFAULT '',
			path TEXT NOT NULL DEFAULT '',
			icon TEXT NOT NULL DEFAULT 'folder',
			color TEXT NOT NULL DEFAULT 'default',
			created_at TEXT NOT NULL,
			updated_at TEXT NOT NULL
		);

		CREATE TABLE IF NOT EXISTS agents (
			id TEXT PRIMARY KEY,
			project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
			name TEXT NOT NULL,
			description TEXT NOT NULL DEFAULT '',
			system_prompt TEXT NOT NULL DEFAULT '',
			model TEXT NOT NULL DEFAULT '',
			tools TEXT NOT NULL DEFAULT '["read","write","edit","glob","grep","shell","webfetch","websearch"]',
			created_at TEXT NOT NULL,
			updated_at TEXT NOT NULL
		);

		CREATE TABLE IF NOT EXISTS chats (
			id TEXT PRIMARY KEY,
			title TEXT NOT NULL,
			project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
			agent_id TEXT REFERENCES agents(id) ON DELETE SET NULL,
			bookmarked INTEGER NOT NULL DEFAULT 0,
			created_at TEXT NOT NULL,
			updated_at TEXT NOT NULL
		);

		CREATE TABLE IF NOT EXISTS messages (
			id TEXT PRIMARY KEY,
			chat_id TEXT NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
			role TEXT NOT NULL,
			parts TEXT NOT NULL,
			created_at TEXT NOT NULL
		);

		CREATE INDEX IF NOT EXISTS idx_messages_chat_id ON messages(chat_id, created_at);
		CREATE INDEX IF NOT EXISTS idx_chats_updated_at ON chats(updated_at DESC);
		CREATE INDEX IF NOT EXISTS idx_agents_project_id ON agents(project_id);

		CREATE TABLE IF NOT EXISTS providers (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			base_url TEXT NOT NULL,
			api_key TEXT NOT NULL DEFAULT '',
			default_model TEXT NOT NULL DEFAULT '',
			is_default INTEGER NOT NULL DEFAULT 0,
			created_at TEXT NOT NULL,
			updated_at TEXT NOT NULL
		);

		CREATE TABLE IF NOT EXISTS settings (
			key TEXT PRIMARY KEY,
			value TEXT NOT NULL
		);

		CREATE TABLE IF NOT EXISTS sessions (
			token TEXT PRIMARY KEY,
			created_at TEXT NOT NULL,
			expires_at TEXT NOT NULL
		);
	`);

	const projectColumns = db.prepare('PRAGMA table_info(projects)').all() as Array<{ name: string }>;
	if (!projectColumns.some((column) => column.name === 'icon')) {
		db.exec("ALTER TABLE projects ADD COLUMN icon TEXT NOT NULL DEFAULT 'folder'");
	}
	if (!projectColumns.some((column) => column.name === 'color')) {
		db.exec("ALTER TABLE projects ADD COLUMN color TEXT NOT NULL DEFAULT 'default'");
	}

	const chatColumns = db.prepare('PRAGMA table_info(chats)').all() as Array<{ name: string }>;
	if (!chatColumns.some((column) => column.name === 'bookmarked')) {
		db.exec('ALTER TABLE chats ADD COLUMN bookmarked INTEGER NOT NULL DEFAULT 0');
	}

	const legacyToolsMigration = db
		.prepare('SELECT value FROM settings WHERE key = ?')
		.get('migration.tools.v2') as { value: string } | undefined;
	if (!legacyToolsMigration) {
		db.prepare('UPDATE agents SET tools = ? WHERE tools = ?').run(
			JSON.stringify(TOOL_NAMES),
			JSON.stringify(['read', 'write', 'shell'])
		);
		db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(
			'migration.tools.v2',
			'1'
		);
	}

	const providerCount = db.prepare('SELECT COUNT(*) AS count FROM providers').get() as {
		count: number;
	};
	if (providerCount.count === 0) {
		const timestamp = now();
		db.prepare(
			`INSERT INTO providers (id, name, base_url, api_key, default_model, is_default, created_at, updated_at)
			 VALUES (?, ?, ?, '', ?, 1, ?, ?)`
		).run(
			DEFAULT_PROVIDER_ID,
			'Ollama (local)',
			process.env.OLLAMA_BASE_URL?.trim() || DEFAULT_OLLAMA_URL,
			process.env.OLLAMA_MODEL?.trim() || DEFAULT_OLLAMA_MODEL,
			timestamp,
			timestamp
		);
	}

	return db;
}

const globalStore = globalThis as typeof globalThis & { __worDb?: DatabaseSync };

function db() {
	if (!globalStore.__worDb) {
		globalStore.__worDb = createDatabase();
	}
	return globalStore.__worDb;
}

function transaction<T>(fn: () => T): T {
	const connection = db();
	connection.exec('BEGIN IMMEDIATE');
	try {
		const result = fn();
		connection.exec('COMMIT');
		return result;
	} catch (error) {
		try {
			connection.exec('ROLLBACK');
		} catch {
			// ignore rollback errors
		}
		throw error;
	}
}

/* ---------------------------------- projects --------------------------------- */

export function listProjects(): ProjectSummary[] {
	const rows = db()
		.prepare(
			`SELECT p.*,
				(SELECT COUNT(*) FROM chats c WHERE c.project_id = p.id) AS chat_count,
				(SELECT COUNT(*) FROM agents a WHERE a.project_id = p.id) AS agent_count
			 FROM projects p
			 ORDER BY p.updated_at DESC, p.created_at DESC`
		)
		.all() as Row[];
	return rows.map((row) => ({
		...mapProject(row),
		chatCount: Number(row.chat_count ?? 0),
		agentCount: Number(row.agent_count ?? 0)
	}));
}

export function getProject(id: string): Project | null {
	const row = db().prepare('SELECT * FROM projects WHERE id = ?').get(id) as Row | null;
	return row ? mapProject(row) : null;
}

export function createProject(input: CreateProjectInput): Project {
	const id = newId('prj');
	const timestamp = now();
	db()
		.prepare(
			`INSERT INTO projects (id, name, description, path, icon, color, created_at, updated_at)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
		)
		.run(
			id,
			input.name.trim(),
			input.description?.trim() ?? '',
			input.path?.trim() ?? '',
			input.icon?.trim() || 'folder',
			input.color?.trim() || 'default',
			timestamp,
			timestamp
		);
	return getProject(id)!;
}

export function updateProject(input: UpdateProjectInput): Project | null {
	const existing = getProject(input.id);
	if (!existing) return null;
	const timestamp = now();
	db()
		.prepare(
			`UPDATE projects
			 SET name = ?, description = ?, path = ?, icon = ?, color = ?, updated_at = ?
			 WHERE id = ?`
		)
		.run(
			input.name?.trim() || existing.name,
			input.description !== undefined ? input.description.trim() : existing.description,
			input.path !== undefined ? input.path.trim() : existing.path,
			input.icon !== undefined ? input.icon.trim() || 'folder' : existing.icon,
			input.color !== undefined ? input.color.trim() || 'default' : existing.color,
			timestamp,
			input.id
		);
	return getProject(input.id);
}

export function deleteProject(id: string): boolean {
	const result = db().prepare('DELETE FROM projects WHERE id = ?').run(id);
	return Number(result.changes) > 0;
}

/* ----------------------------------- agents ---------------------------------- */

export function listAgents(projectId?: string): AgentSummary[] {
	const base = `SELECT a.*, p.name AS project_name
		FROM agents a
		LEFT JOIN projects p ON p.id = a.project_id`;
	const rows = (
		projectId
			? db()
					.prepare(`${base} WHERE a.project_id = ? ORDER BY a.updated_at DESC`)
					.all(projectId)
			: db().prepare(`${base} ORDER BY a.updated_at DESC`).all()
	) as Row[];
	return rows.map((row) => ({
		...mapAgent(row),
		projectName: row.project_name ? String(row.project_name) : null
	}));
}

export function getAgent(id: string): Agent | null {
	const row = db().prepare('SELECT * FROM agents WHERE id = ?').get(id) as Row | null;
	return row ? mapAgent(row) : null;
}

export function createAgent(input: CreateAgentInput): Agent {
	const id = newId('agt');
	const timestamp = now();
	const tools = input.tools?.length ? input.tools : [...TOOL_NAMES];
	db()
		.prepare(
			`INSERT INTO agents (id, project_id, name, description, system_prompt, model, tools, created_at, updated_at)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
		)
		.run(
			id,
			input.projectId || null,
			input.name.trim(),
			input.description?.trim() ?? '',
			input.systemPrompt?.trim() ?? '',
			input.model?.trim() ?? '',
			JSON.stringify(tools),
			timestamp,
			timestamp
		);
	return getAgent(id)!;
}

export function updateAgent(input: UpdateAgentInput): Agent | null {
	const existing = getAgent(input.id);
	if (!existing) return null;
	const timestamp = now();
	const tools = input.tools?.length ? input.tools : existing.tools;
	db()
		.prepare(
			`UPDATE agents
			 SET project_id = ?, name = ?, description = ?, system_prompt = ?, model = ?, tools = ?, updated_at = ?
			 WHERE id = ?`
		)
		.run(
			input.projectId !== undefined ? input.projectId || null : existing.projectId,
			input.name?.trim() || existing.name,
			input.description !== undefined ? input.description.trim() : existing.description,
			input.systemPrompt !== undefined ? input.systemPrompt.trim() : existing.systemPrompt,
			input.model !== undefined ? input.model.trim() : existing.model,
			JSON.stringify(tools),
			timestamp,
			input.id
		);
	return getAgent(input.id);
}

export function deleteAgent(id: string): boolean {
	const result = db().prepare('DELETE FROM agents WHERE id = ?').run(id);
	return Number(result.changes) > 0;
}

/* ------------------------------------ chats ---------------------------------- */

const CHAT_SELECT = `
	SELECT c.*,
		p.name AS project_name,
		a.name AS agent_name,
		(SELECT COUNT(*) FROM messages m WHERE m.chat_id = c.id) AS message_count
	FROM chats c
	LEFT JOIN projects p ON p.id = c.project_id
	LEFT JOIN agents a ON a.id = c.agent_id
`;

export function listChats(options?: { projectId?: string; query?: string; limit?: number }): ChatSummary[] {
	const clauses: string[] = [];
	const params: (string | number)[] = [];
	if (options?.projectId) {
		clauses.push('c.project_id = ?');
		params.push(options.projectId);
	}
	if (options?.query?.trim()) {
		clauses.push('(c.title LIKE ? OR c.id LIKE ?)');
		const term = `%${options.query.trim()}%`;
		params.push(term, term);
	}
	const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
	const limit = options?.limit ? `LIMIT ${Math.max(1, Math.min(200, Math.floor(options.limit)))}` : '';
	const rows = db()
		.prepare(`${CHAT_SELECT} ${where} ORDER BY c.updated_at DESC ${limit}`)
		.all(...params) as Row[];
	return rows.map(mapChatSummary);
}

function getChatSummary(id: string): ChatSummary | null {
	const row = db().prepare(`${CHAT_SELECT} WHERE c.id = ?`).get(id) as Row | null;
	return row ? mapChatSummary(row) : null;
}

export function getChat(id: string): ChatSummary | null {
	return getChatSummary(id);
}

export function ensureChat(input: CreateChatInput): ChatSummary {
	const existing = getChatSummary(input.id ?? '');
	if (existing) {
		if (input.projectId !== undefined || input.agentId !== undefined) {
			return updateChat({
				id: existing.id,
				projectId: input.projectId !== undefined ? input.projectId : existing.projectId,
				agentId: input.agentId !== undefined ? input.agentId : existing.agentId
			}) ?? existing;
		}
		return existing;
	}

	const id = input.id?.trim() || newId('cht');
	const timestamp = now();
	const title = input.title?.trim() || 'แชทใหม่';
	db()
		.prepare(
			`INSERT INTO chats (id, title, project_id, agent_id, created_at, updated_at)
			 VALUES (?, ?, ?, ?, ?, ?)`
		)
		.run(id, title, input.projectId || null, input.agentId || null, timestamp, timestamp);
	return getChatSummary(id)!;
}

export function updateChat(input: UpdateChatInput): ChatSummary | null {
	const existing = getChatSummary(input.id);
	if (!existing) return null;
	const timestamp = now();
	db()
		.prepare(
			`UPDATE chats
			 SET title = ?, project_id = ?, agent_id = ?, updated_at = ?
			 WHERE id = ?`
		)
		.run(
			input.title?.trim() || existing.title,
			input.projectId !== undefined ? input.projectId || null : existing.projectId,
			input.agentId !== undefined ? input.agentId || null : existing.agentId,
			timestamp,
			input.id
		);
	return getChatSummary(input.id);
}

export function deleteChat(id: string): boolean {
	const result = db().prepare('DELETE FROM chats WHERE id = ?').run(id);
	return Number(result.changes) > 0;
}

export function setChatBookmarked(id: string, bookmarked: boolean): ChatSummary | null {
	const existing = getChatSummary(id);
	if (!existing) return null;
	db()
		.prepare('UPDATE chats SET bookmarked = ?, updated_at = updated_at WHERE id = ?')
		.run(bookmarked ? 1 : 0, id);
	return getChatSummary(id);
}

export function toggleChatBookmarked(id: string): ChatSummary | null {
	const existing = getChatSummary(id);
	if (!existing) return null;
	return setChatBookmarked(id, !existing.bookmarked);
}

function mapMessageRow(row: Row): StoredMessage {
	let parts: UIMessage['parts'] = [];
	try {
		const parsed = JSON.parse(String(row.parts ?? '[]'));
		if (Array.isArray(parsed)) parts = parsed as UIMessage['parts'];
	} catch {
		parts = [];
	}
	return {
		id: String(row.id),
		chatId: String(row.chat_id),
		role: String(row.role) as UIMessage['role'],
		parts,
		createdAt: String(row.created_at)
	};
}

export function getStoredMessages(chatId: string): StoredMessage[] {
	const rows = db()
		.prepare('SELECT * FROM messages WHERE chat_id = ? ORDER BY created_at ASC, rowid ASC')
		.all(chatId) as Row[];
	return rows.map(mapMessageRow);
}

export function getChatMessages(chatId: string): UIMessage[] {
	return getStoredMessages(chatId).map((message) => ({
		id: message.id,
		role: message.role,
		parts: message.parts
	}));
}

export function saveChatMessages(chatId: string, messages: UIMessage[]): ChatSummary {
	const existing = getChatSummary(chatId) ?? ensureChat({ id: chatId });
	const timestamp = now();
	const firstUserText = messages
		.find((message) => message.role === 'user')
		?.parts.map((part) => (part.type === 'text' ? part.text : ''))
		.join(' ')
		.trim();

	const shouldRename =
		firstUserText &&
		(existing.title === 'แชทใหม่' || existing.title === 'New chat' || existing.title === '');

	const deleteStmt = db().prepare('DELETE FROM messages WHERE chat_id = ?');
	const insertStmt = db().prepare(
		`INSERT INTO messages (id, chat_id, role, parts, created_at)
		 VALUES (?, ?, ?, ?, ?)`
	);

	transaction(() => {
		deleteStmt.run(chatId);
		for (const message of messages) {
			insertStmt.run(
				message.id || newId('msg'),
				chatId,
				message.role,
				JSON.stringify(message.parts ?? []),
				timestamp
			);
		}
		db()
			.prepare('UPDATE chats SET title = ?, updated_at = ? WHERE id = ?')
			.run(shouldRename ? firstUserText.slice(0, 80) : existing.title, timestamp, chatId);
	});

	return getChatSummary(chatId)!;
}

export function appendStoredMessage(chatId: string, message: UIMessage): void {
	ensureChat({ id: chatId });
	db()
		.prepare(
			`INSERT OR REPLACE INTO messages (id, chat_id, role, parts, created_at)
			 VALUES (?, ?, ?, ?, ?)`
		)
		.run(
			message.id || newId('msg'),
			chatId,
			message.role,
			JSON.stringify(message.parts ?? []),
			now()
		);
	db().prepare('UPDATE chats SET updated_at = ? WHERE id = ?').run(now(), chatId);
}

/* ---------------------------------- providers -------------------------------- */

export function listProviders(): ProviderConfig[] {
	const rows = db()
		.prepare('SELECT * FROM providers ORDER BY is_default DESC, created_at ASC')
		.all() as Row[];
	return rows.map(mapProvider);
}

export function getProvider(id: string): ProviderConfig | null {
	const row = db().prepare('SELECT * FROM providers WHERE id = ?').get(id) as Row | null;
	return row ? mapProvider(row) : null;
}

export function getDefaultProvider(): ProviderConfig {
	const row = db()
		.prepare('SELECT * FROM providers ORDER BY is_default DESC, created_at ASC LIMIT 1')
		.get() as Row | null;
	if (row) return mapProvider(row);
	return createProvider({
		name: 'Ollama (local)',
		baseUrl: process.env.OLLAMA_BASE_URL?.trim() || DEFAULT_OLLAMA_URL,
		defaultModel: process.env.OLLAMA_MODEL?.trim() || DEFAULT_OLLAMA_MODEL,
		isDefault: true
	});
}

export function createProvider(input: ProviderInput): ProviderConfig {
	const id = newId('prv');
	const timestamp = now();
	const makeDefault = input.isDefault || listProviders().length === 0;
	transaction(() => {
		if (makeDefault) db().prepare('UPDATE providers SET is_default = 0').run();
		db()
			.prepare(
				`INSERT INTO providers (id, name, base_url, api_key, default_model, is_default, created_at, updated_at)
				 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
			)
			.run(
				id,
				input.name.trim(),
				input.baseUrl.trim().replace(/\/+$/, ''),
				input.apiKey?.trim() ?? '',
				input.defaultModel.trim(),
				makeDefault ? 1 : 0,
				timestamp,
				timestamp
			);
	});
	return getProvider(id)!;
}

export function updateProvider(input: UpdateProviderInput): ProviderConfig | null {
	const existing = getProvider(input.id);
	if (!existing) return null;
	const timestamp = now();
	const makeDefault = Boolean(input.isDefault);
	transaction(() => {
		if (makeDefault) db().prepare('UPDATE providers SET is_default = 0').run();
		db()
			.prepare(
				`UPDATE providers
				 SET name = ?, base_url = ?, api_key = ?, default_model = ?,
				     is_default = CASE WHEN ? = 1 THEN 1 ELSE is_default END,
				     updated_at = ?
				 WHERE id = ?`
			)
			.run(
				input.name.trim(),
				input.baseUrl.trim().replace(/\/+$/, ''),
				input.apiKey !== undefined ? input.apiKey.trim() : existing.apiKey,
				input.defaultModel.trim(),
				makeDefault ? 1 : 0,
				timestamp,
				input.id
			);
	});
	return getProvider(input.id);
}

export function setDefaultProvider(id: string): ProviderConfig | null {
	const existing = getProvider(id);
	if (!existing) return null;
	transaction(() => {
		db().prepare('UPDATE providers SET is_default = 0').run();
		db()
			.prepare('UPDATE providers SET is_default = 1, updated_at = ? WHERE id = ?')
			.run(now(), id);
	});
	return getProvider(id);
}

export function deleteProvider(id: string): boolean {
	const target = getProvider(id);
	if (!target) return false;
	transaction(() => {
		db().prepare('DELETE FROM providers WHERE id = ?').run(id);
		if (target.isDefault) {
			const next = db()
				.prepare('SELECT id FROM providers ORDER BY created_at ASC LIMIT 1')
				.get() as { id: string } | null;
			if (next) {
				db().prepare('UPDATE providers SET is_default = 1 WHERE id = ?').run(next.id);
			}
		}
	});
	return true;
}

/* ------------------------------- settings / auth ----------------------------- */

export function getSetting(key: string): string | null {
	const row = db().prepare('SELECT value FROM settings WHERE key = ?').get(key) as {
		value: string;
	} | null;
	return row?.value ?? null;
}

export function setSetting(key: string, value: string): void {
	db()
		.prepare(
			`INSERT INTO settings (key, value) VALUES (?, ?)
			 ON CONFLICT(key) DO UPDATE SET value = excluded.value`
		)
		.run(key, value);
}

export function deleteSetting(key: string): void {
	db().prepare('DELETE FROM settings WHERE key = ?').run(key);
}

export function hasPassword(): boolean {
	return Boolean(getSetting('auth.password_hash'));
}

export function createSession(): string {
	const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
	const created = new Date();
	const expires = new Date(created.getTime() + 1000 * 60 * 60 * 24 * 30);
	db()
		.prepare('INSERT INTO sessions (token, created_at, expires_at) VALUES (?, ?, ?)')
		.run(token, created.toISOString(), expires.toISOString());
	return token;
}

export function isValidSession(token: string | undefined | null): boolean {
	if (!token) return false;
	const row = db().prepare('SELECT expires_at FROM sessions WHERE token = ?').get(token) as {
		expires_at: string;
	} | null;
	if (!row) return false;
	if (new Date(row.expires_at).getTime() < Date.now()) {
		deleteSession(token);
		return false;
	}
	return true;
}

export function deleteSession(token: string | undefined | null): void {
	if (!token) return;
	db().prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function clearAllSessions(): void {
	db().prepare('DELETE FROM sessions').run();
}
