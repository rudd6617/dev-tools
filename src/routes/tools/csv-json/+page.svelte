<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import TextareaPanel from '$lib/components/ui/TextareaPanel.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import Alert from '$lib/components/ui/Alert.svelte';

	let mode = $state('csv-to-json');
	let inputValue = $state('');
	let error = $state('');

	const options = [
		{ label: 'CSV \u2192 JSON', value: 'csv-to-json' },
		{ label: 'JSON \u2192 CSV', value: 'json-to-csv' }
	];

	function parseCSV(text: string): string[][] {
		const rows: string[][] = [];
		let row: string[] = [];
		let field = '';
		let inQuotes = false;

		for (let i = 0; i < text.length; i++) {
			const ch = text[i];
			const next = text[i + 1];

			if (inQuotes) {
				if (ch === '"' && next === '"') {
					field += '"';
					i++;
				} else if (ch === '"') {
					inQuotes = false;
				} else {
					field += ch;
				}
			} else {
				if (ch === '"') {
					inQuotes = true;
				} else if (ch === ',') {
					row.push(field);
					field = '';
				} else if (ch === '\r' && next === '\n') {
					row.push(field);
					field = '';
					rows.push(row);
					row = [];
					i++;
				} else if (ch === '\n') {
					row.push(field);
					field = '';
					rows.push(row);
					row = [];
				} else {
					field += ch;
				}
			}
		}

		if (field || row.length > 0) {
			row.push(field);
			rows.push(row);
		}

		return rows;
	}

	function csvToJson(text: string): string {
		const rows = parseCSV(text);
		if (rows.length < 2) throw new Error('CSV must have at least a header row and one data row');

		const headers = rows[0];
		const result = rows.slice(1).map((row) => {
			const obj: Record<string, string> = {};
			headers.forEach((h, i) => {
				obj[h.trim()] = (row[i] ?? '').trim();
			});
			return obj;
		});

		return JSON.stringify(result, null, 2);
	}

	function escapeCSVField(value: string): string {
		if (value.includes(',') || value.includes('"') || value.includes('\n')) {
			return '"' + value.replace(/"/g, '""') + '"';
		}
		return value;
	}

	function jsonToCsv(text: string): string {
		const data = JSON.parse(text);
		if (!Array.isArray(data) || data.length === 0) {
			throw new Error('JSON must be a non-empty array of objects');
		}

		const headers = Object.keys(data[0]);
		const lines = [headers.map(escapeCSVField).join(',')];

		for (const item of data) {
			const row = headers.map((h) => escapeCSVField(String(item[h] ?? '')));
			lines.push(row.join(','));
		}

		return lines.join('\n');
	}

	const outputValue = $derived.by(() => {
		error = '';
		if (!inputValue.trim()) return '';
		try {
			return mode === 'csv-to-json' ? csvToJson(inputValue) : jsonToCsv(inputValue);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Conversion failed';
			return '';
		}
	});

	function handleSwap() {
		const current = outputValue;
		mode = mode === 'csv-to-json' ? 'json-to-csv' : 'csv-to-json';
		inputValue = current;
	}
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<ToggleGroup {options} bind:value={mode} />

		<TextareaPanel
			inputLabel={mode === 'csv-to-json' ? 'CSV' : 'JSON'}
			outputLabel={mode === 'csv-to-json' ? 'JSON' : 'CSV'}
			bind:inputValue
			{outputValue}
			inputPlaceholder={mode === 'csv-to-json' ? 'Paste CSV here...' : 'Paste JSON array here...'}
			outputPlaceholder="Result will appear here..."
			swappable
			onswap={handleSwap}
		/>

		<Alert type="error" message={error} />
	</div>
</ToolPageWrapper>
