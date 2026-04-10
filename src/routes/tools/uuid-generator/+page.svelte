<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';

	let caseMode = $state('lower');
	let quantity = $state(1);
	let uuids: string[] = $state([]);

	const caseOptions = [
		{ label: 'lowercase', value: 'lower' },
		{ label: 'UPPERCASE', value: 'upper' }
	];

	function generate() {
		uuids = Array.from({ length: quantity }, () => {
			const id = crypto.randomUUID();
			return caseMode === 'upper' ? id.toUpperCase() : id;
		});
	}

	const allText = $derived(uuids.join('\n'));

	function clampQuantity() {
		if (quantity < 1) quantity = 1;
		if (quantity > 100) quantity = 100;
	}
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-wrap items-center gap-4">
			<ToggleGroup options={caseOptions} bind:value={caseMode} />

			<div class="flex items-center gap-2">
				<label class="text-sm font-medium" for="qty">Quantity</label>
				<input
					id="qty"
					type="number"
					min="1"
					max="100"
					bind:value={quantity}
					onblur={clampQuantity}
					class="w-20 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-2 py-1.5 text-sm outline-none focus:border-[var(--color-accent)]"
				/>
			</div>

			<button
				onclick={generate}
				class="rounded-lg bg-[var(--color-accent)] px-4 py-1.5 text-sm font-medium text-white hover:opacity-90"
			>
				Generate
			</button>
		</div>

		{#if uuids.length > 0}
			<div class="space-y-2">
				<div class="flex items-center justify-between">
					<span class="text-sm font-medium">Generated UUIDs ({uuids.length})</span>
					{#if uuids.length > 1}
						<CopyButton text={allText} />
					{/if}
				</div>

				<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3">
					{#each uuids as uuid}
						<div class="flex items-center justify-between gap-2 py-1">
							<code class="font-mono text-sm break-all">{uuid}</code>
							<div class="shrink-0">
								<CopyButton text={uuid} />
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</ToolPageWrapper>
