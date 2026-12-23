import { createOllama } from 'ai-sdk-ollama';

export const DEFAULT_OLLAMA_BASE_URL = 'http://127.0.0.1:11434';
export const DEFAULT_OLLAMA_MODEL = 'lfm3:1.7b';

export interface ProviderConnection {
	baseUrl: string;
	apiKey?: string;
}

export interface OllamaModelInfo {
	name: string;
	size?: number;
	modifiedAt?: string;
}

export async function listOllamaModels(connection: ProviderConnection): Promise<string[]> {
	const baseUrl = (connection.baseUrl || DEFAULT_OLLAMA_BASE_URL).replace(/\/+$/, '');
	const headers: Record<string, string> = {};
	if (connection.apiKey) headers.Authorization = `Bearer ${connection.apiKey}`;
	const response = await fetch(`${baseUrl}/api/tags`, {
		headers,
		signal: AbortSignal.timeout(5000)
	});
	if (!response.ok) {
		throw new Error(`Ollama responded with HTTP ${response.status}`);
	}
	const data = (await response.json()) as {
		models?: Array<{ name?: string; model?: string; size?: number; modified_at?: string }>;
	};
	return (data.models ?? [])
		.map((model) => model.name || model.model || '')
		.filter(Boolean)
		.sort((a, b) => a.localeCompare(b));
}

export async function testOllamaConnection(connection: ProviderConnection): Promise<{
	connected: boolean;
	models: string[];
	error: string | null;
}> {
	try {
		const models = await listOllamaModels(connection);
		return { connected: true, models, error: null };
	} catch (error) {
		return {
			connected: false,
			models: [],
			error: error instanceof Error ? error.message : String(error)
		};
	}
}

export function createOllamaModel(
	connection: ProviderConnection,
	modelId?: string | null
) {
	const provider = createOllama({
		baseURL: (connection.baseUrl || DEFAULT_OLLAMA_BASE_URL).replace(/\/+$/, ''),
		apiKey: connection.apiKey || undefined
	});
	return provider((modelId || '').trim() || DEFAULT_OLLAMA_MODEL);
}
