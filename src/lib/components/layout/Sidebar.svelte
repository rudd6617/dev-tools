<script lang="ts">
	import { page } from '$app/state';
	import { beforeNavigate, afterNavigate } from '$app/navigation';
	import { tick } from 'svelte';
	import { CATEGORIES, CATEGORY_ORDER, tools } from '$lib/registry';
	import { searchTools } from '$lib/search';
	import type { Category } from '$lib/types';
	import { ChevronDown } from 'lucide-svelte';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	let query = $state('');
	let collapsed = $state<Record<string, boolean>>({});
	let navEl = $state<HTMLElement>();
	let savedScrollTop = 0;

	beforeNavigate(() => {
		if (navEl) savedScrollTop = navEl.scrollTop;
	});

	afterNavigate(async () => {
		await tick();
		requestAnimationFrame(() => {
			if (navEl) navEl.scrollTop = savedScrollTop;
		});
	});

	let filteredTools = $derived(searchTools(query, tools));
	let grouped = $derived(
		CATEGORY_ORDER.map((cat) => ({
			category: cat,
			info: CATEGORIES[cat],
			tools: filteredTools.filter((t) => t.category === cat)
		})).filter((g) => g.tools.length > 0)
	);

	function toggleCategory(cat: Category) {
		collapsed[cat] = !collapsed[cat];
	}

	function isActive(slug: string): boolean {
		return page.url.pathname === `/tools/${slug}`;
	}
</script>

<!-- Backdrop for mobile -->
{#if open}
	<button
		class="fixed inset-0 z-40 bg-black/30 lg:hidden"
		onclick={() => (open = false)}
		aria-label="Close sidebar"
	></button>
{/if}

<aside
	class="fixed left-0 top-14 z-50 flex h-[calc(100vh-3.5rem)] w-64 flex-col border-r border-[var(--color-border)] bg-[var(--color-bg)] transition-transform duration-200 lg:translate-x-0 {open
		? 'translate-x-0'
		: '-translate-x-full'}"
>
	<div class="p-3">
		<input
			type="text"
			placeholder="Filter tools..."
			bind:value={query}
			class="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-1.5 text-sm outline-none focus:border-[var(--color-accent)]"
		/>
	</div>

	<nav
		bind:this={navEl}
		class="flex-1 overflow-y-auto px-2 pb-4"
	>
		{#each grouped as { category, info, tools: categoryTools }}
			<div class="mb-1">
				<button
					onclick={() => toggleCategory(category)}
					class="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-medium uppercase tracking-wider text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)]"
				>
					<span>{info.label}</span>
					<ChevronDown
						size={14}
						class="transition-transform {collapsed[category] ? '-rotate-90' : ''}"
					/>
				</button>

				{#if !collapsed[category]}
					<ul class="mt-0.5 space-y-0.5">
						{#each categoryTools as tool}
							<li>
								<a
									href="/tools/{tool.slug}"
									onclick={() => (open = false)}
									class="block rounded-md px-3 py-1.5 text-sm {isActive(tool.slug)
										? 'bg-[var(--color-accent)] text-white'
										: 'hover:bg-[var(--color-bg-secondary)]'}"
								>
									{tool.name}
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/each}
	</nav>
</aside>
