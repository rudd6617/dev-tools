<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';

	let mode = $state('toBase64');
	let base64Output = $state('');
	let dataUri = $state('');
	let imagePreviewUrl = $state('');
	let imageDimensions = $state('');
	let fileSize = $state('');
	let base64Input = $state('');

	const modeOptions = [
		{ label: 'Image -> Base64', value: 'toBase64' },
		{ label: 'Base64 -> Image', value: 'toImage' }
	];

	function handleFileInput(e: Event) {
		const input = e.target as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		fileSize = formatSize(file.size);

		const reader = new FileReader();
		reader.onload = () => {
			const result = reader.result as string;
			dataUri = result;
			base64Output = result.split(',')[1] ?? '';

			const img = new Image();
			img.onload = () => {
				imageDimensions = `${img.naturalWidth} x ${img.naturalHeight}`;
			};
			img.src = result;
		};
		reader.readAsDataURL(file);
	}

	function formatSize(bytes: number): string {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
	}

	const decodedImageUrl = $derived.by(() => {
		if (mode !== 'toImage' || !base64Input.trim()) {
			imagePreviewUrl = '';
			return '';
		}
		let src = base64Input.trim();
		if (!src.startsWith('data:')) {
			src = `data:image/png;base64,${src}`;
		}
		return src;
	});

	function handleDecodedLoad(e: Event) {
		const img = e.target as HTMLImageElement;
		imageDimensions = `${img.naturalWidth} x ${img.naturalHeight}`;
		// Estimate size from base64
		const b64 = base64Input.trim().replace(/^data:[^,]+,/, '');
		const bytes = Math.ceil((b64.length * 3) / 4);
		fileSize = formatSize(bytes);
	}
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<ToggleGroup options={modeOptions} bind:value={mode} />

		{#if mode === 'toBase64'}
			<div class="flex flex-col gap-1.5">
				<label class="text-sm font-medium">Select Image</label>
				<input
					type="file"
					accept="image/*"
					onchange={handleFileInput}
					class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm"
				/>
			</div>

			{#if base64Output}
				<div class="flex gap-4 text-sm text-[var(--color-text-secondary)]">
					{#if imageDimensions}<span>Dimensions: {imageDimensions}</span>{/if}
					{#if fileSize}<span>Size: {fileSize}</span>{/if}
				</div>

				<div class="flex flex-col gap-1.5">
					<div class="flex items-center justify-between">
						<label class="text-sm font-medium">Base64 String</label>
						<CopyButton text={base64Output} />
					</div>
					<textarea
						value={base64Output}
						readonly
						class="min-h-[120px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-xs outline-none cursor-default break-all"
						spellcheck="false"
					></textarea>
				</div>

				<div class="flex flex-col gap-1.5">
					<div class="flex items-center justify-between">
						<label class="text-sm font-medium">Data URI</label>
						<CopyButton text={dataUri} />
					</div>
					<textarea
						value={dataUri}
						readonly
						class="min-h-[80px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-xs outline-none cursor-default break-all"
						spellcheck="false"
					></textarea>
				</div>
			{/if}
		{:else}
			<div class="flex flex-col gap-1.5">
				<label class="text-sm font-medium">Base64 / Data URI</label>
				<textarea
					bind:value={base64Input}
					placeholder="Paste base64 string or data URI..."
					class="min-h-[120px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-xs outline-none focus:border-[var(--color-accent)] break-all"
					spellcheck="false"
				></textarea>
			</div>

			{#if decodedImageUrl}
				<div class="flex gap-4 text-sm text-[var(--color-text-secondary)]">
					{#if imageDimensions}<span>Dimensions: {imageDimensions}</span>{/if}
					{#if fileSize}<span>Size: {fileSize}</span>{/if}
				</div>

				<div class="overflow-hidden rounded-lg border border-[var(--color-border)]">
					<img
						src={decodedImageUrl}
						alt="Decoded"
						onload={handleDecodedLoad}
						class="max-h-[400px] max-w-full object-contain"
					/>
				</div>
			{/if}
		{/if}
	</div>
</ToolPageWrapper>
