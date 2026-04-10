<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';

	let quality = $state(80);
	let originalFile: File | null = $state(null);
	let originalUrl = $state('');
	let compressedUrl = $state('');
	let originalSize = $state(0);
	let compressedSize = $state(0);
	let dragging = $state(false);

	function handleFile(file: File) {
		if (!file.type.startsWith('image/')) return;
		originalFile = file;
		originalSize = file.size;
		originalUrl = URL.createObjectURL(file);
		compress();
	}

	function handleInput(e: Event) {
		const input = e.target as HTMLInputElement;
		const file = input.files?.[0];
		if (file) handleFile(file);
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		dragging = false;
		const file = e.dataTransfer?.files?.[0];
		if (file) handleFile(file);
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		dragging = true;
	}

	function compress() {
		if (!originalFile) return;
		const img = new Image();
		img.onload = () => {
			const canvas = document.createElement('canvas');
			canvas.width = img.naturalWidth;
			canvas.height = img.naturalHeight;
			const ctx = canvas.getContext('2d');
			if (!ctx) return;
			ctx.drawImage(img, 0, 0);
			canvas.toBlob(
				(blob) => {
					if (!blob) return;
					compressedSize = blob.size;
					if (compressedUrl) URL.revokeObjectURL(compressedUrl);
					compressedUrl = URL.createObjectURL(blob);
				},
				'image/jpeg',
				quality / 100
			);
		};
		img.src = originalUrl;
	}

	function download() {
		if (!compressedUrl) return;
		const a = document.createElement('a');
		a.href = compressedUrl;
		a.download = `compressed-${originalFile?.name ?? 'image'}.jpg`;
		a.click();
	}

	function formatSize(bytes: number): string {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
	}

	$effect(() => {
		void quality;
		if (originalFile) compress();
	});
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<!-- Drop zone -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			ondrop={handleDrop}
			ondragover={handleDragOver}
			ondragleave={() => (dragging = false)}
			class="flex min-h-[120px] items-center justify-center rounded-lg border-2 border-dashed p-6 text-center {dragging
				? 'border-[var(--color-accent)] bg-[var(--color-accent)]/10'
				: 'border-[var(--color-border)]'}"
		>
			<div>
				<p class="text-sm text-[var(--color-text-secondary)]">Drag & drop an image here or</p>
				<label class="mt-2 inline-block cursor-pointer rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]">
					Choose File
					<input type="file" accept="image/*" onchange={handleInput} class="hidden" />
				</label>
			</div>
		</div>

		{#if originalFile}
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium">Quality: {quality}%</label>
				<input type="range" bind:value={quality} min="1" max="100" class="w-full max-w-xs" />
			</div>

			<div class="grid gap-4 md:grid-cols-2">
				<!-- Original -->
				<div class="space-y-2">
					<div class="flex items-center justify-between text-sm">
						<span class="font-medium">Original</span>
						<span class="text-[var(--color-text-secondary)]">{formatSize(originalSize)}</span>
					</div>
					<div class="overflow-hidden rounded-lg border border-[var(--color-border)]">
						<img src={originalUrl} alt="Original" class="w-full" />
					</div>
				</div>

				<!-- Compressed -->
				<div class="space-y-2">
					<div class="flex items-center justify-between text-sm">
						<span class="font-medium">Compressed</span>
						<span class="text-[var(--color-text-secondary)]">
							{formatSize(compressedSize)}
							{#if originalSize > 0}
								({Math.round((1 - compressedSize / originalSize) * 100)}% smaller)
							{/if}
						</span>
					</div>
					{#if compressedUrl}
						<div class="overflow-hidden rounded-lg border border-[var(--color-border)]">
							<img src={compressedUrl} alt="Compressed" class="w-full" />
						</div>
					{/if}
				</div>
			</div>

			{#if compressedUrl}
				<button
					onclick={download}
					class="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm hover:bg-[var(--color-bg-secondary)]"
				>
					Download Compressed Image
				</button>
			{/if}
		{/if}
	</div>
</ToolPageWrapper>
