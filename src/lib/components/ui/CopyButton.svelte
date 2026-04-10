<script lang="ts">
	import { Check, Copy } from 'lucide-svelte';
	import { copyToClipboard } from '$lib/utils/clipboard';

	let { text = '' }: { text: string } = $props();

	let copied = $state(false);

	async function handleCopy() {
		const ok = await copyToClipboard(text);
		if (ok) {
			copied = true;
			setTimeout(() => (copied = false), 1500);
		}
	}
</script>

<button
	onclick={handleCopy}
	class="inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] px-2 py-1 text-xs hover:bg-[var(--color-bg-secondary)]"
	title="Copy"
>
	{#if copied}
		<Check size={14} class="text-green-500" />
		<span>Copied</span>
	{:else}
		<Copy size={14} />
		<span>Copy</span>
	{/if}
</button>
