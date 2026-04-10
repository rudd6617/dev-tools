<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';

	const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'] as const;
	type Unit = (typeof units)[number];

	let inputValue = $state('1');
	let inputUnit = $state<Unit>('GB');
	let mode = $state('binary');

	const base = $derived(mode === 'binary' ? 1024 : 1000);

	const unitIndex: Record<Unit, number> = { B: 0, KB: 1, MB: 2, GB: 3, TB: 4, PB: 5 };

	const bytes = $derived.by(() => {
		const n = parseFloat(inputValue);
		if (!Number.isFinite(n) || n < 0) return null;
		return n * Math.pow(base, unitIndex[inputUnit]);
	});

	function formatValue(val: number): string {
		if (val === 0) return '0';
		if (Number.isInteger(val) && val < 1e15) return val.toLocaleString('en-US');
		if (val < 0.0001) return val.toExponential(4);
		// Show enough precision but trim trailing zeros
		const s = val.toPrecision(10);
		return parseFloat(s).toString();
	}

	const conversions = $derived.by(() => {
		if (bytes === null) return null;
		return units.map((u) => ({
			unit: u,
			value: formatValue(bytes / Math.pow(base, unitIndex[u])),
			label: mode === 'binary' ? binaryLabel(u) : decimalLabel(u)
		}));
	});

	function binaryLabel(u: Unit): string {
		const map: Record<Unit, string> = { B: 'Bytes', KB: 'KiB (Kibibytes)', MB: 'MiB (Mebibytes)', GB: 'GiB (Gibibytes)', TB: 'TiB (Tebibytes)', PB: 'PiB (Pebibytes)' };
		return map[u];
	}

	function decimalLabel(u: Unit): string {
		const map: Record<Unit, string> = { B: 'Bytes', KB: 'KB (Kilobytes)', MB: 'MB (Megabytes)', GB: 'GB (Gigabytes)', TB: 'TB (Terabytes)', PB: 'PB (Petabytes)' };
		return map[u];
	}
</script>

<ToolPageWrapper>
	<div class="space-y-6">
		<!-- Mode toggle -->
		<div class="flex items-center gap-3">
			<span class="text-sm font-medium">Mode:</span>
			<ToggleGroup
				options={[
					{ label: 'Binary (1024)', value: 'binary' },
					{ label: 'Decimal (1000)', value: 'decimal' }
				]}
				bind:value={mode}
			/>
		</div>

		<!-- Input -->
		<div class="flex gap-3">
			<input
				type="number"
				bind:value={inputValue}
				min="0"
				step="any"
				class="flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
				placeholder="Enter value"
			/>
			<select
				bind:value={inputUnit}
				class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
			>
				{#each units as u}
					<option value={u}>{u}</option>
				{/each}
			</select>
		</div>

		<!-- Results -->
		{#if conversions}
			<div class="grid gap-2 sm:grid-cols-2">
				{#each conversions as conv}
					<div class="flex items-center justify-between rounded-lg border border-[var(--color-border)] px-4 py-3 {conv.unit === inputUnit ? 'bg-[var(--color-bg-tertiary)]' : ''}">
						<div>
							<div class="text-xs text-[var(--color-text-secondary)]">{conv.label}</div>
							<code class="font-mono text-sm font-medium">{conv.value} {conv.unit}</code>
						</div>
						<CopyButton text="{conv.value} {conv.unit}" />
					</div>
				{/each}
			</div>
		{:else}
			<p class="text-sm text-[var(--color-text-secondary)]">Enter a valid positive number to convert.</p>
		{/if}
	</div>
</ToolPageWrapper>
