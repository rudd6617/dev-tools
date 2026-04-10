import type { Tool } from './types';

function fuzzyMatch(query: string, target: string): number {
	const q = query.toLowerCase();
	const t = target.toLowerCase();

	if (t === q) return 1;
	if (t.startsWith(q)) return 0.9;
	if (t.includes(q)) return 0.7;

	// Character-by-character fuzzy match
	let qi = 0;
	for (let ti = 0; ti < t.length && qi < q.length; ti++) {
		if (t[ti] === q[qi]) qi++;
	}
	return qi === q.length ? 0.3 + (qi / t.length) * 0.2 : 0;
}

export function searchTools(query: string, tools: Tool[]): Tool[] {
	if (!query.trim()) return tools;

	return tools
		.map((tool) => ({
			tool,
			score: Math.max(
				fuzzyMatch(query, tool.name),
				fuzzyMatch(query, tool.description),
				...tool.keywords.map((k) => fuzzyMatch(query, k))
			)
		}))
		.filter((r) => r.score > 0)
		.sort((a, b) => b.score - a.score)
		.map((r) => r.tool);
}
