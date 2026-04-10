<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let now = $state(Math.floor(Date.now() / 1000));
	let timestampInput = $state('');
	let dateInput = $state('');
	let error = $state('');

	// Live clock
	$effect(() => {
		const id = setInterval(() => {
			now = Math.floor(Date.now() / 1000);
		}, 1000);
		return () => clearInterval(id);
	});

	// Timestamp -> Date
	const fromTimestamp = $derived.by(() => {
		const raw = timestampInput.trim();
		if (!raw) return null;
		const n = Number(raw);
		if (!Number.isFinite(n)) return null;
		// auto-detect seconds vs milliseconds
		const ms = n > 1e12 ? n : n * 1000;
		const d = new Date(ms);
		if (isNaN(d.getTime())) return null;
		return d;
	});

	// Date -> Timestamp
	const fromDate = $derived.by(() => {
		if (!dateInput) return null;
		const d = new Date(dateInput);
		if (isNaN(d.getTime())) return null;
		return d;
	});

	function formatRelative(date: Date): string {
		const diffMs = Date.now() - date.getTime();
		const absDiff = Math.abs(diffMs);
		const past = diffMs > 0;
		const suffix = past ? 'ago' : 'from now';

		if (absDiff < 60_000) return `${Math.floor(absDiff / 1000)} seconds ${suffix}`;
		if (absDiff < 3_600_000) return `${Math.floor(absDiff / 60_000)} minutes ${suffix}`;
		if (absDiff < 86_400_000) return `${Math.floor(absDiff / 3_600_000)} hours ${suffix}`;
		if (absDiff < 2_592_000_000) return `${Math.floor(absDiff / 86_400_000)} days ${suffix}`;
		if (absDiff < 31_536_000_000) return `${Math.floor(absDiff / 2_592_000_000)} months ${suffix}`;
		return `${Math.floor(absDiff / 31_536_000_000)} years ${suffix}`;
	}

	function renderFormats(date: Date) {
		return [
			{ label: 'Unix Timestamp (s)', value: Math.floor(date.getTime() / 1000).toString() },
			{ label: 'Unix Timestamp (ms)', value: date.getTime().toString() },
			{ label: 'ISO 8601', value: date.toISOString() },
			{ label: 'UTC String', value: date.toUTCString() },
			{ label: 'Locale String', value: date.toLocaleString() },
			{ label: 'Relative', value: formatRelative(date) }
		];
	}

	const timestampFormats = $derived(fromTimestamp ? renderFormats(fromTimestamp) : null);
	const dateFormats = $derived(fromDate ? renderFormats(fromDate) : null);

	$effect(() => {
		if (timestampInput.trim() && !fromTimestamp) {
			error = 'Invalid timestamp';
		} else if (dateInput && !fromDate) {
			error = 'Invalid date';
		} else {
			error = '';
		}
	});
</script>

<ToolPageWrapper>
	<div class="space-y-6">
		<!-- Current timestamp -->
		<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4">
			<div class="mb-1 text-xs font-medium text-[var(--color-text-secondary)]">Current Unix Timestamp</div>
			<div class="flex items-center gap-3">
				<code class="font-mono text-2xl font-bold">{now}</code>
				<CopyButton text={now.toString()} />
			</div>
		</div>

		<!-- Timestamp to Date -->
		<div class="space-y-3">
			<h2 class="text-sm font-bold">Timestamp to Date</h2>
			<input
				type="text"
				bind:value={timestampInput}
				placeholder="Enter Unix timestamp (seconds or milliseconds)"
				class="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
			/>
			{#if timestampFormats}
				<div class="grid gap-2 sm:grid-cols-2">
					{#each timestampFormats as fmt}
						<div class="flex flex-col gap-1 rounded-md border border-[var(--color-border)] p-2">
							<span class="text-xs font-medium text-[var(--color-text-secondary)]">{fmt.label}</span>
							<div class="flex items-center gap-2">
								<code class="flex-1 truncate font-mono text-sm">{fmt.value}</code>
								<CopyButton text={fmt.value} />
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Date to Timestamp -->
		<div class="space-y-3">
			<h2 class="text-sm font-bold">Date to Timestamp</h2>
			<input
				type="datetime-local"
				bind:value={dateInput}
				class="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
			/>
			{#if dateFormats}
				<div class="grid gap-2 sm:grid-cols-2">
					{#each dateFormats as fmt}
						<div class="flex flex-col gap-1 rounded-md border border-[var(--color-border)] p-2">
							<span class="text-xs font-medium text-[var(--color-text-secondary)]">{fmt.label}</span>
							<div class="flex items-center gap-2">
								<code class="flex-1 truncate font-mono text-sm">{fmt.value}</code>
								<CopyButton text={fmt.value} />
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		{#if error}
			<Alert type="error" message={error} />
		{/if}
	</div>
</ToolPageWrapper>
