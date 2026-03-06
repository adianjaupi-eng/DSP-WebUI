<script lang="ts">
    import { authUser } from "$lib/stores/auth";
    import { fade } from "svelte/transition";

    let name = "";
    let email = "";
    let org = "";
    let password = "";
    let confirmPassword = "";

    let showPassword = false;
    let showConfirm = false;

    let formError = "";
    let nameError = "";
    let emailError = "";
    let passwordError = "";
    let confirmError = "";
    let isLoading = false;

    // Password strength logic
    $: strengthScore = calculateStrength(password);
    $: strengthLabel = ["Weak", "Fair", "Good", "Strong"][
        Math.max(0, strengthScore - 1)
    ];
    $: strengthColor =
        strengthScore === 1
            ? "var(--zone-red)"
            : strengthScore === 2
              ? "#ff6d00"
              : strengthScore === 3
                ? "var(--zone-yellow)"
                : strengthScore === 4
                  ? "var(--zone-green)"
                  : "transparent";

    function validateEmail(emailStr: string) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(emailStr);
    }

    function calculateStrength(pw: string): number {
        if (!pw) return 0;
        let score = 0;
        if (pw.length >= 8) score++;
        if (pw.length >= 12) score++;
        if (/[0-9]/.test(pw)) score++;
        if (/[^A-Za-z0-9]/.test(pw) || /[A-Z]/.test(pw)) score++;
        return Math.min(4, Math.max(1, score));
    }

    async function handleRegister() {
        // Reset
        formError = "";
        nameError = "";
        emailError = "";
        passwordError = "";
        confirmError = "";

        let isValid = true;

        if (!name.trim()) {
            nameError = "Name is required";
            isValid = false;
        }

        if (!email.trim() || !validateEmail(email)) {
            emailError = "Enter a valid email address";
            isValid = false;
        }

        if (password.length < 8) {
            passwordError = "Password must be at least 8 characters";
            isValid = false;
        } else if (!/[0-9]/.test(password)) {
            passwordError = "Include at least one number";
            isValid = false;
        }

        if (password !== confirmPassword) {
            confirmError = "Passwords do not match";
            isValid = false;
        }

        if (!isValid) return;

        isLoading = true;

        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));

        $authUser = {
            name: name.trim(),
            email: email.trim(),
            org: org.trim() || undefined,
        };

        isLoading = false;
    }
</script>

<svelte:head>
    <title>Create Account — AcouSense</title>
</svelte:head>

<h2 class="auth-title">Create Account</h2>
<p class="auth-subtitle">Set up your acoustic monitoring workspace</p>

{#if formError}
    <div class="auth-banner error">
        {formError}
    </div>
{/if}

<form on:submit|preventDefault={handleRegister}>
    <div class="form-group">
        <label class="form-label" for="name">Full Name</label>
        <input
            id="name"
            type="text"
            class="form-input"
            class:error={nameError}
            bind:value={name}
            placeholder="Jane Doe"
        />
        {#if nameError}
            <span class="input-error">{nameError}</span>
        {/if}
    </div>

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
        <label class="form-label" for="org"
            >Space / Organization (Optional)</label
        >
        <input
            id="org"
            type="text"
            class="form-input"
            bind:value={org}
            placeholder="e.g. Westfield Primary School"
        />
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
            >
                {showPassword ? "👁️‍🗨️" : "👁️"}
            </button>
        </div>
        {#if passwordError}
            <span class="input-error">{passwordError}</span>
        {/if}

        <!-- Strength Indicator -->
        {#if password.length > 0}
            <div class="strength-meter" transition:fade={{ duration: 200 }}>
                <div class="strength-segments">
                    {#each [1, 2, 3, 4] as segment}
                        <div
                            class="strength-segment"
                            style="background: {strengthScore >= segment
                                ? strengthColor
                                : 'var(--border-subtle)'}"
                        ></div>
                    {/each}
                </div>
                <span class="strength-label" style="color: {strengthColor}"
                    >{strengthLabel}</span
                >
            </div>
        {/if}
    </div>

    <div class="form-group">
        <label class="form-label" for="confirm">Confirm Password</label>
        <div class="password-wrapper">
            <input
                id="confirm"
                type={showConfirm ? "text" : "password"}
                class="form-input"
                class:error={confirmError}
                class:success={confirmPassword.length > 0 &&
                    password === confirmPassword}
                bind:value={confirmPassword}
                placeholder="••••••••"
            />
            <button
                type="button"
                class="password-toggle"
                on:click={() => (showConfirm = !showConfirm)}
            >
                {showConfirm ? "👁️‍🗨️" : "👁️"}
            </button>
        </div>
        {#if confirmError}
            <span class="input-error">{confirmError}</span>
        {/if}
    </div>

    <button type="submit" class="auth-btn" disabled={isLoading}>
        {#if isLoading}
            <span
                style="display:inline-block; animation: spin 1s linear infinite;"
                >↻</span
            > Creating account...
        {:else}
            Create Account
        {/if}
    </button>

    <div class="auth-footer">
        <a href="/auth/signin" class="auth-link"
            >Already have an account? <span style="color: var(--zone-green)"
                >Sign in</span
            ></a
        >
    </div>
</form>

<style>
    .strength-meter {
        display: flex;
        align-items: center;
        gap: var(--space-md);
        margin-top: var(--space-xs);
    }
    .strength-segments {
        flex: 1;
        display: flex;
        gap: 4px;
        height: 6px;
    }
    .strength-segment {
        flex: 1;
        border-radius: var(--radius-full);
        transition: background 0.3s ease;
    }
    .strength-label {
        font-size: var(--text-xs);
        font-weight: 600;
        font-family: var(--font-body);
        min-width: 40px;
        text-align: right;
    }
    @keyframes spin {
        100% {
            transform: rotate(360deg);
        }
    }
</style>
