<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	const RECORD_TYPES = ['A', 'AAAA', 'MX', 'CNAME', 'TXT', 'NS', 'SOA', 'PTR'] as const;
	type RecordType = (typeof RECORD_TYPES)[number];

	interface DnsRecord {
		name: string;
		type: number;
		TTL: number;
		data: string;
	}

	interface DnsResult {
		type: RecordType;
		records: DnsRecord[];
		error?: string;
	}

	const TYPE_MAP: Record<RecordType, number> = {
		A: 1,
		AAAA: 28,
		MX: 15,
		CNAME: 5,
		TXT: 16,
		NS: 2,
		SOA: 6,
		PTR: 12
	};

	const REVERSE_TYPE_MAP: Record<number, string> = Object.fromEntries(
		Object.entries(TYPE_MAP).map(([k, v]) => [v, k])
	);

	let domain = $state('');
	let selectedType = $state<'all' | RecordType>('all');
	let results = $state<DnsResult[]>([]);
	let loading = $state(false);
	let error = $state('');

	const typeOptions = [
		{ label: 'All', value: 'all' },
		...RECORD_TYPES.map((t) => ({ label: t, value: t }))
	];

	async function queryDns(name: string, type: RecordType): Promise<DnsResult> {
		try {
			const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`;
			const res = await fetch(url, {
				headers: { Accept: 'application/dns-json' }
			});
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const data = await res.json();
			const records: DnsRecord[] = (data.Answer ?? []).map((r: DnsRecord) => ({
				name: r.name,
				type: r.type,
				TTL: r.TTL,
				data: r.data
			}));
			return { type, records };
		} catch (e) {
			return { type, records: [], error: e instanceof Error ? e.message : 'Unknown error' };
		}
	}

	async function lookup() {
		const name = domain.trim();
		if (!name) return;

		loading = true;
		error = '';
		results = [];

		try {
			const types: RecordType[] =
				selectedType === 'all' ? [...RECORD_TYPES] : [selectedType];

			results = await Promise.all(types.map((t) => queryDns(name, t)));
		} catch (e) {
			error = e instanceof Error ? e.message : 'Query failed';
		} finally {
			loading = false;
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') lookup();
	}

	const allRecordsText = $derived(
		results
			.filter((r) => r.records.length > 0)
			.map((r) =>
				r.records.map((rec) => `${rec.name}\t${rec.TTL}\t${REVERSE_TYPE_MAP[rec.type] ?? rec.type}\t${rec.data}`).join('\n')
			)
			.join('\n')
	);
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex gap-2">
			<input
				type="text"
				bind:value={domain}
				onkeydown={handleKeydown}
				placeholder="example.com"
				class="flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
			/>
			<button
				onclick={lookup}
				disabled={loading || !domain.trim()}
				class="rounded-lg bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-50"
			>
				{loading ? 'Querying...' : 'Lookup'}
			</button>
		</div>

		<ToggleGroup options={typeOptions} bind:value={selectedType} />

		{#if error}
			<Alert type="error" message={error} />
		{/if}

		{#if results.length > 0}
			<div class="space-y-4">
				{#each results as result}
					{#if result.records.length > 0}
						<div class="rounded-lg border border-[var(--color-border)] overflow-hidden">
							<div class="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-4 py-2">
								<span class="text-sm font-medium">{result.type} Records</span>
								<CopyButton
									text={result.records
										.map((r) => `${r.name}\t${r.TTL}\t${REVERSE_TYPE_MAP[r.type] ?? r.type}\t${r.data}`)
										.join('\n')}
								/>
							</div>
							<div class="overflow-x-auto">
								<table class="w-full text-sm">
									<thead>
										<tr class="border-b border-[var(--color-border)] text-left text-xs text-[var(--color-text-secondary)]">
											<th class="px-4 py-2">Name</th>
											<th class="px-4 py-2">TTL</th>
											<th class="px-4 py-2">Type</th>
											<th class="px-4 py-2">Value</th>
										</tr>
									</thead>
									<tbody>
										{#each result.records as record}
											<tr class="border-b border-[var(--color-border)] last:border-0">
												<td class="px-4 py-2 font-mono text-xs">{record.name}</td>
												<td class="px-4 py-2 font-mono text-xs">{record.TTL}</td>
												<td class="px-4 py-2">
													<span class="rounded bg-[var(--color-bg-tertiary)] px-1.5 py-0.5 text-xs font-medium">
														{REVERSE_TYPE_MAP[record.type] ?? record.type}
													</span>
												</td>
												<td class="px-4 py-2 font-mono text-xs break-all">{record.data}</td>
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
						</div>
					{:else if result.error}
						<Alert type="error" message="{result.type}: {result.error}" />
					{/if}
				{/each}

				{#if allRecordsText}
					<div class="flex justify-end">
						<CopyButton text={allRecordsText} />
					</div>
				{/if}
			</div>
		{/if}
	</div>
</ToolPageWrapper>
