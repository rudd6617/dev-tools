<script lang="ts">
	import ToolPageWrapper from '$lib/components/tool/ToolPageWrapper.svelte';
	import CopyButton from '$lib/components/ui/CopyButton.svelte';

	const templates: Record<string, string> = {
		'Node.js': `node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.pnpm-debug.log*
dist/
.env
.env.local
.env.*.local`,
		Python: `__pycache__/
*.py[cod]
*$py.class
*.so
.Python
env/
venv/
.venv/
*.egg-info/
dist/
build/
.eggs/`,
		Java: `*.class
*.jar
*.war
*.ear
target/
.gradle/
build/
.idea/
*.iml`,
		Go: `*.exe
*.exe~
*.dll
*.so
*.dylib
*.test
*.out
vendor/`,
		Rust: `target/
Cargo.lock
**/*.rs.bk`,
		Ruby: `*.gem
*.rbc
.bundle/
vendor/bundle
log/
tmp/
.byebug_history`,
		Swift: `.build/
Packages/
xcuserdata/
*.xcscmblueprint
*.xccheckout
DerivedData/`,
		Kotlin: `*.class
*.jar
*.war
.gradle/
build/
.idea/
*.iml
local.properties`,
		'C/C++': `*.o
*.obj
*.so
*.dylib
*.dll
*.a
*.lib
*.exe
*.out
build/
cmake-build-*/`,
		'.NET': `bin/
obj/
*.user
*.suo
*.cache
*.dll
packages/
*.nupkg`,
		React: `node_modules/
build/
.env.local
.env.development.local
.env.test.local
.env.production.local
npm-debug.log*`,
		Vue: `node_modules/
dist/
.env.local
*.local
.DS_Store`,
		Angular: `node_modules/
dist/
tmp/
.angular/
.env
e2e/*.js
e2e/*.map`,
		macOS: `.DS_Store
.AppleDouble
.LSOverride
._*
.Spotlight-V100
.Trashes`,
		Windows: `Thumbs.db
ehthumbs.db
Desktop.ini
$RECYCLE.BIN/
*.lnk`,
		Linux: `*~
.fuse_hidden*
.nfs*
.Trash-*`,
		JetBrains: `.idea/
*.iml
*.iws
*.ipr
out/
.idea_modules/`,
		'VS Code': `.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace`,
		Vim: `*.swp
*.swo
*~
tags
.netrwhist`
	};

	const templateNames = Object.keys(templates);
	let selected = $state<Set<string>>(new Set());
	let search = $state('');

	const filtered = $derived(
		templateNames.filter((name) => name.toLowerCase().includes(search.toLowerCase()))
	);

	const output = $derived.by(() => {
		const parts: string[] = [];
		for (const name of templateNames) {
			if (selected.has(name)) {
				parts.push(`# ${name}\n${templates[name]}`);
			}
		}
		return parts.join('\n\n');
	});

	function toggle(name: string) {
		const next = new Set(selected);
		if (next.has(name)) next.delete(name);
		else next.add(name);
		selected = next;
	}
</script>

<ToolPageWrapper>
	<div class="space-y-4">
		<input
			type="text"
			bind:value={search}
			placeholder="Search templates..."
			class="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)]"
		/>

		<div class="flex flex-wrap gap-2">
			{#each filtered as name}
				<button
					onclick={() => toggle(name)}
					class="rounded-lg border px-3 py-1.5 text-sm {selected.has(name)
						? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-white'
						: 'border-[var(--color-border)] hover:bg-[var(--color-bg-secondary)]'}"
				>
					{name}
				</button>
			{/each}
		</div>

		{#if output}
			<div class="flex flex-col gap-1.5">
				<div class="flex items-center justify-between">
					<label class="text-sm font-medium">Generated .gitignore</label>
					<CopyButton text={output} />
				</div>
				<textarea
					value={output}
					readonly
					class="min-h-[300px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-secondary)] p-3 font-mono text-sm outline-none cursor-default"
					spellcheck="false"
				></textarea>
			</div>
		{/if}
	</div>
</ToolPageWrapper>
