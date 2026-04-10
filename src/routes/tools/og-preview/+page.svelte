<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';

	let title = $state('My Page Title');
	let description = $state('A brief description of the page content.');
	let image = $state('https://via.placeholder.com/1200x630');
	let url = $state('https://example.com');
	let siteName = $state('My Website');

	const metaTags = $derived(
		`<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />
<meta property="og:image" content="${image}" />
<meta property="og:url" content="${url}" />
<meta property="og:site_name" content="${siteName}" />
<meta property="og:type" content="website" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${description}" />
<meta name="twitter:image" content="${image}" />`
	);

	const displayUrl = $derived(() => {
		try {
			return new URL(url).hostname;
		} catch {
			return url;
		}
	});
</script>

<ToolPageWrapper>
	<div class="space-y-6">
		<!-- Input Fields -->
		<div class="grid gap-3 md:grid-cols-2">
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium">og:title</label>
				<input type="text" bind:value={title} class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]" />
			</div>
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium">og:site_name</label>
				<input type="text" bind:value={siteName} class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]" />
			</div>
			<div class="flex flex-col gap-1 md:col-span-2">
				<label class="text-sm font-medium">og:description</label>
				<textarea bind:value={description} rows="2" class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"></textarea>
			</div>
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium">og:image (URL)</label>
				<input type="text" bind:value={image} class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]" />
			</div>
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium">og:url</label>
				<input type="text" bind:value={url} class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]" />
			</div>
		</div>

		<!-- Previews -->
		<div class="grid gap-6 lg:grid-cols-2">
			<!-- Twitter Card -->
			<div>
				<h3 class="mb-2 text-sm font-medium text-[var(--color-text-secondary)]">Twitter Card</h3>
				<div class="overflow-hidden rounded-2xl border border-[var(--color-border)]">
					{#if image}
						<img src={image} alt="Preview" class="aspect-[2/1] w-full object-cover" />
					{/if}
					<div class="bg-[var(--color-bg-secondary)] p-3">
						<p class="truncate text-sm font-medium">{title}</p>
						<p class="mt-0.5 line-clamp-2 text-xs text-[var(--color-text-secondary)]">{description}</p>
						<p class="mt-1 text-xs text-[var(--color-text-secondary)]">{displayUrl()}</p>
					</div>
				</div>
			</div>

			<!-- Facebook Share -->
			<div>
				<h3 class="mb-2 text-sm font-medium text-[var(--color-text-secondary)]">Facebook Share</h3>
				<div class="overflow-hidden rounded-lg border border-[var(--color-border)]">
					{#if image}
						<img src={image} alt="Preview" class="aspect-[1.91/1] w-full object-cover" />
					{/if}
					<div class="bg-[var(--color-bg-tertiary)] p-3">
						<p class="text-xs uppercase text-[var(--color-text-secondary)]">{displayUrl()}</p>
						<p class="mt-1 truncate font-medium">{title}</p>
						<p class="mt-0.5 line-clamp-2 text-sm text-[var(--color-text-secondary)]">{description}</p>
					</div>
				</div>
			</div>

			<!-- LinkedIn Share -->
			<div>
				<h3 class="mb-2 text-sm font-medium text-[var(--color-text-secondary)]">LinkedIn Share</h3>
				<div class="overflow-hidden rounded-lg border border-[var(--color-border)]">
					{#if image}
						<img src={image} alt="Preview" class="aspect-[1.91/1] w-full object-cover" />
					{/if}
					<div class="bg-[var(--color-bg-secondary)] p-3">
						<p class="truncate text-sm font-bold">{title}</p>
						<p class="mt-0.5 text-xs text-[var(--color-text-secondary)]">{siteName}</p>
					</div>
				</div>
			</div>

			<!-- Google Search Result -->
			<div>
				<h3 class="mb-2 text-sm font-medium text-[var(--color-text-secondary)]">Google Search</h3>
				<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4">
					<p class="text-xs text-[var(--color-text-secondary)]">{url}</p>
					<p class="mt-1 text-lg text-blue-400 hover:underline">{title}</p>
					<p class="mt-1 line-clamp-2 text-sm text-[var(--color-text-secondary)]">{description}</p>
				</div>
			</div>
		</div>

		<!-- Generated Meta Tags -->
		<div class="flex flex-col gap-1.5">
			<div class="flex items-center justify-between">
				<label class="text-sm font-medium">Generated Meta Tags</label>
				<CopyButton text={metaTags} />
			</div>
			<textarea
				value={metaTags}
				readonly
				class="min-h-[200px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none cursor-default"
				spellcheck="false"
			></textarea>
		</div>
	</div>
</ToolPageWrapper>
