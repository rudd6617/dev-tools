<script lang="ts">
	import { goto } from '$app/navigation';
	import { tools } from '$lib/registry';
	import { searchTools } from '$lib/search';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	let query = $state('');
	let selectedIndex = $state(0);

	let results = $derived(searchTools(query, tools));

	$effect(() => {
		// Reset selection when results change
		void results;
		selectedIndex = 0;
	});

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			selectedIndex = Math.min(selectedIndex + 1, results.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			selectedIndex = Math.max(selectedIndex - 1, 0);
		} else if (e.key === 'Enter' && results[selectedIndex]) {
			e.preventDefault();
			navigate(results[selectedIndex].slug);
		} else if (e.key === 'Escape') {
			open = false;
		}
	}

	function navigate(slug: string) {
		open = false;
		query = '';
		goto(`/tools/${slug}`);
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
			e.preventDefault();
			open = !open;
		}
	}}
/>

{#if open}
	<div class="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
		<button
			class="absolute inset-0 bg-black/50"
			onclick={() => (open = false)}
			aria-label="Close"
		></button>

		<div
			class="relative w-full max-w-lg rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-2xl"
		>
			<!-- svelte-ignore a11y_autofocus -->
			<input
				type="text"
				placeholder="Search tools..."
				bind:value={query}
				onkeydown={handleKeydown}
				autofocus
				class="w-full rounded-t-xl border-b border-[var(--color-border)] bg-transparent px-4 py-3 text-base outline-none"
			/>

			<ul class="max-h-80 overflow-y-auto p-2">
				{#each results as tool, i}
					<li>
						<button
							onclick={() => navigate(tool.slug)}
							class="flex w-full flex-col rounded-lg px-3 py-2 text-left {i === selectedIndex
								? 'bg-[var(--color-accent)] text-white'
								: 'hover:bg-[var(--color-bg-secondary)]'}"
						>
							<span class="text-sm font-medium">{tool.name}</span>
							<span
								class="text-xs {i === selectedIndex
									? 'text-white/70'
									: 'text-[var(--color-text-secondary)]'}"
							>
								{tool.description}
							</span>
						</button>
					</li>
				{/each}
				{#if results.length === 0}
					<li class="px-3 py-6 text-center text-sm text-[var(--color-text-secondary)]">
						No tools found
					</li>
				{/if}
			</ul>
		</div>
	</div>
{/if}
