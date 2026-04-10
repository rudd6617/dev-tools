<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';

	interface EnvEntry {
		id: number;
		key: string;
		value: string;
		comment: string;
	}

	let entries = $state<EnvEntry[]>([{ id: 1, key: '', value: '', comment: '' }]);
	let nextId = $state(2);
	let quoteMode = $state('needed');
	let showComments = $state('no');
	let importText = $state('');

	const quoteOptions = [
		{ label: 'Quote when needed', value: 'needed' },
		{ label: 'Always quote', value: 'always' }
	];

	const commentOptions = [
		{ label: 'No comments', value: 'no' },
		{ label: 'With comments', value: 'yes' }
	];

	function addEntry() {
		entries = [...entries, { id: nextId++, key: '', value: '', comment: '' }];
	}

	function removeEntry(id: number) {
		entries = entries.filter((e) => e.id !== id);
		if (entries.length === 0) addEntry();
	}

	function needsQuotes(val: string): boolean {
		return /[\s#"'=]/.test(val) || val === '';
	}

	function formatValue(val: string): string {
		if (quoteMode === 'always') return `"${val.replace(/"/g, '\\"')}"`;
		if (needsQuotes(val)) return `"${val.replace(/"/g, '\\"')}"`;
		return val;
	}

	const output = $derived.by(() => {
		return entries
			.filter((e) => e.key.trim())
			.map((e) => {
				let line = `${e.key}=${formatValue(e.value)}`;
				if (showComments === 'yes' && e.comment.trim()) {
					line += ` # ${e.comment}`;
				}
				return line;
			})
			.join('\n');
	});

	function handleImport() {
		if (!importText.trim()) return;
		const lines = importText.split('\n');
		const newEntries: EnvEntry[] = [];
		for (const line of lines) {
			const trimmed = line.trim();
			if (!trimmed || trimmed.startsWith('#')) continue;
			const eqIdx = trimmed.indexOf('=');
			if (eqIdx === -1) continue;
			const key = trimmed.slice(0, eqIdx).trim();
			let value = trimmed.slice(eqIdx + 1).trim();
			let comment = '';
			const commentMatch = value.match(/^(".*?"|'.*?'|[^#]*?)\s+#\s*(.*)$/);
			if (commentMatch) {
				value = commentMatch[1].trim();
				comment = commentMatch[2];
			}
			if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
				value = value.slice(1, -1);
			}
			newEntries.push({ id: nextId++, key, value, comment });
		}
		if (newEntries.length > 0) {
			entries = newEntries;
			importText = '';
		}
	}
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-wrap items-center gap-4">
			<ToggleGroup options={quoteOptions} bind:value={quoteMode} />
			<ToggleGroup options={commentOptions} bind:value={showComments} />
		</div>

		<div class="space-y-2">
			{#each entries as entry (entry.id)}
				<div class="flex gap-2">
					<input
						type="text"
						bind:value={entry.key}
						placeholder="KEY"
						class="w-40 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
					/>
					<input
						type="text"
						bind:value={entry.value}
						placeholder="value"
						class="flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
					/>
					{#if showComments === 'yes'}
						<input
							type="text"
							bind:value={entry.comment}
							placeholder="comment"
							class="w-40 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
						/>
					{/if}
					<button
						onclick={() => removeEntry(entry.id)}
						class="rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm hover:bg-red-500/20"
					>
						&times;
					</button>
				</div>
			{/each}
		</div>

		<button
			onclick={addEntry}
			class="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]"
		>
			+ Add Row
		</button>

		{#if output}
			<div class="flex flex-col gap-1.5">
				<div class="flex items-center justify-between">
					<label class="text-sm font-medium">Output</label>
					<CopyButton text={output} />
				</div>
				<textarea
					value={output}
					readonly
					class="min-h-[150px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none cursor-default"
					spellcheck="false"
				></textarea>
			</div>
		{/if}

		<details class="rounded-lg border border-[var(--color-border)] p-3">
			<summary class="cursor-pointer text-sm font-medium">Import existing .env</summary>
			<div class="mt-3 space-y-2">
				<textarea
					bind:value={importText}
					placeholder="Paste .env content here..."
					class="min-h-[100px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
					spellcheck="false"
				></textarea>
				<button
					onclick={handleImport}
					class="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]"
				>
					Import
				</button>
			</div>
		</details>
	</div>
</ToolPageWrapper>
