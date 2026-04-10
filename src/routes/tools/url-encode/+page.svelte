<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import TextareaPanel from '$lib/components/ui/TextareaPanel.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let mode = $state('encode');
	let inputValue = $state('');
	let error = $state('');

	const outputValue = $derived.by(() => {
		if (!inputValue) {
			error = '';
			return '';
		}
		try {
			error = '';
			return mode === 'encode'
				? encodeURIComponent(inputValue)
				: decodeURIComponent(inputValue);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Invalid input';
			return '';
		}
	});

	function handleSwap() {
		inputValue = outputValue;
		mode = mode === 'encode' ? 'decode' : 'encode';
	}
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<ToggleGroup
			options={[
				{ label: 'Encode', value: 'encode' },
				{ label: 'Decode', value: 'decode' }
			]}
			bind:value={mode}
		/>

		<TextareaPanel
			inputLabel={mode === 'encode' ? 'Plain Text' : 'Encoded Text'}
			outputLabel={mode === 'encode' ? 'Encoded Text' : 'Plain Text'}
			bind:inputValue
			{outputValue}
			inputPlaceholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter text to decode...'}
			swappable
			onswap={handleSwap}
		/>

		<Alert type="error" message={error} />
	</div>
</ToolPageWrapper>
