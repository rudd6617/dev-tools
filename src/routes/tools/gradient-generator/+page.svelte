<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';

	type ColorStop = { color: string; position: number };

	let gradientType = $state('linear');
	let angle = $state(90);
	let stops = $state<ColorStop[]>([
		{ color: '#667eea', position: 0 },
		{ color: '#764ba2', position: 100 }
	]);

	const typeOptions = [
		{ label: 'Linear', value: 'linear' },
		{ label: 'Radial', value: 'radial' }
	];

	const presets: { name: string; stops: ColorStop[]; angle: number }[] = [
		{
			name: 'Sunset',
			stops: [
				{ color: '#f093fb', position: 0 },
				{ color: '#f5576c', position: 100 }
			],
			angle: 135
		},
		{
			name: 'Ocean',
			stops: [
				{ color: '#4facfe', position: 0 },
				{ color: '#00f2fe', position: 100 }
			],
			angle: 120
		},
		{
			name: 'Forest',
			stops: [
				{ color: '#38ef7d', position: 0 },
				{ color: '#11998e', position: 100 }
			],
			angle: 135
		},
		{
			name: 'Aurora',
			stops: [
				{ color: '#a18cd1', position: 0 },
				{ color: '#fbc2eb', position: 50 },
				{ color: '#f6d365', position: 100 }
			],
			angle: 45
		}
	];

	const stopsCSS = $derived(stops.map((s) => `${s.color} ${s.position}%`).join(', '));

	const gradientCSS = $derived(
		gradientType === 'linear'
			? `linear-gradient(${angle}deg, ${stopsCSS})`
			: `radial-gradient(circle, ${stopsCSS})`
	);

	const cssCode = $derived(`background: ${gradientCSS};`);

	function addStop() {
		const lastPos = stops[stops.length - 1]?.position ?? 0;
		const newPos = Math.min(lastPos + 10, 100);
		stops = [...stops, { color: '#ffffff', position: newPos }];
	}

	function removeStop(index: number) {
		if (stops.length <= 2) return;
		stops = stops.filter((_, i) => i !== index);
	}

	function applyPreset(preset: (typeof presets)[0]) {
		stops = preset.stops.map((s) => ({ ...s }));
		angle = preset.angle;
	}
</script>

<ToolPageWrapper>
	<div class="space-y-6">
		<div class="flex flex-wrap items-center gap-4">
			<ToggleGroup options={typeOptions} bind:value={gradientType} />

			{#if gradientType === 'linear'}
				<div class="flex items-center gap-2">
					<label class="text-sm font-medium">Angle</label>
					<input
						type="range"
						min="0"
						max="360"
						bind:value={angle}
						class="w-32"
					/>
					<span class="w-12 text-sm font-mono">{angle}deg</span>
				</div>
			{/if}
		</div>

		<div class="space-y-2">
			<div class="flex items-center justify-between">
				<label class="text-sm font-medium">Color Stops</label>
				<button
					onclick={addStop}
					class="rounded-md border border-[var(--color-border)] px-2 py-1 text-xs hover:bg-[var(--color-bg-secondary)]"
				>
					+ Add Stop
				</button>
			</div>

			{#each stops as stop, i}
				<div class="flex items-center gap-3">
					<input
						type="color"
						bind:value={stop.color}
						class="h-8 w-8 cursor-pointer rounded border border-[var(--color-border)]"
					/>
					<input
						type="text"
						bind:value={stop.color}
						class="w-24 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-2 py-1 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
					/>
					<input
						type="range"
						min="0"
						max="100"
						bind:value={stop.position}
						class="flex-1"
					/>
					<span class="w-10 text-right font-mono text-xs">{stop.position}%</span>
					{#if stops.length > 2}
						<button
							onclick={() => removeStop(i)}
							class="rounded-md border border-[var(--color-border)] px-2 py-1 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
						>
							x
						</button>
					{/if}
				</div>
			{/each}
		</div>

		<div>
			<label class="mb-2 block text-sm font-medium">Preview</label>
			<div
				class="h-48 w-full rounded-lg border border-[var(--color-border)]"
				style="background: {gradientCSS};"
			></div>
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

		<div>
			<label class="mb-2 block text-sm font-medium">Presets</label>
			<div class="flex flex-wrap gap-2">
				{#each presets as preset}
					<button
						onclick={() => applyPreset(preset)}
						class="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm hover:bg-[var(--color-bg-secondary)]"
					>
						<div
							class="h-5 w-5 rounded"
							style="background: linear-gradient({preset.angle}deg, {preset.stops.map((s) => `${s.color} ${s.position}%`).join(', ')});"
						></div>
						{preset.name}
					</button>
				{/each}
			</div>
		</div>
	</div>
</ToolPageWrapper>
