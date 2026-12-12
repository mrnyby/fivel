<script lang="ts">
    import { fade } from "svelte/transition";

    import { FADE_PARAMS } from "../constants";
    import { activeCharacterIndex, gameConfig, guesses, guessIsCorrect, nextGuessIndex, gameIsOver } from "../stores";
    import GuessCharacterColor from "../util/GuessCharacterColor";
    import {findPossibleGuesses} from "../util/PossibleGuessSolver";
    import Guess from "../util/Guess";

    const handleCellClick = (event: Event) => {
        const eventElement = event.currentTarget as HTMLElement;

        if (parseInt(eventElement.dataset.guessIndex ?? "") !== $nextGuessIndex) {
            return;
        }

        activeCharacterIndex.set(parseInt(eventElement.dataset.characterIndex ?? ""));
    };

    function showGuesses(guesses: Array<Guess>, index) {
        const found = findPossibleGuesses(guesses.slice(0, index + 1))
        // Only show the specific words if we had a reasonable number. Otherwise we just show a count

        if (found.length > 5) {
            return found.length
        } else {
            return found
        }
    }
</script>

<div class="guess-grid-wrapper">
    <div class="guess-grid">
        {#each $guesses as guess, i}
            {#each guess.characters as character, j}
                <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
                <div
                        on:click={handleCellClick}
                        data-guess-index={i}
                        data-character-index={j}
                        class=guess-cell
                        class:active={
                    $gameConfig !== null
                    && !$guessIsCorrect
                    && $nextGuessIndex === i
                    && $activeCharacterIndex === j
                }
                        class:invalid={!guess.isValid}
                        class:submitted={guess.isSubmitted}
                        class:green={character.color === GuessCharacterColor.Green}
                        class:yellow={character.color === GuessCharacterColor.Yellow}
                >
                    {#if character.value === ""}
                        {character.value}
                    {:else}
                        <span in:fade={FADE_PARAMS} out:fade={FADE_PARAMS}>{character.value}</span>
                    {/if}
                </div>
            {/each}
        {/each}
    </div>

    <div class="possible-guesses-column">
        {#if $gameIsOver}
            {#each $guesses as guess, i}
                <div class="possible-guesses-cell">
                    {#if guess.isSubmitted && !guess.isCorrect()}
                        {showGuesses($guesses, i)}
                    {/if}
                </div>
            {/each}
        {/if}
    </div>
</div>

<style>
    .active {
        border-color: var(--color-dark-gray) !important;
    }

    @media (prefers-color-scheme: dark) {
        .active {
            border-color: var(--color-darker-gray);
        }
    }

    .guess-grid {
        margin-bottom: 8px;
    }

    .guess-grid-wrapper {
        display: flex;
        position: relative;
    }

    /* Matches .guess-grid but isn't in the grid itself since it's pretty different from the letters */
    .possible-guesses-cell {
        height: 64px;
        margin-bottom: 4px;
    }

    /* Absolutely positioned so that way the main grid stays centered on the page. TODO This doesn't work well on mobile at all... */
    .possible-guesses-column {
        position: absolute;
        left: 100%;
    }

    .invalid {
        border-color: var(--color-red);
    }
</style>
