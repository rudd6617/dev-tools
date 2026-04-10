<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let token = $state('');
	let error = $state('');

	function decodeBase64Url(str: string): string {
		const padded = str.replace(/-/g, '+').replace(/_/g, '/');
		const pad = padded.length % 4;
		const final = pad ? padded + '='.repeat(4 - pad) : padded;
		return decodeURIComponent(
			atob(final)
				.split('')
				.map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
				.join('')
		);
	}

	const decoded = $derived.by(() => {
		error = '';
		if (!token.trim()) return null;

		const parts = token.trim().split('.');
		if (parts.length !== 3) {
			error = 'Invalid JWT: expected 3 parts separated by dots';
			return null;
		}

		try {
			const header = JSON.parse(decodeBase64Url(parts[0]));
			const payload = JSON.parse(decodeBase64Url(parts[1]));
			return { header, payload, signature: parts[2], parts };
		} catch {
			error = 'Invalid JWT: failed to decode header or payload';
			return null;
		}
	});

	const headerJson = $derived(decoded ? JSON.stringify(decoded.header, null, 2) : '');
	const payloadJson = $derived(decoded ? JSON.stringify(decoded.payload, null, 2) : '');

	const expStatus = $derived.by(() => {
		if (!decoded) return null;
		const exp = decoded.payload.exp;
		if (exp === undefined) return { text: 'No exp claim', color: 'text-[var(--color-text-secondary)]' };
		const now = Math.floor(Date.now() / 1000);
		if (exp < now) {
			const ago = formatDuration(now - exp);
			return { text: `Expired ${ago} ago`, color: 'text-red-500' };
		}
		const remaining = formatDuration(exp - now);
		return { text: `Valid for ${remaining}`, color: 'text-green-500' };
	});

	function formatDuration(seconds: number): string {
		if (seconds < 60) return `${seconds}s`;
		if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
		if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
		return `${Math.floor(seconds / 86400)}d ${Math.floor((seconds % 86400) / 3600)}h`;
	}
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-col gap-1.5">
			<label for="jwt-input" class="text-sm font-medium">JWT Token</label>
			<textarea
				id="jwt-input"
				bind:value={token}
				placeholder="Paste your JWT token here..."
				class="min-h-[100px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
				spellcheck="false"
			></textarea>
		</div>

		{#if decoded}
			<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3">
				<p class="mb-2 text-sm font-medium">Color-coded Token</p>
				<code class="block break-all font-mono text-sm">
					<span class="text-red-400">{decoded.parts[0]}</span>.<span class="text-purple-400">{decoded.parts[1]}</span>.<span class="text-cyan-400">{decoded.signature}</span>
				</code>
			</div>

			{#if expStatus}
				<div class="text-sm font-medium {expStatus.color}">{expStatus.text}</div>
			{/if}

			<div class="grid gap-4 md:grid-cols-2">
				<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3">
					<div class="mb-1.5 flex items-center justify-between">
						<span class="text-sm font-medium text-red-400">Header</span>
						<CopyButton text={headerJson} />
					</div>
					<pre class="overflow-x-auto font-mono text-sm text-[var(--color-text-secondary)]">{headerJson}</pre>
				</div>

				<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3">
					<div class="mb-1.5 flex items-center justify-between">
						<span class="text-sm font-medium text-purple-400">Payload</span>
						<CopyButton text={payloadJson} />
					</div>
					<pre class="overflow-x-auto font-mono text-sm text-[var(--color-text-secondary)]">{payloadJson}</pre>
				</div>
			</div>
		{/if}

		<Alert type="error" message={error} />
	</div>
</ToolPageWrapper>
