<script lang="ts">
    import {
        createGameDialogIsVisible,
        gameConfig,
        guessesAreExhausted,
        guessIsCorrect,
        postGameDialogIsVisible,
    } from "../stores";

    const handleNewGameClick = () => {
        $createGameDialogIsVisible = true;
    };

    const handleViewResultsClick = () => {
        $postGameDialogIsVisible = true;
    };
</script>

<nav>
    <button
        class={[
            'link-button',
            { 'a-winner-is-you': !$createGameDialogIsVisible && $gameConfig === null },
        ]}
        onclick={handleNewGameClick}
    >
        New Game
    </button>
    {#if $guessesAreExhausted || $guessIsCorrect}
        <span class="spacer">|</span>
        <button class="link-button" onclick={handleViewResultsClick}>
            View Results
        </button>
    {/if}
</nav>

<style>
    nav {
        display: flex;
        justify-content: center;

        margin-bottom: 8px;
    }

    nav button {
        white-space: nowrap;
    }

    nav button.a-winner-is-you {
        text-decoration: none;
    }

    .spacer {
        margin: 0 4px;
    }
</style>
