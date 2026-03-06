<script lang="ts">
    import { authUser } from "$lib/stores/auth";

    let email = "";
    let password = "";
    let showPassword = false;

    let emailError = "";
    let passwordError = "";
    let formError = "";
    let isLoading = false;

    function validateEmail(emailStr: string) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(emailStr);
    }

    async function handleSignIn() {
        // Reset errors
        emailError = "";
        passwordError = "";
        formError = "";

        // Validate
        let isValid = true;
        if (!email) {
            emailError = "Email is required";
            isValid = false;
        } else if (!validateEmail(email)) {
            emailError = "Enter a valid email address";
            isValid = false;
        }

        if (!password) {
            passwordError = "Password is required";
            isValid = false;
        }

        if (!isValid) return;

        isLoading = true;

        // Simulate network request
        await new Promise((resolve) => setTimeout(resolve, 800));

        if (email === "demo@acousense.com" && password === "demo123") {
            // Success
            $authUser = {
                name: "Demo User",
                email: email,
                org: "AcouSense HQ",
            };
        } else {
            // For the sake of the demo, any valid email signs in unless explicitly checking
            // We'll just let any non-empty password through as simulated auth if it looks decent
            if (password.length >= 8) {
                $authUser = {
                    name: email.split("@")[0],
                    email: email,
                };
            } else {
                formError = "Incorrect email or password";
            }
        }

        isLoading = false;
    }
</script>

<svelte:head>
    <title>Sign In — AcouSense</title>
</svelte:head>

<h2 class="auth-title">Welcome Back</h2>
<p class="auth-subtitle">Sign in to monitor your active spaces</p>

{#if formError}
    <div class="auth-banner error">
        {formError}
    </div>
{/if}

<form on:submit|preventDefault={handleSignIn}>
    <div class="form-group">
        <label class="form-label" for="email">Email Address</label>
        <input
            id="email"
            type="email"
            class="form-input"
            class:error={emailError}
            bind:value={email}
            placeholder="name@example.com"
        />
        {#if emailError}
            <span class="input-error">{emailError}</span>
        {/if}
    </div>

    <div class="form-group">
        <label class="form-label" for="password">Password</label>
        <div class="password-wrapper">
            <input
                id="password"
                type={showPassword ? "text" : "password"}
                class="form-input"
                class:error={passwordError}
                bind:value={password}
                placeholder="••••••••"
            />
            <button
                type="button"
                class="password-toggle"
                on:click={() => (showPassword = !showPassword)}
                aria-label="Toggle password visibility"
            >
                {showPassword ? "👁️‍🗨️" : "👁️"}
            </button>
        </div>
        {#if passwordError}
            <span class="input-error">{passwordError}</span>
        {/if}
    </div>

    <a href="/auth/forgot-password" class="auth-link link-right"
        >Forgot password?</a
    >

    <button type="submit" class="auth-btn" disabled={isLoading}>
        {#if isLoading}
            <span
                style="display:inline-block; animation: spin 1s linear infinite;"
                >↻</span
            > Signing in...
        {:else}
            Sign In
        {/if}
    </button>

    <div class="auth-footer">
        <a href="/auth/register" class="auth-link"
            >Don't have an account? <span style="color: var(--zone-green)"
                >Create one</span
            ></a
        >
    </div>
</form>

<style>
    @keyframes spin {
        100% {
            transform: rotate(360deg);
        }
    }
</style>
