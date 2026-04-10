<script lang="ts">
	import yaml from 'js-yaml';
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import TextareaPanel from '$lib/components/ui/TextareaPanel.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let mode = $state('yaml-to-json');
	let inputValue = $state('');
	let error = $state('');

	const options = [
		{ label: 'YAML \u2192 JSON', value: 'yaml-to-json' },
		{ label: 'JSON \u2192 YAML', value: 'json-to-yaml' }
	];

	const outputValue = $derived.by(() => {
		error = '';
		if (!inputValue.trim()) return '';
		try {
			if (mode === 'yaml-to-json') {
				const parsed = yaml.load(inputValue);
				return JSON.stringify(parsed, null, 2);
			} else {
				const parsed = JSON.parse(inputValue);
				return yaml.dump(parsed, { indent: 2, lineWidth: -1 });
			}
		} catch (e) {
			error = e instanceof Error ? e.message : 'Conversion failed';
			return '';
		}
	});

	function handleSwap() {
		const current = outputValue;
		mode = mode === 'yaml-to-json' ? 'json-to-yaml' : 'yaml-to-json';
		inputValue = current;
	}
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<ToggleGroup {options} bind:value={mode} />

		<TextareaPanel
			inputLabel={mode === 'yaml-to-json' ? 'YAML' : 'JSON'}
			outputLabel={mode === 'yaml-to-json' ? 'JSON' : 'YAML'}
			bind:inputValue
			{outputValue}
			inputPlaceholder={mode === 'yaml-to-json' ? 'Paste YAML here...' : 'Paste JSON here...'}
			outputPlaceholder="Result will appear here..."
			swappable
			onswap={handleSwap}
		/>

		<Alert type="error" message={error} />
	</div>
</ToolPageWrapper>
