<script lang="ts">
	let {
		type = 'error',
		message = ''
	}: {
		type?: 'error' | 'success' | 'info';
		message: string;
	} = $props();

	const colors = {
		error: 'border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200',
		success: 'border-green-300 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200',
		info: 'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200'
	};
</script>

{#if message}
	<div class="rounded-lg border p-3 text-sm {colors[type]}">
		{message}
	</div>
{/if}
