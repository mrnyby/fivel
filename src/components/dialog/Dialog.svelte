<script lang="ts">
    import type { Snippet } from "svelte";
    import type { Writable } from "svelte/store";
    import { fade } from "svelte/transition";

    import { FADE_PARAMS } from "../../constants";

    let {
        isVisibleStore,
        title,
        titleClass = "",
        children,
    }: {
        isVisibleStore: Writable<boolean>,
        title: string,
        titleClass?: string,
        children: Snippet,
    } = $props();

    const handleClick = () => {
        $isVisibleStore = false;
    };
</script>

{#if $isVisibleStore}
    <!-- svelte-ignore a11y_interactive_supports_focus -->
    <div
        onclick={handleClick}
        onkeypress={handleClick}
        in:fade={FADE_PARAMS}
        out:fade={FADE_PARAMS}
        class="scrim"
        role="dialog"
    >
        <dialog onclick={(event) => event.stopPropagation()} onkeypress={(event) => event.stopPropagation()} open>
            <button onclick={handleClick}>
                <span class="material-icons">close</span>
            </button>
            <h1 class={titleClass}>{title}</h1>
            {@render children()}
        </dialog>
    </div>
{/if}

<style>
    button {
        background: none;

        position: absolute;
        top: 0;
        right: -8px;
    }

    dialog {
        display: flex;
        flex-direction: column;

        position: absolute;
        top: 30%;
    }

    .scrim {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;

        background: rgba(0, 0, 0, 0.4);
    }

    @media (prefers-color-scheme: dark) {
        .scrim {
            background: rgba(0, 0, 0, 0.7);
        }
    }
</style>
