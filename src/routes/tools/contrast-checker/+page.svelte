<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let fgColor = $state('#000000');
	let bgColor = $state('#ffffff');
	let error = $state('');

	function hexToRgb(hex: string): [number, number, number] | null {
		const clean = hex.replace('#', '');
		if (!/^[0-9a-fA-F]{6}$/.test(clean) && !/^[0-9a-fA-F]{3}$/.test(clean)) return null;
		const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
		return [
			parseInt(full.slice(0, 2), 16),
			parseInt(full.slice(2, 4), 16),
			parseInt(full.slice(4, 6), 16)
		];
	}

	function relativeLuminance(r: number, g: number, b: number): number {
		const [rs, gs, bs] = [r, g, b].map((c) => {
			const s = c / 255;
			return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
		});
		return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
	}

	function contrastRatio(fg: [number, number, number], bg: [number, number, number]): number {
		const l1 = relativeLuminance(...fg);
		const l2 = relativeLuminance(...bg);
		const lighter = Math.max(l1, l2);
		const darker = Math.min(l1, l2);
		return (lighter + 0.05) / (darker + 0.05);
	}

	const result = $derived.by(() => {
		error = '';
		const fg = hexToRgb(fgColor);
		const bg = hexToRgb(bgColor);
		if (!fg || !bg) {
			error = 'Please enter valid hex colors (e.g. #ff0000 or #f00)';
			return null;
		}
		const ratio = contrastRatio(fg, bg);
		return {
			ratio,
			ratioText: ratio.toFixed(2) + ':1',
			aaNormal: ratio >= 4.5,
			aaLarge: ratio >= 3,
			aaaNormal: ratio >= 7,
			aaaLarge: ratio >= 4.5
		};
	});

	const checks = $derived(
		result
			? [
					{ label: 'AA Normal Text', threshold: '4.5:1', pass: result.aaNormal },
					{ label: 'AA Large Text', threshold: '3:1', pass: result.aaLarge },
					{ label: 'AAA Normal Text', threshold: '7:1', pass: result.aaaNormal },
					{ label: 'AAA Large Text', threshold: '4.5:1', pass: result.aaaLarge }
				]
			: []
	);

	function handleSwap() {
		const tmp = fgColor;
		fgColor = bgColor;
		bgColor = tmp;
	}
</script>

<ToolPageWrapper>
	<div class="space-y-6">
		<div class="flex flex-wrap items-end gap-4">
			<div class="space-y-1.5">
				<label class="text-sm font-medium">Foreground</label>
				<div class="flex items-center gap-2">
					<input
						type="color"
						bind:value={fgColor}
						class="h-10 w-10 cursor-pointer rounded border border-[var(--color-border)]"
					/>
					<input
						type="text"
						bind:value={fgColor}
						class="w-28 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
					/>
				</div>
			</div>

			<button
				onclick={handleSwap}
				class="mb-1 rounded-md border border-[var(--color-border)] px-3 py-2 text-sm hover:bg-[var(--color-bg-secondary)]"
			>
				Swap
			</button>

			<div class="space-y-1.5">
				<label class="text-sm font-medium">Background</label>
				<div class="flex items-center gap-2">
					<input
						type="color"
						bind:value={bgColor}
						class="h-10 w-10 cursor-pointer rounded border border-[var(--color-border)]"
					/>
					<input
						type="text"
						bind:value={bgColor}
						class="w-28 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
					/>
				</div>
			</div>
		</div>

		<Alert type="error" message={error} />

		{#if result}
			<div class="grid gap-4 md:grid-cols-2">
				<div
					class="flex flex-col items-center justify-center gap-3 rounded-lg border border-[var(--color-border)] p-8"
					style="background-color: {bgColor}; color: {fgColor};"
				>
					<span class="text-2xl font-bold">Sample Text</span>
					<span class="text-base">The quick brown fox jumps over the lazy dog.</span>
					<span class="text-sm">Small text example for contrast testing.</span>
				</div>

				<div class="space-y-4">
					<div class="text-center">
						<div class="text-4xl font-bold">{result.ratioText}</div>
						<div class="text-sm text-[var(--color-text-secondary)]">Contrast Ratio</div>
					</div>

					<div class="grid grid-cols-2 gap-2">
						{#each checks as check}
							<div
								class="rounded-lg border p-3 text-center text-sm {check.pass
									? 'border-green-300 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200'
									: 'border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200'}"
							>
								<div class="font-medium">{check.pass ? 'Pass' : 'Fail'}</div>
								<div class="text-xs opacity-75">{check.label}</div>
								<div class="text-xs opacity-50">{check.threshold}</div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		{/if}
	</div>
</ToolPageWrapper>
