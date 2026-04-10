<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import TextareaPanel from '$lib/components/ui/TextareaPanel.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let mode = $state('encode');
	let input = $state('');
	let error = $state('');

	const modeOptions = [
		{ label: 'Encode', value: 'encode' },
		{ label: 'Decode', value: 'decode' }
	];

	function utf8ToBase64(str: string): string {
		const bytes = new TextEncoder().encode(str);
		let binary = '';
		for (const byte of bytes) {
			binary += String.fromCharCode(byte);
		}
		return btoa(binary);
	}

	function base64ToUtf8(str: string): string {
		const binary = atob(str);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i++) {
			bytes[i] = binary.charCodeAt(i);
		}
		return new TextDecoder().decode(bytes);
	}

	const output = $derived.by(() => {
		if (!input) {
			error = '';
			return '';
		}
		try {
			const result = mode === 'encode' ? utf8ToBase64(input) : base64ToUtf8(input);
			error = '';
			return result;
		} catch {
			error = mode === 'encode' ? 'Failed to encode input.' : 'Invalid Base64 string.';
			return '';
		}
	});

	function handleSwap() {
		const prev = output;
		mode = mode === 'encode' ? 'decode' : 'encode';
		input = prev;
	}
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<ToggleGroup options={modeOptions} bind:value={mode} />
		<TextareaPanel
			inputLabel={mode === 'encode' ? 'Plain Text' : 'Base64'}
			outputLabel={mode === 'encode' ? 'Base64' : 'Plain Text'}
			bind:inputValue={input}
			outputValue={output}
			inputPlaceholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter Base64 to decode...'}
			swappable
			onswap={handleSwap}
		/>
		<Alert type="error" message={error} />
	</div>
</ToolPageWrapper>
