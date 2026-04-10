<script lang="ts">
	import { CATEGORIES, CATEGORY_ORDER, toolsByCategory } from '$lib/registry';
</script>

<h1 class="mb-2 text-2xl font-bold">DevTool</h1>
<p class="mb-8 text-[var(--color-text-secondary)]">30 個開發者常用工具，全部在瀏覽器端運行。</p>

<div class="space-y-8">
	{#each CATEGORY_ORDER as category}
		{@const info = CATEGORIES[category]}
		{@const categoryTools = toolsByCategory.get(category) ?? []}
		<section>
			<h2 class="mb-3 text-sm font-medium uppercase tracking-wider text-[var(--color-text-secondary)]">
				{info.label}
			</h2>
			<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{#each categoryTools as tool}
					<a
						href="/tools/{tool.slug}"
						class="rounded-lg border border-[var(--color-border)] p-4 transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-bg-secondary)]"
					>
						<div class="text-sm font-medium">{tool.name}</div>
						<div class="mt-1 text-xs text-[var(--color-text-secondary)]">
							{tool.description}
						</div>
					</a>
				{/each}
			</div>
		</section>
	{/each}
</div>
