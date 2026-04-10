<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';

	const charSets = {
		uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
		lowercase: 'abcdefghijklmnopqrstuvwxyz',
		digits: '0123456789',
		symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
	};

	let length = $state(16);
	let options = $state({
		uppercase: true,
		lowercase: true,
		digits: true,
		symbols: true
	});
	let password = $state('');

	function generate() {
		const pool = Object.entries(options)
			.filter(([, enabled]) => enabled)
			.map(([key]) => charSets[key as keyof typeof charSets])
			.join('');

		if (!pool) {
			password = '';
			return;
		}

		const array = new Uint32Array(length);
		crypto.getRandomValues(array);
		password = Array.from(array, (n) => pool[n % pool.length]).join('');
	}

	const strength = $derived.by(() => {
		if (!password) return { label: '', color: '', width: '0%' };
		const poolSize = Object.entries(options).filter(([, v]) => v).reduce(
			(sum, [key]) => sum + charSets[key as keyof typeof charSets].length,
			0
		);
		const entropy = Math.log2(poolSize) * password.length;

		if (entropy < 40) return { label: 'Weak', color: 'bg-red-500', width: '25%' };
		if (entropy < 60) return { label: 'Medium', color: 'bg-yellow-500', width: '50%' };
		if (entropy < 80) return { label: 'Strong', color: 'bg-green-500', width: '75%' };
		return { label: 'Very Strong', color: 'bg-emerald-500', width: '100%' };
	});

	// Auto-generate on option change
	$effect(() => {
		// Touch reactive deps
		void length;
		void options.uppercase;
		void options.lowercase;
		void options.digits;
		void options.symbols;
		generate();
	});
</script>

<ToolPageWrapper>
	<div class="space-y-6">
		<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4">
			<div class="flex items-center justify-between gap-2">
				<code class="flex-1 break-all font-mono text-xl font-bold">{password || '—'}</code>
				<CopyButton text={password} />
			</div>

			{#if password}
				<div class="mt-3">
					<div class="flex items-center justify-between text-xs">
						<span>Strength</span>
						<span class="font-medium">{strength.label}</span>
					</div>
					<div class="mt-1 h-2 w-full overflow-hidden rounded-full bg-[var(--color-bg-tertiary)]">
						<div
							class="h-full rounded-full transition-all {strength.color}"
							style="width: {strength.width}"
						></div>
					</div>
				</div>
			{/if}
		</div>

		<div class="space-y-4">
			<div>
				<div class="flex items-center justify-between text-sm">
					<label for="pw-length">Length</label>
					<span class="font-mono font-medium">{length}</span>
				</div>
				<input
					id="pw-length"
					type="range"
					min="8"
					max="128"
					bind:value={length}
					class="mt-1 w-full accent-[var(--color-accent)]"
				/>
			</div>

			<div class="grid grid-cols-2 gap-3">
				{#each Object.keys(options) as key}
					<label class="flex items-center gap-2 text-sm">
						<input
							type="checkbox"
							bind:checked={options[key as keyof typeof options]}
							class="accent-[var(--color-accent)]"
						/>
						<span class="capitalize">{key}</span>
					</label>
				{/each}
			</div>

			<button
				onclick={generate}
				class="rounded-lg bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
			>
				Generate
			</button>
		</div>
	</div>
</ToolPageWrapper>
