<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';

	const codes = [
		{ code: 100, name: 'Continue', desc: 'Server received request headers, client should proceed to send body', category: '1xx Informational' },
		{ code: 101, name: 'Switching Protocols', desc: 'Server is switching protocols as requested by client', category: '1xx Informational' },
		{ code: 103, name: 'Early Hints', desc: 'Allows preloading resources while server prepares response', category: '1xx Informational' },
		{ code: 200, name: 'OK', desc: 'Request succeeded', category: '2xx Success' },
		{ code: 201, name: 'Created', desc: 'Request succeeded and a new resource was created', category: '2xx Success' },
		{ code: 202, name: 'Accepted', desc: 'Request accepted but not yet processed', category: '2xx Success' },
		{ code: 204, name: 'No Content', desc: 'Request succeeded with no response body', category: '2xx Success' },
		{ code: 206, name: 'Partial Content', desc: 'Server is delivering only part of the resource due to range header', category: '2xx Success' },
		{ code: 301, name: 'Moved Permanently', desc: 'Resource has been permanently moved to a new URL', category: '3xx Redirection' },
		{ code: 302, name: 'Found', desc: 'Resource temporarily resides at a different URL', category: '3xx Redirection' },
		{ code: 303, name: 'See Other', desc: 'Response can be found at another URL using GET', category: '3xx Redirection' },
		{ code: 304, name: 'Not Modified', desc: 'Resource has not been modified since last request', category: '3xx Redirection' },
		{ code: 307, name: 'Temporary Redirect', desc: 'Request should be repeated with another URL, preserving method', category: '3xx Redirection' },
		{ code: 308, name: 'Permanent Redirect', desc: 'Resource permanently moved, preserving request method', category: '3xx Redirection' },
		{ code: 400, name: 'Bad Request', desc: 'Server cannot process the request due to client error', category: '4xx Client Error' },
		{ code: 401, name: 'Unauthorized', desc: 'Authentication is required and has failed or not been provided', category: '4xx Client Error' },
		{ code: 403, name: 'Forbidden', desc: 'Server understood the request but refuses to authorize it', category: '4xx Client Error' },
		{ code: 404, name: 'Not Found', desc: 'Requested resource could not be found', category: '4xx Client Error' },
		{ code: 405, name: 'Method Not Allowed', desc: 'Request method is not supported for the target resource', category: '4xx Client Error' },
		{ code: 408, name: 'Request Timeout', desc: 'Server timed out waiting for the request', category: '4xx Client Error' },
		{ code: 409, name: 'Conflict', desc: 'Request conflicts with the current state of the resource', category: '4xx Client Error' },
		{ code: 410, name: 'Gone', desc: 'Resource is no longer available and will not be available again', category: '4xx Client Error' },
		{ code: 413, name: 'Payload Too Large', desc: 'Request entity is larger than server is willing to process', category: '4xx Client Error' },
		{ code: 415, name: 'Unsupported Media Type', desc: 'Media format of the request is not supported', category: '4xx Client Error' },
		{ code: 422, name: 'Unprocessable Entity', desc: 'Request is well-formed but semantically incorrect', category: '4xx Client Error' },
		{ code: 429, name: 'Too Many Requests', desc: 'Client has sent too many requests in a given time period', category: '4xx Client Error' },
		{ code: 500, name: 'Internal Server Error', desc: 'Server encountered an unexpected condition', category: '5xx Server Error' },
		{ code: 502, name: 'Bad Gateway', desc: 'Server received an invalid response from upstream server', category: '5xx Server Error' },
		{ code: 503, name: 'Service Unavailable', desc: 'Server is temporarily unable to handle the request', category: '5xx Server Error' },
		{ code: 504, name: 'Gateway Timeout', desc: 'Server did not receive a timely response from upstream server', category: '5xx Server Error' }
	];

	const categories = ['1xx Informational', '2xx Success', '3xx Redirection', '4xx Client Error', '5xx Server Error'];

	const categoryColors: Record<string, string> = {
		'1xx Informational': 'text-blue-500',
		'2xx Success': 'text-green-500',
		'3xx Redirection': 'text-yellow-500',
		'4xx Client Error': 'text-orange-500',
		'5xx Server Error': 'text-red-500'
	};

	let search = $state('');

	const filtered = $derived(
		search.trim()
			? codes.filter(
					(c) =>
						c.code.toString().includes(search.trim()) ||
						c.name.toLowerCase().includes(search.trim().toLowerCase()) ||
						c.desc.toLowerCase().includes(search.trim().toLowerCase())
				)
			: codes
	);

	const grouped = $derived(
		categories
			.map((cat) => ({ category: cat, items: filtered.filter((c) => c.category === cat) }))
			.filter((g) => g.items.length > 0)
	);
</script>

<ToolPageWrapper>
	<div class="space-y-6">
		<input
			type="text"
			bind:value={search}
			placeholder="Search by code, name, or description..."
			class="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
		/>

		{#each grouped as group}
			<div>
				<h2 class="mb-3 text-sm font-bold {categoryColors[group.category]}">{group.category}</h2>
				<div class="space-y-1">
					{#each group.items as item}
						<div class="flex items-baseline gap-3 rounded-md px-3 py-2 hover:bg-[var(--color-bg-secondary)]">
							<code class="shrink-0 font-mono text-sm font-bold {categoryColors[group.category]}">{item.code}</code>
							<span class="shrink-0 text-sm font-medium">{item.name}</span>
							<span class="text-sm text-[var(--color-text-secondary)]">{item.desc}</span>
						</div>
					{/each}
				</div>
			</div>
		{/each}

		{#if grouped.length === 0}
			<p class="py-8 text-center text-sm text-[var(--color-text-secondary)]">No matching status codes found.</p>
		{/if}
	</div>
</ToolPageWrapper>
