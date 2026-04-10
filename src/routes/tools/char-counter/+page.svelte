<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';

	let input = $state('');

	const stats = $derived.by(() => {
		const text = input;
		const characters = text.length;
		const charactersNoSpaces = text.replace(/\s/g, '').length;
		const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
		const lines = text === '' ? 0 : text.split(/\n/).length;
		const sentences = text.trim() === '' ? 0 : text.split(/[.!?]+\s*/g).filter((s) => s.trim()).length;
		const paragraphs = text.trim() === '' ? 0 : text.split(/\n\s*\n/).filter((p) => p.trim()).length;
		const bytes = new TextEncoder().encode(text).length;
		return { characters, charactersNoSpaces, words, lines, sentences, paragraphs, bytes };
	});

	const statLabels = [
		['characters', 'Characters'],
		['charactersNoSpaces', 'Characters (no spaces)'],
		['words', 'Words'],
		['lines', 'Lines'],
		['sentences', 'Sentences'],
		['paragraphs', 'Paragraphs'],
		['bytes', 'Bytes (UTF-8)']
	] as const;
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-col gap-1.5">
			<label class="text-sm font-medium" for="char-input">Input</label>
			<textarea
				id="char-input"
				bind:value={input}
				placeholder="Type or paste text here..."
				class="min-h-[200px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
				spellcheck="false"
			></textarea>
		</div>

		<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
			{#each statLabels as [key, label]}
				<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3">
					<div class="text-2xl font-bold">{stats[key]}</div>
					<div class="text-xs text-[var(--color-text-secondary)]">{label}</div>
				</div>
			{/each}
		</div>
	</div>
</ToolPageWrapper>
