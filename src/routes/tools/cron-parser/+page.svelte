<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let expression = $state('* * * * *');
	let error = $state('');

	const presets = [
		{ label: 'Every minute', value: '* * * * *' },
		{ label: 'Every hour', value: '0 * * * *' },
		{ label: 'Daily midnight', value: '0 0 * * *' },
		{ label: 'Every Monday', value: '0 0 * * 1' },
		{ label: 'Monthly 1st', value: '0 0 1 * *' }
	];

	const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
	const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

	function describeField(field: string, name: string, names?: string[]): string {
		if (field === '*') return `every ${name}`;
		if (field.includes('/')) {
			const [, step] = field.split('/');
			return `every ${step} ${name}(s)`;
		}
		if (field.includes(',')) {
			const vals = field.split(',').map((v) => (names ? names[parseInt(v)] ?? v : v));
			return `${name} ${vals.join(', ')}`;
		}
		if (field.includes('-')) {
			const [a, b] = field.split('-');
			const av = names ? names[parseInt(a)] ?? a : a;
			const bv = names ? names[parseInt(b)] ?? b : b;
			return `${name} ${av} through ${bv}`;
		}
		const val = names ? names[parseInt(field)] ?? field : field;
		return `at ${name} ${val}`;
	}

	function fieldMatches(field: string, value: number): boolean {
		if (field === '*') return true;
		if (field.includes('/')) {
			const [base, step] = field.split('/');
			const s = parseInt(step);
			const b = base === '*' ? 0 : parseInt(base);
			return (value - b) % s === 0 && value >= b;
		}
		return field.split(',').some((part) => {
			if (part.includes('-')) {
				const [a, b] = part.split('-').map(Number);
				return value >= a && value <= b;
			}
			return parseInt(part) === value;
		});
	}

	function parseCron(expr: string): { description: string; nextRuns: string[] } | null {
		const parts = expr.trim().split(/\s+/);
		if (parts.length !== 5) return null;

		const [minute, hour, dom, month, dow] = parts;

		const fieldRanges = [
			{ min: 0, max: 59 },
			{ min: 0, max: 23 },
			{ min: 1, max: 31 },
			{ min: 1, max: 12 },
			{ min: 0, max: 7 }
		];

		for (let i = 0; i < 5; i++) {
			const f = parts[i];
			if (f === '*') continue;
			const base = f.replace(/\/\d+$/, '');
			const atoms = base === '*' ? [] : base.split(',');
			for (const atom of atoms) {
				const range = atom.split('-');
				for (const r of range) {
					const n = parseInt(r);
					if (isNaN(n) || n < fieldRanges[i].min || n > fieldRanges[i].max) return null;
				}
			}
		}

		// Build description
		const desc: string[] = [];
		if (minute === '0' && hour === '0' && dom === '*' && month === '*' && dow === '*') {
			desc.push('At midnight every day');
		} else if (minute === '0' && hour === '*' && dom === '*' && month === '*' && dow === '*') {
			desc.push('At minute 0 of every hour');
		} else if (minute === '*' && hour === '*' && dom === '*' && month === '*' && dow === '*') {
			desc.push('Every minute');
		} else {
			desc.push(describeField(minute, 'minute'));
			desc.push(describeField(hour, 'hour'));
			if (dom !== '*') desc.push(describeField(dom, 'day-of-month'));
			if (month !== '*') desc.push(describeField(month, 'month', monthNames));
			if (dow !== '*') desc.push(describeField(dow, 'day-of-week', dayNames));
		}

		// Compute next 5 runs
		const nextRuns: string[] = [];
		const check = new Date();
		check.setSeconds(0, 0);
		check.setMinutes(check.getMinutes() + 1);

		let safety = 0;
		while (nextRuns.length < 5 && safety < 525600) {
			const m = check.getMinutes();
			const h = check.getHours();
			const dm = check.getDate();
			const mo = check.getMonth() + 1;
			const dw = check.getDay();

			if (
				fieldMatches(minute, m) &&
				fieldMatches(hour, h) &&
				fieldMatches(dom, dm) &&
				fieldMatches(month, mo) &&
				(dow === '*' || fieldMatches(dow, dw) || (dow === '7' && dw === 0))
			) {
				nextRuns.push(check.toLocaleString());
			}
			check.setMinutes(check.getMinutes() + 1);
			safety++;
		}

		return { description: desc.join(', '), nextRuns };
	}

	const result = $derived.by(() => {
		if (!expression.trim()) {
			error = '';
			return null;
		}
		const r = parseCron(expression);
		if (!r) {
			error = 'Invalid cron expression. Use 5 fields: minute hour day-of-month month day-of-week';
			return null;
		}
		error = '';
		return r;
	});
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-wrap gap-2">
			{#each presets as preset}
				<button
					onclick={() => (expression = preset.value)}
					class="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs hover:bg-[var(--color-bg-secondary)]"
				>
					{preset.label}
				</button>
			{/each}
		</div>

		<input
			type="text"
			bind:value={expression}
			placeholder="* * * * *"
			class="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
		/>

		<div class="text-xs text-[var(--color-text-secondary)]">
			Format: minute (0-59) hour (0-23) day-of-month (1-31) month (1-12) day-of-week (0-7)
		</div>

		<Alert type="error" message={error} />

		{#if result}
			<div class="space-y-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4">
				<div>
					<div class="mb-1 flex items-center justify-between">
						<span class="text-sm font-medium">Description</span>
						<CopyButton text={result.description} />
					</div>
					<p class="text-sm">{result.description}</p>
				</div>

				<div>
					<span class="text-sm font-medium">Next 5 executions</span>
					<ul class="mt-1 space-y-1">
						{#each result.nextRuns as run}
							<li class="text-sm text-[var(--color-text-secondary)]">{run}</li>
						{/each}
					</ul>
				</div>
			</div>
		{/if}
	</div>
</ToolPageWrapper>
