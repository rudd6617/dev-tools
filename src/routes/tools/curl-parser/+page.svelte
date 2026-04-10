<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let input = $state('');
	let lang = $state('fetch');
	let error = $state('');

	const langOptions = [
		{ label: 'fetch', value: 'fetch' },
		{ label: 'axios', value: 'axios' },
		{ label: 'Python', value: 'python' }
	];

	interface ParsedCurl {
		method: string;
		url: string;
		headers: Record<string, string>;
		body: string;
		queryParams: Record<string, string>;
	}

	function parseCurl(cmd: string): ParsedCurl | null {
		const trimmed = cmd.trim().replace(/\\\n/g, ' ').replace(/\\\r\n/g, ' ');
		if (!trimmed.startsWith('curl')) return null;

		let method = 'GET';
		let url = '';
		const headers: Record<string, string> = {};
		let body = '';

		// Tokenize respecting quotes
		const tokens: string[] = [];
		let current = '';
		let inQuote = '';
		for (let i = 4; i < trimmed.length; i++) {
			const ch = trimmed[i];
			if (inQuote) {
				if (ch === inQuote) {
					inQuote = '';
				} else {
					current += ch;
				}
			} else if (ch === '"' || ch === "'") {
				inQuote = ch;
			} else if (ch === ' ') {
				if (current) tokens.push(current);
				current = '';
			} else {
				current += ch;
			}
		}
		if (current) tokens.push(current);

		for (let i = 0; i < tokens.length; i++) {
			const t = tokens[i];
			if (t === '-X' || t === '--request') {
				method = tokens[++i]?.toUpperCase() ?? method;
			} else if (t === '-H' || t === '--header') {
				const h = tokens[++i] ?? '';
				const colonIdx = h.indexOf(':');
				if (colonIdx > 0) {
					headers[h.slice(0, colonIdx).trim()] = h.slice(colonIdx + 1).trim();
				}
			} else if (t === '-d' || t === '--data' || t === '--data-raw' || t === '--data-binary') {
				body = tokens[++i] ?? '';
				if (method === 'GET') method = 'POST';
			} else if (t === '-u' || t === '--user') {
				const cred = tokens[++i] ?? '';
				headers['Authorization'] = `Basic ${btoa(cred)}`;
			} else if (!t.startsWith('-')) {
				url = t;
			}
		}

		const queryParams: Record<string, string> = {};
		try {
			const u = new URL(url);
			u.searchParams.forEach((v, k) => (queryParams[k] = v));
		} catch {
			// not a valid URL, skip
		}

		return { method, url, headers, body, queryParams };
	}

	function isJson(s: string): boolean {
		try {
			JSON.parse(s);
			return true;
		} catch {
			return false;
		}
	}

	const parsed = $derived.by(() => {
		if (!input.trim()) {
			error = '';
			return null;
		}
		const r = parseCurl(input);
		if (!r || !r.url) {
			error = 'Could not parse cURL command. Make sure it starts with "curl".';
			return null;
		}
		error = '';
		return r;
	});

	function generateFetch(p: ParsedCurl): string {
		const opts: string[] = [];
		if (p.method !== 'GET') opts.push(`  method: '${p.method}'`);
		const headerEntries = Object.entries(p.headers);
		if (headerEntries.length > 0) {
			opts.push(`  headers: {\n${headerEntries.map(([k, v]) => `    '${k}': '${v}'`).join(',\n')}\n  }`);
		}
		if (p.body) opts.push(`  body: ${isJson(p.body) ? `JSON.stringify(${p.body})` : `'${p.body}'`}`);
		const optsStr = opts.length > 0 ? `, {\n${opts.join(',\n')}\n}` : '';
		return `const response = await fetch('${p.url}'${optsStr});\nconst data = await response.json();`;
	}

	function generateAxios(p: ParsedCurl): string {
		const cfg: string[] = [];
		cfg.push(`  url: '${p.url}'`);
		cfg.push(`  method: '${p.method.toLowerCase()}'`);
		const headerEntries = Object.entries(p.headers);
		if (headerEntries.length > 0) {
			cfg.push(`  headers: {\n${headerEntries.map(([k, v]) => `    '${k}': '${v}'`).join(',\n')}\n  }`);
		}
		if (p.body) cfg.push(`  data: ${isJson(p.body) ? p.body : `'${p.body}'`}`);
		return `const { data } = await axios({\n${cfg.join(',\n')}\n});`;
	}

	function generatePython(p: ParsedCurl): string {
		const lines = ['import requests', ''];
		const headerEntries = Object.entries(p.headers);
		if (headerEntries.length > 0) {
			lines.push(`headers = {\n${headerEntries.map(([k, v]) => `    '${k}': '${v}'`).join(',\n')}\n}`);
		}
		const args: string[] = [`'${p.url}'`];
		if (headerEntries.length > 0) args.push('headers=headers');
		if (p.body) {
			lines.push(`data = ${isJson(p.body) ? p.body : `'${p.body}'`}`);
			args.push(isJson(p.body) ? 'json=data' : 'data=data');
		}
		lines.push(`response = requests.${p.method.toLowerCase()}(${args.join(', ')})`);
		lines.push('print(response.json())');
		return lines.join('\n');
	}

	const generatedCode = $derived.by(() => {
		if (!parsed) return '';
		if (lang === 'fetch') return generateFetch(parsed);
		if (lang === 'axios') return generateAxios(parsed);
		return generatePython(parsed);
	});
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-col gap-1.5">
			<label class="text-sm font-medium">cURL Command</label>
			<textarea
				bind:value={input}
				placeholder={'curl -X POST https://api.example.com/data \\\n  -H "Content-Type: application/json" \\\n  -d \'{"key": "value"}\''}
				class="min-h-[120px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
				spellcheck="false"
			></textarea>
		</div>

		<Alert type="error" message={error} />

		{#if parsed}
			<div class="grid gap-4 md:grid-cols-2">
				<div class="space-y-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4">
					<h3 class="text-sm font-medium">Parsed Request</h3>
					<div class="space-y-2 text-sm">
						<div><span class="text-[var(--color-text-secondary)]">Method:</span> <span class="font-mono font-bold">{parsed.method}</span></div>
						<div><span class="text-[var(--color-text-secondary)]">URL:</span> <span class="font-mono break-all">{parsed.url}</span></div>
					</div>

					{#if Object.keys(parsed.headers).length > 0}
						<div>
							<span class="text-sm text-[var(--color-text-secondary)]">Headers:</span>
							<table class="mt-1 w-full text-xs">
								<tbody>
									{#each Object.entries(parsed.headers) as [k, v]}
										<tr class="border-t border-[var(--color-border)]">
											<td class="py-1 pr-2 font-mono font-medium">{k}</td>
											<td class="py-1 font-mono break-all">{v}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/if}

					{#if Object.keys(parsed.queryParams).length > 0}
						<div>
							<span class="text-sm text-[var(--color-text-secondary)]">Query Params:</span>
							<table class="mt-1 w-full text-xs">
								<tbody>
									{#each Object.entries(parsed.queryParams) as [k, v]}
										<tr class="border-t border-[var(--color-border)]">
											<td class="py-1 pr-2 font-mono font-medium">{k}</td>
											<td class="py-1 font-mono break-all">{v}</td>
										</tr>
									{/each}
								</tbody>
							</table>
						</div>
					{/if}

					{#if parsed.body}
						<div>
							<span class="text-sm text-[var(--color-text-secondary)]">Body:</span>
							<pre class="mt-1 overflow-auto rounded bg-[var(--color-bg-tertiary)] p-2 text-xs">{isJson(parsed.body) ? JSON.stringify(JSON.parse(parsed.body), null, 2) : parsed.body}</pre>
						</div>
					{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<div class="flex items-center justify-between">
						<ToggleGroup options={langOptions} bind:value={lang} />
						<CopyButton text={generatedCode} />
					</div>
					<textarea
						value={generatedCode}
						readonly
						class="min-h-[200px] w-full flex-1 resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none cursor-default"
						spellcheck="false"
					></textarea>
				</div>
			</div>
		{/if}
	</div>
</ToolPageWrapper>
