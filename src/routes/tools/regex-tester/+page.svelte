<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let pattern = $state('');
	let testString = $state('');
	let flags = $state({ g: true, i: false, m: false, s: false });
	let error = $state('');

	const flagStr = $derived(
		Object.entries(flags)
			.filter(([, v]) => v)
			.map(([k]) => k)
			.join('')
	);

	const matches = $derived.by(() => {
		error = '';
		if (!pattern || !testString) return [];

		try {
			const re = new RegExp(pattern, flagStr);
			const results: { text: string; index: number; groups: Record<string, string> }[] = [];

			if (flagStr.includes('g')) {
				let match: RegExpExecArray | null;
				while ((match = re.exec(testString)) !== null) {
					results.push({
						text: match[0],
						index: match.index,
						groups: match.groups ? { ...match.groups } : {}
					});
					if (!match[0]) re.lastIndex++;
				}
			} else {
				const match = re.exec(testString);
				if (match) {
					results.push({
						text: match[0],
						index: match.index,
						groups: match.groups ? { ...match.groups } : {}
					});
				}
			}
			return results;
		} catch (e) {
			error = e instanceof Error ? e.message : 'Invalid regex';
			return [];
		}
	});

	const highlightedHtml = $derived.by(() => {
		if (!testString) return '';
		if (!pattern || error || matches.length === 0) return escapeHtml(testString);

		const sorted = [...matches].sort((a, b) => a.index - b.index);
		let html = '';
		let lastIndex = 0;

		for (const m of sorted) {
			if (m.index < lastIndex) continue;
			html += escapeHtml(testString.slice(lastIndex, m.index));
			html += `<mark class="rounded bg-yellow-300/40 px-0.5 text-[var(--color-text)]">${escapeHtml(m.text)}</mark>`;
			lastIndex = m.index + m.text.length;
		}
		html += escapeHtml(testString.slice(lastIndex));
		return html;
	});

	function escapeHtml(s: string): string {
		return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	}
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-col gap-1.5">
			<label for="regex-pattern" class="text-sm font-medium">Pattern</label>
			<div class="flex gap-2">
				<input
					id="regex-pattern"
					type="text"
					bind:value={pattern}
					placeholder="Enter regex pattern..."
					class="flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
					spellcheck="false"
				/>
			</div>
			<div class="flex gap-3">
				{#each Object.keys(flags) as flag}
					<label class="flex items-center gap-1.5 text-sm">
						<input
							type="checkbox"
							bind:checked={flags[flag as keyof typeof flags]}
							class="accent-[var(--color-accent)]"
						/>
						<span class="font-mono">{flag}</span>
					</label>
				{/each}
			</div>
		</div>

		<div class="flex flex-col gap-1.5">
			<label for="regex-test" class="text-sm font-medium">Test String</label>
			<textarea
				id="regex-test"
				bind:value={testString}
				placeholder="Enter test string..."
				class="min-h-[120px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
				spellcheck="false"
			></textarea>
		</div>

		{#if testString && pattern && !error}
			<div class="flex flex-col gap-1.5">
				<span class="text-sm font-medium">Matches ({matches.length})</span>
				<div
					class="min-h-[80px] whitespace-pre-wrap break-all rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm"
				>
					{@html highlightedHtml}
				</div>
			</div>
		{/if}

		{#if matches.length > 0}
			<div class="flex flex-col gap-1.5">
				<span class="text-sm font-medium">Match Details</span>
				<div class="overflow-x-auto rounded-lg border border-[var(--color-border)]">
					<table class="w-full text-sm">
						<thead>
							<tr class="border-b border-[var(--color-border)] bg-[var(--color-bg-tertiary)]">
								<th class="px-3 py-2 text-left font-medium">#</th>
								<th class="px-3 py-2 text-left font-medium">Match</th>
								<th class="px-3 py-2 text-left font-medium">Index</th>
								{#if matches.some((m) => Object.keys(m.groups).length > 0)}
									<th class="px-3 py-2 text-left font-medium">Groups</th>
								{/if}
							</tr>
						</thead>
						<tbody>
							{#each matches as match, i}
								<tr class="border-b border-[var(--color-border)] last:border-0">
									<td class="px-3 py-2 text-[var(--color-text-secondary)]">{i + 1}</td>
									<td class="px-3 py-2 font-mono">{match.text}</td>
									<td class="px-3 py-2 text-[var(--color-text-secondary)]">{match.index}</td>
									{#if matches.some((m) => Object.keys(m.groups).length > 0)}
										<td class="px-3 py-2 font-mono text-xs">
											{#if Object.keys(match.groups).length > 0}
												{JSON.stringify(match.groups)}
											{:else}
												—
											{/if}
										</td>
									{/if}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</div>
		{/if}

		<Alert type="error" message={error} />
	</div>
</ToolPageWrapper>
