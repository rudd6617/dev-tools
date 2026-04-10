<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import TextareaPanel from '$lib/components/ui/TextareaPanel.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let input = $state('');
	let indent = $state('2');
	let error = $state('');

	const indentOptions = [
		{ label: '2 Spaces', value: '2' },
		{ label: '4 Spaces', value: '4' },
		{ label: 'Tab', value: 'tab' },
		{ label: 'Minify', value: 'minify' }
	];

	const output = $derived.by(() => {
		if (!input.trim()) {
			error = '';
			return '';
		}
		try {
			const parsed = JSON.parse(input);
			error = '';
			if (indent === 'minify') return JSON.stringify(parsed);
			const space = indent === 'tab' ? '\t' : Number(indent);
			return JSON.stringify(parsed, null, space);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Invalid JSON';
			return '';
		}
	});
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<ToggleGroup options={indentOptions} bind:value={indent} />
		<TextareaPanel
			inputLabel="JSON Input"
			outputLabel="Formatted Output"
			bind:inputValue={input}
			outputValue={output}
			inputPlaceholder={'Paste JSON here... e.g. {"key": "value"}'}
		/>
		<Alert type="error" message={error} />
	</div>
</ToolPageWrapper>
