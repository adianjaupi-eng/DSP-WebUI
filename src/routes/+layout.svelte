<script lang="ts">
	import "../app.css";
	import Nav from "$lib/components/Nav.svelte";
	import { onMount } from "svelte";
	import { connect, disconnect } from "$lib/stores/websocket";
	import { theme } from "$lib/stores/settings";
	import { authUser } from "$lib/stores/auth";
	import { browser } from "$app/environment";
	import { page } from "$app/stores";
	import { goto } from "$app/navigation";

	onMount(() => {
		// Only connect WS if we are authenticated
		if ($authUser && !$page.url.pathname.startsWith("/auth")) {
			connect();
		}
		return () => disconnect();
	});

	$: if (browser) {
		document.documentElement.setAttribute("data-theme", $theme);
	}

	$: if (browser) {
		if ($page.url.pathname.startsWith("/auth")) {
			if ($authUser) goto("/", { replaceState: true });
		} else {
			if (!$authUser) goto("/auth/signin", { replaceState: true });
		}
	}
</script>

{#if $page.url.pathname.startsWith("/auth")}
	<slot />
{:else if $authUser}
	<div class="app-layout">
		<Nav />
		<main class="main-content">
			<slot />
		</main>
	</div>
{/if}

<style>
	.app-layout {
		display: flex;
		min-height: 100vh;
	}

	.main-content {
		margin-left: 220px;
		flex: 1;
		padding: var(--space-xl) var(--space-2xl);
		max-width: 1400px;
	}

	@media (max-width: 768px) {
		.main-content {
			margin-left: 0;
			padding: var(--space-md);
		}
	}
</style>
