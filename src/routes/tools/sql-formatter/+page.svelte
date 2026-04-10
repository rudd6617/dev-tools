<script lang="ts">
	import { format } from 'sql-formatter';
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import TextareaPanel from '$lib/components/ui/TextareaPanel.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let inputValue = $state('');
	let dialect = $state('sql');
	let indent = $state('2');
	let uppercase = $state('yes');
	let error = $state('');

	const dialectOptions = [
		{ label: 'Standard', value: 'sql' },
		{ label: 'MySQL', value: 'mysql' },
		{ label: 'PostgreSQL', value: 'postgresql' },
		{ label: 'SQLite', value: 'sqlite' }
	];

	const indentOptions = [
		{ label: '2 spaces', value: '2' },
		{ label: '4 spaces', value: '4' }
	];

	const uppercaseOptions = [
		{ label: 'UPPERCASE', value: 'yes' },
		{ label: 'lowercase', value: 'no' }
	];

	const outputValue = $derived.by(() => {
		error = '';
		if (!inputValue.trim()) return '';
		try {
			return format(inputValue, {
				language: dialect as 'sql' | 'mysql' | 'postgresql' | 'sqlite',
				tabWidth: Number(indent),
				keywordCase: uppercase === 'yes' ? 'upper' : 'lower'
			});
		} catch (e) {
			error = e instanceof Error ? e.message : 'Formatting failed';
			return '';
		}
	});
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-wrap items-center gap-4">
			<div class="space-y-1">
				<label class="text-xs font-medium text-[var(--color-text-secondary)]">Dialect</label>
				<ToggleGroup options={dialectOptions} bind:value={dialect} />
			</div>
			<div class="space-y-1">
				<label class="text-xs font-medium text-[var(--color-text-secondary)]">Indent</label>
				<ToggleGroup options={indentOptions} bind:value={indent} />
			</div>
			<div class="space-y-1">
				<label class="text-xs font-medium text-[var(--color-text-secondary)]">Keywords</label>
				<ToggleGroup options={uppercaseOptions} bind:value={uppercase} />
			</div>
		</div>

		<TextareaPanel
			inputLabel="SQL Input"
			outputLabel="Formatted SQL"
			bind:inputValue
			{outputValue}
			inputPlaceholder="Paste SQL here..."
			outputPlaceholder="Formatted SQL will appear here..."
		/>

		<Alert type="error" message={error} />
	</div>
</ToolPageWrapper>
