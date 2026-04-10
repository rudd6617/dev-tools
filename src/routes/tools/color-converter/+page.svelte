<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let input = $state('#3b82f6');
	let error = $state('');

	type RGB = { r: number; g: number; b: number };
	type HSL = { h: number; s: number; l: number };

	function parseColor(raw: string): RGB | null {
		const s = raw.trim();
		// HEX
		const hexMatch = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
		if (hexMatch) {
			let hex = hexMatch[1];
			if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
			return {
				r: parseInt(hex.slice(0, 2), 16),
				g: parseInt(hex.slice(2, 4), 16),
				b: parseInt(hex.slice(4, 6), 16)
			};
		}
		// RGB
		const rgbMatch = s.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/i);
		if (rgbMatch) {
			const r = parseInt(rgbMatch[1]), g = parseInt(rgbMatch[2]), b = parseInt(rgbMatch[3]);
			if (r <= 255 && g <= 255 && b <= 255) return { r, g, b };
		}
		// HSL
		const hslMatch = s.match(/^hsla?\(\s*(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?\s*(?:,\s*[\d.]+\s*)?\)$/i);
		if (hslMatch) {
			const h = parseInt(hslMatch[1]), sat = parseInt(hslMatch[2]), l = parseInt(hslMatch[3]);
			if (h <= 360 && sat <= 100 && l <= 100) return hslToRgb({ h, s: sat, l });
		}
		return null;
	}

	function rgbToHex(c: RGB): string {
		return '#' + [c.r, c.g, c.b].map((v) => v.toString(16).padStart(2, '0')).join('');
	}

	function rgbToHsl(c: RGB): HSL {
		const r = c.r / 255, g = c.g / 255, b = c.b / 255;
		const max = Math.max(r, g, b), min = Math.min(r, g, b);
		const l = (max + min) / 2;
		if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
		const d = max - min;
		const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		let h = 0;
		if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
		else if (max === g) h = ((b - r) / d + 2) / 6;
		else h = ((r - g) / d + 4) / 6;
		return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
	}

	function hslToRgb(c: HSL): RGB {
		const s = c.s / 100, l = c.l / 100, h = c.h;
		if (s === 0) {
			const v = Math.round(l * 255);
			return { r: v, g: v, b: v };
		}
		const hue2rgb = (p: number, q: number, t: number) => {
			if (t < 0) t += 1;
			if (t > 1) t -= 1;
			if (t < 1 / 6) return p + (q - p) * 6 * t;
			if (t < 1 / 2) return q;
			if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
			return p;
		};
		const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
		const p = 2 * l - q;
		return {
			r: Math.round(hue2rgb(p, q, h / 360 + 1 / 3) * 255),
			g: Math.round(hue2rgb(p, q, h / 360) * 255),
			b: Math.round(hue2rgb(p, q, h / 360 - 1 / 3) * 255)
		};
	}

	const rgb = $derived(parseColor(input));
	const hex = $derived(rgb ? rgbToHex(rgb) : '');
	const rgbStr = $derived(rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : '');
	const hsl = $derived(rgb ? rgbToHsl(rgb) : null);
	const hslStr = $derived(hsl ? `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` : '');
	const isValid = $derived(rgb !== null);

	$effect(() => {
		error = input.trim() && !isValid ? 'Invalid color format. Accepts HEX (#fff, #ffffff), RGB (rgb(0,0,0)), or HSL (hsl(0,0%,0%))' : '';
	});
</script>

<ToolPageWrapper>
	<div class="space-y-6">
		<div>
			<label for="color-input" class="mb-1.5 block text-sm font-medium">Color Value</label>
			<input
				id="color-input"
				type="text"
				bind:value={input}
				placeholder="#3b82f6, rgb(59,130,246), hsl(217,91%,60%)"
				class="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
				spellcheck="false"
			/>
		</div>

		{#if error}
			<Alert type="error" message={error} />
		{/if}

		{#if isValid}
			<div class="grid gap-4 sm:grid-cols-2">
				<!-- Color Preview -->
				<div class="flex flex-col gap-1.5">
					<span class="text-sm font-medium">Preview</span>
					<div
						class="h-32 rounded-lg border border-[var(--color-border)]"
						style="background-color: {hex}"
					></div>
				</div>

				<!-- Formats -->
				<div class="flex flex-col gap-3">
					{#each [
						{ label: 'HEX', value: hex },
						{ label: 'RGB', value: rgbStr },
						{ label: 'HSL', value: hslStr }
					] as fmt}
						<div class="flex flex-col gap-1">
							<span class="text-xs font-medium text-[var(--color-text-secondary)]">{fmt.label}</span>
							<div class="flex items-center gap-2">
								<code class="flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-1.5 font-mono text-sm">
									{fmt.value}
								</code>
								<CopyButton text={fmt.value} />
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</ToolPageWrapper>
