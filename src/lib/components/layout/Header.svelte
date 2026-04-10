<script lang="ts">
	import { Menu, Command, Sun, Moon } from 'lucide-svelte';

	let { onToggleSidebar, onOpenCommandPalette, dark = $bindable(false) }: { onToggleSidebar: () => void; onOpenCommandPalette: () => void; dark?: boolean } = $props();
</script>

<header class="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg)] px-4">
	<div class="flex items-center gap-3">
		<button
			onclick={onToggleSidebar}
			class="rounded-md p-1.5 hover:bg-[var(--color-bg-tertiary)] lg:hidden"
			aria-label="Toggle sidebar"
		>
			<Menu size={20} />
		</button>
		<a href="/" class="text-lg font-semibold tracking-tight">DevTool</a>
	</div>

	<div class="flex items-center gap-2">
		<button
			onclick={onOpenCommandPalette}
			class="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)]"
		>
			<Command size={14} />
			<span>Search...</span>
			<kbd class="rounded border border-[var(--color-border)] px-1.5 py-0.5 text-xs">⌘K</kbd>
		</button>

		<button
			onclick={() => (dark = !dark)}
			class="rounded-md p-1.5 hover:bg-[var(--color-bg-tertiary)]"
			aria-label="Toggle dark mode"
		>
			{#if dark}
				<Sun size={18} />
			{:else}
				<Moon size={18} />
			{/if}
		</button>
	</div>
</header>
