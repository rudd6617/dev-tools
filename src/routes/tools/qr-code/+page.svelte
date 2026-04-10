<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';
	import QRCode from 'qrcode';

	let text = $state('https://example.com');
	let size = $state(256);
	let errorLevel = $state('M');
	let fgColor = $state('#000000');
	let bgColor = $state('#ffffff');
	let qrDataUrl = $state('');
	let error = $state('');

	const errorOptions = [
		{ label: 'L', value: 'L' },
		{ label: 'M', value: 'M' },
		{ label: 'Q', value: 'Q' },
		{ label: 'H', value: 'H' }
	];

	async function generate() {
		if (!text.trim()) {
			qrDataUrl = '';
			error = '';
			return;
		}
		try {
			qrDataUrl = await QRCode.toDataURL(text, {
				width: size,
				errorCorrectionLevel: errorLevel as 'L' | 'M' | 'Q' | 'H',
				color: { dark: fgColor, light: bgColor },
				margin: 2
			});
			error = '';
		} catch (e) {
			error = e instanceof Error ? e.message : 'Failed to generate QR code';
			qrDataUrl = '';
		}
	}

	function download() {
		if (!qrDataUrl) return;
		const a = document.createElement('a');
		a.href = qrDataUrl;
		a.download = 'qrcode.png';
		a.click();
	}

	$effect(() => {
		// Track all reactive deps
		void text;
		void size;
		void errorLevel;
		void fgColor;
		void bgColor;
		generate();
	});
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-col gap-1.5">
			<label class="text-sm font-medium">Content</label>
			<textarea
				bind:value={text}
				placeholder="Enter text or URL..."
				class="min-h-[80px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
				spellcheck="false"
			></textarea>
		</div>

		<div class="flex flex-wrap items-end gap-4">
			<div class="flex flex-col gap-1">
				<label class="text-xs text-[var(--color-text-secondary)]">Size: {size}px</label>
				<input type="range" bind:value={size} min="128" max="1024" step="32" class="w-40" />
			</div>

			<div class="flex flex-col gap-1">
				<label class="text-xs text-[var(--color-text-secondary)]">Error Correction</label>
				<ToggleGroup options={errorOptions} bind:value={errorLevel} />
			</div>

			<div class="flex flex-col gap-1">
				<label class="text-xs text-[var(--color-text-secondary)]">Foreground</label>
				<input type="color" bind:value={fgColor} class="h-8 w-10 cursor-pointer rounded border border-[var(--color-border)]" />
			</div>

			<div class="flex flex-col gap-1">
				<label class="text-xs text-[var(--color-text-secondary)]">Background</label>
				<input type="color" bind:value={bgColor} class="h-8 w-10 cursor-pointer rounded border border-[var(--color-border)]" />
			</div>
		</div>

		<Alert type="error" message={error} />

		{#if qrDataUrl}
			<div class="flex flex-col items-center gap-4">
				<div class="rounded-lg border border-[var(--color-border)] bg-white p-4">
					<img src={qrDataUrl} alt="QR Code" style="width: {Math.min(size, 400)}px; height: {Math.min(size, 400)}px;" />
				</div>
				<button
					onclick={download}
					class="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]"
				>
					Download PNG
				</button>
			</div>
		{/if}
	</div>
</ToolPageWrapper>
