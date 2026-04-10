<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';

	let input = $state('');

	function toWords(str: string): string[] {
		if (!str.trim()) return [];
		return str
			// Insert boundary before uppercase letters that follow lowercase
			.replace(/([a-z])([A-Z])/g, '$1 $2')
			// Insert boundary before uppercase letter followed by lowercase (for acronyms)
			.replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
			// Replace common separators with space
			.replace(/[-_./]+/g, ' ')
			.trim()
			.split(/\s+/)
			.filter(Boolean);
	}

	const conversions = $derived.by(() => {
		const words = toWords(input);
		if (words.length === 0) {
			return Object.fromEntries(
				[
					'camelCase', 'PascalCase', 'snake_case', 'SCREAMING_SNAKE_CASE',
					'kebab-case', 'dot.case', 'Title Case', 'UPPER CASE',
					'lower case', 'Sentence case'
				].map((k) => [k, ''])
			);
		}

		const lower = words.map((w) => w.toLowerCase());
		const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

		return {
			camelCase: lower[0] + lower.slice(1).map(cap).join(''),
			PascalCase: lower.map(cap).join(''),
			snake_case: lower.join('_'),
			SCREAMING_SNAKE_CASE: lower.map((w) => w.toUpperCase()).join('_'),
			'kebab-case': lower.join('-'),
			'dot.case': lower.join('.'),
			'Title Case': lower.map(cap).join(' '),
			'UPPER CASE': lower.map((w) => w.toUpperCase()).join(' '),
			'lower case': lower.join(' '),
			'Sentence case':
				cap(lower[0]) + (lower.length > 1 ? ' ' + lower.slice(1).join(' ') : '')
		};
	});
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-col gap-1.5">
			<label for="case-input" class="text-sm font-medium">Input</label>
			<textarea
				id="case-input"
				bind:value={input}
				placeholder="Enter text to convert (e.g. myVariableName, my-css-class, MY_CONSTANT)..."
				class="min-h-[100px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
				spellcheck="false"
			></textarea>
		</div>

		<div class="grid gap-3 sm:grid-cols-2">
			{#each Object.entries(conversions) as [label, value]}
				<div
					class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3"
				>
					<div class="mb-1.5 flex items-center justify-between">
						<span class="text-sm font-medium">{label}</span>
						{#if value}
							<CopyButton text={value} />
						{/if}
					</div>
					<code class="block break-all font-mono text-sm text-[var(--color-text-secondary)]">
						{value || '—'}
					</code>
				</div>
			{/each}
		</div>
	</div>
</ToolPageWrapper>
