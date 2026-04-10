<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';

	let original = $state('');
	let modified = $state('');

	interface DiffLine {
		type: 'added' | 'removed' | 'unchanged';
		text: string;
	}

	function computeDiff(a: string, b: string): DiffLine[] {
		if (!a && !b) return [];
		const linesA = a.split('\n');
		const linesB = b.split('\n');
		const m = linesA.length;
		const n = linesB.length;

		// LCS table
		const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
		for (let i = 1; i <= m; i++) {
			for (let j = 1; j <= n; j++) {
				dp[i][j] = linesA[i - 1] === linesB[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
			}
		}

		// Backtrack
		const result: DiffLine[] = [];
		let i = m, j = n;
		while (i > 0 || j > 0) {
			if (i > 0 && j > 0 && linesA[i - 1] === linesB[j - 1]) {
				result.push({ type: 'unchanged', text: linesA[i - 1] });
				i--; j--;
			} else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
				result.push({ type: 'added', text: linesB[j - 1] });
				j--;
			} else {
				result.push({ type: 'removed', text: linesA[i - 1] });
				i--;
			}
		}
		return result.reverse();
	}

	const diff = $derived(computeDiff(original, modified));

	const stats = $derived({
		added: diff.filter((d) => d.type === 'added').length,
		removed: diff.filter((d) => d.type === 'removed').length,
		unchanged: diff.filter((d) => d.type === 'unchanged').length
	});
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="grid gap-4 md:grid-cols-2">
			<div class="flex flex-col gap-1.5">
				<label class="text-sm font-medium">Original</label>
				<textarea
					bind:value={original}
					placeholder="Paste original text..."
					class="min-h-[200px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
					spellcheck="false"
				></textarea>
			</div>
			<div class="flex flex-col gap-1.5">
				<label class="text-sm font-medium">Modified</label>
				<textarea
					bind:value={modified}
					placeholder="Paste modified text..."
					class="min-h-[200px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
					spellcheck="false"
				></textarea>
			</div>
		</div>

		{#if diff.length > 0}
			<div class="flex gap-4 text-sm">
				<span class="text-green-500">+{stats.added} added</span>
				<span class="text-red-500">-{stats.removed} removed</span>
				<span class="text-[var(--color-text-secondary)]">{stats.unchanged} unchanged</span>
			</div>

			<div class="overflow-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)]">
				<pre class="p-3 text-sm leading-relaxed">{#each diff as line}<span
					class="{line.type === 'added' ? 'bg-green-500/20 text-green-400' : line.type === 'removed' ? 'bg-red-500/20 text-red-400' : 'text-[var(--color-text-secondary)]'} block px-2"
				>{line.type === 'added' ? '+ ' : line.type === 'removed' ? '- ' : '  '}{line.text}</span>{/each}</pre>
			</div>
		{/if}
	</div>
</ToolPageWrapper>
