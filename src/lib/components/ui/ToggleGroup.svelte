<script lang="ts">
	let {
		options,
		value = $bindable('')
	}: {
		options: { label: string; value: string }[];
		value?: string;
	} = $props();
</script>

<div class="inline-flex rounded-lg border border-[var(--color-border)]">
	{#each options as option, i}
		<button
			onclick={() => (value = option.value)}
			class="px-3 py-1.5 text-sm {value === option.value
				? 'bg-[var(--color-accent)] text-white'
				: 'hover:bg-[var(--color-bg-secondary)]'} {i === 0 ? 'rounded-l-lg' : ''} {i === options.length - 1 ? 'rounded-r-lg' : ''}"
		>
			{option.label}
		</button>
	{/each}
</div>
