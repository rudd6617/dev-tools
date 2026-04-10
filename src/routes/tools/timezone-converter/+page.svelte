<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';

	const timezones = [
		'UTC',
		'America/New_York',
		'America/Chicago',
		'America/Denver',
		'America/Los_Angeles',
		'Europe/London',
		'Europe/Berlin',
		'Europe/Paris',
		'Asia/Tokyo',
		'Asia/Shanghai',
		'Asia/Taipei',
		'Asia/Kolkata',
		'Asia/Seoul',
		'Asia/Singapore',
		'Australia/Sydney',
		'Pacific/Auckland',
		'America/Sao_Paulo',
		'Africa/Cairo'
	];

	function nowLocalISO(): string {
		const d = new Date();
		const offset = d.getTimezoneOffset();
		const local = new Date(d.getTime() - offset * 60000);
		return local.toISOString().slice(0, 16);
	}

	let dateInput = $state(nowLocalISO());
	let sourceTimezone = $state('UTC');
	let targetTimezone = $state('Asia/Taipei');

	function tzLabel(tz: string): string {
		if (tz === 'UTC') return 'UTC';
		return tz.replace(/_/g, ' ');
	}

	function getDateInTimezone(dateStr: string, sourceTz: string): Date | null {
		if (!dateStr) return null;
		try {
			// Create a formatter for the source timezone to find the offset
			const fmt = new Intl.DateTimeFormat('en-US', {
				timeZone: sourceTz,
				year: 'numeric', month: '2-digit', day: '2-digit',
				hour: '2-digit', minute: '2-digit', second: '2-digit',
				hour12: false
			});

			// Parse the input as a local date
			const [datePart, timePart] = dateStr.split('T');
			const [year, month, day] = datePart.split('-').map(Number);
			const [hour, minute] = timePart.split(':').map(Number);

			// Create a date and iteratively find the UTC equivalent
			// Start with a guess
			const guess = new Date(Date.UTC(year, month - 1, day, hour, minute));

			// Format the guess in the source timezone and find the diff
			const parts = fmt.formatToParts(guess);
			const get = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? '0');
			const guessInTz = new Date(Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute')));

			const diff = guess.getTime() - guessInTz.getTime();
			return new Date(guess.getTime() + diff);
		} catch {
			return null;
		}
	}

	function formatInTimezone(date: Date, tz: string, style: string): string {
		try {
			if (style === 'full') {
				return new Intl.DateTimeFormat('en-US', {
					timeZone: tz,
					weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
					hour: '2-digit', minute: '2-digit', second: '2-digit',
					hour12: true, timeZoneName: 'long'
				}).format(date);
			}
			if (style === 'short') {
				return new Intl.DateTimeFormat('en-US', {
					timeZone: tz,
					year: 'numeric', month: '2-digit', day: '2-digit',
					hour: '2-digit', minute: '2-digit',
					hour12: false, timeZoneName: 'short'
				}).format(date);
			}
			if (style === 'iso') {
				return new Intl.DateTimeFormat('sv-SE', {
					timeZone: tz,
					year: 'numeric', month: '2-digit', day: '2-digit',
					hour: '2-digit', minute: '2-digit', second: '2-digit',
					hour12: false
				}).format(date);
			}
			return date.toISOString();
		} catch {
			return 'Invalid';
		}
	}

	const utcDate = $derived(getDateInTimezone(dateInput, sourceTimezone));

	const convertedFormats = $derived.by(() => {
		if (!utcDate) return [];
		return [
			{ label: 'Full', value: formatInTimezone(utcDate, targetTimezone, 'full') },
			{ label: 'Short', value: formatInTimezone(utcDate, targetTimezone, 'short') },
			{ label: 'ISO-like', value: formatInTimezone(utcDate, targetTimezone, 'iso') },
			{ label: 'Unix Timestamp', value: Math.floor(utcDate.getTime() / 1000).toString() }
		];
	});

	const currentTimes = $derived.by(() => {
		const now = new Date();
		return [sourceTimezone, targetTimezone].map((tz) => ({
			tz,
			time: formatInTimezone(now, tz, 'short')
		}));
	});
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="grid gap-4 md:grid-cols-3">
			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium">Date & Time</label>
				<input
					type="datetime-local"
					bind:value={dateInput}
					class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
				/>
			</div>

			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium">Source Timezone</label>
				<select
					bind:value={sourceTimezone}
					class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
				>
					{#each timezones as tz}
						<option value={tz}>{tzLabel(tz)}</option>
					{/each}
				</select>
			</div>

			<div class="flex flex-col gap-1">
				<label class="text-sm font-medium">Target Timezone</label>
				<select
					bind:value={targetTimezone}
					class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
				>
					{#each timezones as tz}
						<option value={tz}>{tzLabel(tz)}</option>
					{/each}
				</select>
			</div>
		</div>

		{#if convertedFormats.length > 0}
			<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4">
				<h3 class="mb-3 text-sm font-medium">Converted Time</h3>
				<div class="space-y-2">
					{#each convertedFormats as fmt}
						<div class="flex items-baseline justify-between gap-4">
							<span class="text-xs text-[var(--color-text-secondary)]">{fmt.label}</span>
							<span class="font-mono text-sm">{fmt.value}</span>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-4">
			<h3 class="mb-3 text-sm font-medium">Current Time</h3>
			<div class="space-y-2">
				{#each currentTimes as ct}
					<div class="flex items-baseline justify-between gap-4">
						<span class="text-xs text-[var(--color-text-secondary)]">{tzLabel(ct.tz)}</span>
						<span class="font-mono text-sm">{ct.time}</span>
					</div>
				{/each}
			</div>
		</div>
	</div>
</ToolPageWrapper>
