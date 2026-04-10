<script lang="ts">
	import CopyButton from './CopyButton.svelte';

	let {
		inputLabel = 'Input',
		outputLabel = 'Output',
		inputValue = $bindable(''),
		outputValue = '',
		inputPlaceholder = '',
		outputPlaceholder = '',
		outputReadonly = true,
		swappable = false,
		onswap
	}: {
		inputLabel?: string;
		outputLabel?: string;
		inputValue?: string;
		outputValue?: string;
		inputPlaceholder?: string;
		outputPlaceholder?: string;
		outputReadonly?: boolean;
		swappable?: boolean;
		onswap?: () => void;
	} = $props();
</script>

<div class="grid gap-4 md:grid-cols-2">
	<div class="flex flex-col gap-1.5">
		<div class="flex items-center justify-between">
			<label class="text-sm font-medium">{inputLabel}</label>
			{#if swappable && onswap}
				<button
					onclick={onswap}
					class="rounded-md border border-[var(--color-border)] px-2 py-0.5 text-xs hover:bg-[var(--color-bg-secondary)]"
				>
					⇄ Swap
				</button>
			{/if}
		</div>
		<textarea
			bind:value={inputValue}
			placeholder={inputPlaceholder}
			class="min-h-[200px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
			spellcheck="false"
		></textarea>
	</div>

	<div class="flex flex-col gap-1.5">
		<div class="flex items-center justify-between">
			<label class="text-sm font-medium">{outputLabel}</label>
			<CopyButton text={outputValue} />
		</div>
		<textarea
			value={outputValue}
			placeholder={outputPlaceholder}
			readonly={outputReadonly}
			class="min-h-[200px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none {outputReadonly
				? 'cursor-default'
				: 'focus:border-[var(--color-accent)]'}"
			spellcheck="false"
		></textarea>
	</div>
</div>
