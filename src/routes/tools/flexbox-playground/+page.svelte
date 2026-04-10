<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';

	let direction = $state('row');
	let justifyContent = $state('flex-start');
	let alignItems = $state('stretch');
	let flexWrap = $state('nowrap');
	let gap = $state('8');
	let itemCount = $state(5);

	const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#38ef7d', '#f6d365', '#11998e'];

	const propertyOptions: { label: string; prop: string; values: string[] }[] = [
		{ label: 'flex-direction', prop: 'direction', values: ['row', 'row-reverse', 'column', 'column-reverse'] },
		{ label: 'justify-content', prop: 'justifyContent', values: ['flex-start', 'flex-end', 'center', 'space-between', 'space-around', 'space-evenly'] },
		{ label: 'align-items', prop: 'alignItems', values: ['stretch', 'flex-start', 'flex-end', 'center', 'baseline'] },
		{ label: 'flex-wrap', prop: 'flexWrap', values: ['nowrap', 'wrap', 'wrap-reverse'] }
	];

	function getPropValue(prop: string): string {
		const map: Record<string, string> = { direction, justifyContent, alignItems, flexWrap };
		return map[prop] ?? '';
	}

	function setPropValue(prop: string, value: string) {
		if (prop === 'direction') direction = value;
		else if (prop === 'justifyContent') justifyContent = value;
		else if (prop === 'alignItems') alignItems = value;
		else if (prop === 'flexWrap') flexWrap = value;
	}

	const cssCode = $derived(
		`.container {
  display: flex;
  flex-direction: ${direction};
  justify-content: ${justifyContent};
  align-items: ${alignItems};
  flex-wrap: ${flexWrap};
  gap: ${gap}px;
}`
	);

	const items = $derived(Array.from({ length: itemCount }, (_, i) => i + 1));
</script>

<ToolPageWrapper>
	<div class="space-y-6">
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each propertyOptions as opt}
				<div class="space-y-1.5">
					<label class="text-xs font-medium text-[var(--color-text-secondary)]">{opt.label}</label>
					<select
						value={getPropValue(opt.prop)}
						onchange={(e) => setPropValue(opt.prop, e.currentTarget.value)}
						class="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-2 py-1.5 text-sm outline-none focus:border-[var(--color-accent)]"
					>
						{#each opt.values as val}
							<option value={val}>{val}</option>
						{/each}
					</select>
				</div>
			{/each}
		</div>

		<div class="flex flex-wrap items-center gap-4">
			<div class="flex items-center gap-2">
				<label class="text-sm font-medium">Gap</label>
				<input
					type="range"
					min="0"
					max="40"
					bind:value={gap}
					class="w-28"
				/>
				<span class="w-12 font-mono text-sm">{gap}px</span>
			</div>

			<div class="flex items-center gap-2">
				<label class="text-sm font-medium">Items</label>
				<button
					onclick={() => { if (itemCount > 1) itemCount--; }}
					class="rounded-md border border-[var(--color-border)] px-2 py-0.5 text-sm hover:bg-[var(--color-bg-secondary)]"
				>-</button>
				<span class="w-6 text-center font-mono text-sm">{itemCount}</span>
				<button
					onclick={() => { if (itemCount < 12) itemCount++; }}
					class="rounded-md border border-[var(--color-border)] px-2 py-0.5 text-sm hover:bg-[var(--color-bg-secondary)]"
				>+</button>
			</div>
		</div>

		<div>
			<label class="mb-2 block text-sm font-medium">Preview</label>
			<div
				class="min-h-[200px] rounded-lg border-2 border-dashed border-[var(--color-border)] p-4"
				style="display: flex; flex-direction: {direction}; justify-content: {justifyContent}; align-items: {alignItems}; flex-wrap: {flexWrap}; gap: {gap}px;"
			>
				{#each items as item, i}
					<div
						class="flex items-center justify-center rounded-lg px-4 py-3 text-sm font-bold text-white"
						style="background-color: {colors[i % colors.length]}; min-width: 60px; min-height: 40px;"
					>
						{item}
					</div>
				{/each}
			</div>
		</div>

		<div>
			<div class="mb-1.5 flex items-center justify-between">
				<label class="text-sm font-medium">CSS</label>
				<CopyButton text={cssCode} />
			</div>
			<pre
				class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm"
			>{cssCode}</pre>
		</div>
	</div>
</ToolPageWrapper>
