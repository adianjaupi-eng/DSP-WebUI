<script lang="ts">
	import { page } from "$app/stores";
	import { theme } from "$lib/stores/settings";
	import { authUser } from "$lib/stores/auth";

	const navItems = [
		{ href: "/", label: "Live Monitor", icon: "◉" },
		{ href: "/history", label: "History", icon: "◷" },
		{ href: "/stats", label: "Statistics", icon: "◫" },
		{ href: "/devices", label: "Devices", icon: "⬡" },
		{ href: "/health", label: "Health", icon: "♥" },
		{ href: "/settings", label: "Settings", icon: "⚙" },
	];

	function toggleTheme() {
		$theme = $theme === "dark" ? "light" : "dark";
	}

	function handleSignOut() {
		$authUser = null;
		// goto will be triggered by root layout protection
	}
</script>

<nav class="nav">
	<div class="nav-brand">
		<span class="brand-icon">∿</span>
		<div class="brand-text">
			<span class="brand-name">AcouSense</span>
		</div>
	</div>

	<div class="nav-links">
		{#each navItems as item}
			<a
				href={item.href}
				class="nav-link"
				class:active={$page.url.pathname === item.href ||
					($page.url.pathname.startsWith(item.href) &&
						item.href !== "/")}
			>
				<span class="nav-icon">{item.icon}</span>
				<span class="nav-label">{item.label}</span>
			</a>
		{/each}
	</div>

	<div class="nav-footer">
		<button class="theme-toggle" on:click={toggleTheme}>
			<span class="theme-icon">{$theme === "dark" ? "☼" : "☾"}</span>
			<span class="theme-label"
				>{$theme === "dark" ? "Light Mode" : "Dark Mode"}</span
			>
		</button>
		<button class="sign-out-btn" on:click={handleSignOut}>
			<span class="sign-out-icon">⎋</span>
			<span class="sign-out-label">Sign Out</span>
		</button>
		<span class="version">v1.0.0</span>
	</div>
</nav>

<style>
	.nav {
		position: fixed;
		top: 0;
		left: 0;
		bottom: 0;
		width: 220px;
		background: var(--bg-surface);
		border-right: 1px solid var(--border-subtle);
		display: flex;
		flex-direction: column;
		z-index: 100;
		padding: var(--space-md);
	}

	.nav-brand {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		padding: var(--space-md) var(--space-sm);
		margin-bottom: var(--space-xl);
	}

	.brand-icon {
		font-size: 1.8rem;
		color: var(--accent-amber);
		line-height: 1;
	}

	.brand-text {
		display: flex;
		flex-direction: column;
	}

	.brand-name {
		font-family: var(--font-display);
		font-size: var(--text-lg);
		font-weight: 700;
		color: var(--text-primary);
		letter-spacing: 0.1em;
		line-height: 1.1;
	}

	.nav-links {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.nav-link {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		padding: var(--space-sm) var(--space-md);
		border-radius: var(--radius-md);
		color: var(--text-secondary);
		text-decoration: none;
		font-size: var(--text-sm);
		font-weight: 500;
		transition: all var(--transition-fast);
	}

	.nav-link:hover {
		background: var(--bg-elevated);
		color: var(--text-primary);
	}

	.nav-link.active {
		background: var(--bg-hover);
		color: var(--accent-amber);
	}

	.nav-icon {
		font-size: 1.1rem;
		width: 24px;
		text-align: center;
		line-height: 1;
	}

	.nav-label {
		flex: 1;
	}

	.nav-footer {
		padding: var(--space-md) var(--space-sm);
		text-align: center;
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.theme-toggle {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-sm);
		width: 100%;
		padding: var(--space-sm);
		background: var(--bg-elevated);
		border: 1px solid var(--border-subtle);
		border-radius: var(--radius-md);
		color: var(--text-secondary);
		cursor: pointer;
		transition: all var(--transition-fast);
	}

	.theme-toggle:hover {
		background: var(--bg-hover);
		color: var(--text-primary);
		border-color: var(--border-default);
	}

	.theme-icon {
		font-size: 1.2rem;
		line-height: 1;
	}

	.theme-label {
		font-family: var(--font-body);
		font-size: var(--text-xs);
		font-weight: 500;
	}

	.sign-out-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-sm);
		width: 100%;
		padding: var(--space-xs);
		background: transparent;
		border: none;
		color: var(--text-muted);
		cursor: pointer;
		transition: all var(--transition-fast);
	}

	.sign-out-btn:hover {
		color: var(--zone-red);
	}

	.sign-out-icon {
		font-size: 1.1rem;
		line-height: 1;
	}

	.sign-out-label {
		font-family: var(--font-body);
		font-size: var(--text-xs);
		font-weight: 500;
	}

	.version {
		font-size: var(--text-xs);
		color: var(--text-muted);
		font-family: var(--font-display);
	}
</style>
