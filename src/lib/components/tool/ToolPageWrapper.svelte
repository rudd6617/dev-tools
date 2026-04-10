<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { toolBySlug } from '$lib/registry';

	let { children }: { children: Snippet } = $props();

	const slug = $derived(page.url.pathname.split('/').pop() ?? '');
	const tool = $derived(toolBySlug.get(slug));
</script>

<svelte:head>
	<title>{tool?.name ?? 'Tool'} | DevTool</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-xl font-bold">{tool?.name ?? 'Tool'}</h1>
		<p class="mt-1 text-sm text-[var(--color-text-secondary)]">{tool?.description ?? ''}</p>
	</div>

	{@render children()}
</div>
