<script lang="ts">
	import '../app.css';
	import { browser } from '$app/environment';
	import Header from '$lib/components/layout/Header.svelte';
	import Sidebar from '$lib/components/layout/Sidebar.svelte';
	import CommandPalette from '$lib/components/layout/CommandPalette.svelte';

	let { children } = $props();

	let sidebarOpen = $state(false);
	let commandPaletteOpen = $state(false);
	let dark = $state(browser ? localStorage.getItem('theme') === 'dark' || (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches) : false);

	$effect(() => {
		if (browser) {
			document.documentElement.classList.toggle('dark', dark);
			localStorage.setItem('theme', dark ? 'dark' : 'light');
		}
	});
</script>

<svelte:head>
	<title>DevTool</title>
</svelte:head>

<div class="flex min-h-screen flex-col">
	<Header
		onToggleSidebar={() => (sidebarOpen = !sidebarOpen)}
		onOpenCommandPalette={() => (commandPaletteOpen = true)}
		bind:dark
	/>

	<div class="flex flex-1">
		<Sidebar bind:open={sidebarOpen} />

		<main class="flex-1 lg:ml-64">
			<div class="mx-auto max-w-4xl p-6">
				{@render children()}
			</div>
		</main>
	</div>
</div>

<CommandPalette bind:open={commandPaletteOpen} />
