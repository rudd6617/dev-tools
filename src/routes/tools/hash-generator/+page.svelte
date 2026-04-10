<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';

	let input = $state('');
	let hashes = $state<Record<string, string>>({
		MD5: '',
		'SHA-1': '',
		'SHA-256': '',
		'SHA-512': ''
	});

	async function computeHash(algorithm: string, data: string): Promise<string> {
		const encoded = new TextEncoder().encode(data);
		const hashBuffer = await crypto.subtle.digest(algorithm, encoded);
		return Array.from(new Uint8Array(hashBuffer))
			.map((b) => b.toString(16).padStart(2, '0'))
			.join('');
	}

	function md5(input: string): string {
		const bytes = new TextEncoder().encode(input);
		const words: number[] = [];
		for (let i = 0; i < bytes.length; i += 4) {
			words[i >> 2] =
				bytes[i] |
				((bytes[i + 1] || 0) << 8) |
				((bytes[i + 2] || 0) << 16) |
				((bytes[i + 3] || 0) << 24);
		}
		const len = bytes.length;
		words[len >> 2] |= 0x80 << ((len % 4) * 8);
		const totalWords = (((len + 8) >>> 6) + 1) * 16;
		while (words.length < totalWords) words.push(0);
		words[totalWords - 2] = (len * 8) & 0xffffffff;
		words[totalWords - 1] = 0;

		const S = [
			7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20,
			5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
			6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
		];
		const K = Array.from({ length: 64 }, (_, i) =>
			Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000)
		);

		let a0 = 0x67452301,
			b0 = 0xefcdab89,
			c0 = 0x98badcfe,
			d0 = 0x10325476;

		for (let i = 0; i < totalWords; i += 16) {
			let a = a0,
				b = b0,
				c = c0,
				d = d0;
			for (let j = 0; j < 64; j++) {
				let f: number, g: number;
				if (j < 16) {
					f = (b & c) | (~b & d);
					g = j;
				} else if (j < 32) {
					f = (d & b) | (~d & c);
					g = (5 * j + 1) % 16;
				} else if (j < 48) {
					f = b ^ c ^ d;
					g = (3 * j + 5) % 16;
				} else {
					f = c ^ (b | ~d);
					g = (7 * j) % 16;
				}
				const temp = d;
				d = c;
				c = b;
				const sum = (a + f + K[j] + (words[i + g] || 0)) | 0;
				const rotated = (sum << S[j]) | (sum >>> (32 - S[j]));
				b = (b + rotated) | 0;
				a = temp;
			}
			a0 = (a0 + a) | 0;
			b0 = (b0 + b) | 0;
			c0 = (c0 + c) | 0;
			d0 = (d0 + d) | 0;
		}

		function toHex(n: number) {
			return Array.from({ length: 4 }, (_, i) =>
				((n >>> (i * 8)) & 0xff).toString(16).padStart(2, '0')
			).join('');
		}
		return toHex(a0) + toHex(b0) + toHex(c0) + toHex(d0);
	}

	$effect(() => {
		if (!input) {
			hashes = { MD5: '', 'SHA-1': '', 'SHA-256': '', 'SHA-512': '' };
			return;
		}

		hashes.MD5 = md5(input);

		Promise.all([
			computeHash('SHA-1', input),
			computeHash('SHA-256', input),
			computeHash('SHA-512', input)
		]).then(([sha1, sha256, sha512]) => {
			hashes['SHA-1'] = sha1;
			hashes['SHA-256'] = sha256;
			hashes['SHA-512'] = sha512;
		});
	});
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<div class="flex flex-col gap-1.5">
			<label for="hash-input" class="text-sm font-medium">Input</label>
			<textarea
				id="hash-input"
				bind:value={input}
				placeholder="Enter text to hash..."
				class="min-h-[120px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none focus:border-[var(--color-accent)]"
				spellcheck="false"
			></textarea>
		</div>

		<div class="space-y-3">
			{#each Object.entries(hashes) as [algo, hash]}
				<div class="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3">
					<div class="mb-1.5 flex items-center justify-between">
						<span class="text-sm font-medium">{algo}</span>
						{#if hash}
							<CopyButton text={hash} />
						{/if}
					</div>
					<code class="block break-all font-mono text-sm text-[var(--color-text-secondary)]">
						{hash || '—'}
					</code>
				</div>
			{/each}
		</div>
	</div>
</ToolPageWrapper>
