<script lang="ts">
    import { fade } from "svelte/transition";

    let email = "";
    let emailError = "";
    let isLoading = false;
    let isSuccess = false;

    function validateEmail(emailStr: string) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(emailStr);
    }

    async function handleResetSubmit() {
        emailError = "";

        if (!email) {
            emailError = "Email is required";
            return;
        } else if (!validateEmail(email)) {
            emailError = "Enter a valid email address";
            return;
        }

        isLoading = true;

        // Simulate network request
        await new Promise((resolve) => setTimeout(resolve, 800));

        isSuccess = true;
        isLoading = false;
    }
</script>

<svelte:head>
    <title>Forgot Password — AcouSense</title>
</svelte:head>

<h2 class="auth-title">Reset Password</h2>
<p class="auth-subtitle">We'll send you a link to reset your password</p>

<div class="form-wrapper">
    {#if isSuccess}
        <div class="auth-banner success" in:fade>
            If this email is registered, a reset link has been sent.
        </div>
        <div class="auth-footer" in:fade={{ delay: 100 }}>
            <a href="/auth/signin" class="auth-link">← Back to Sign In</a>
        </div>
    {:else}
        <form on:submit|preventDefault={handleResetSubmit} in:fade>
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

            <button type="submit" class="auth-btn" disabled={isLoading}>
                {#if isLoading}
                    <span
                        style="display:inline-block; animation: spin 1s linear infinite;"
                        >↻</span
                    > Sending...
                {:else}
                    Send Reset Link
                {/if}
            </button>

            <div class="auth-footer">
                <a href="/auth/signin" class="auth-link">Back to Sign In</a>
            </div>
        </form>
    {/if}
</div>

<style>
    @keyframes spin {
        100% {
            transform: rotate(360deg);
        }
    }
    .form-wrapper {
        min-height: 200px;
        display: flex;
        flex-direction: column;
        justify-content: center;
    }
</style>
