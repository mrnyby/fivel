import dictionary from "../dictionary";
import GuessCharacterColor from "./GuessCharacterColor";
import Guess, {WORD_LENGTH} from "./Guess";

export function findPossibleGuesses(
    currentGuesses: Array<Guess>,
): Array<string> {
    if (currentGuesses.length === 0) {
        return []
    }

    // Arrays because we are dealing with at most 5, and Set lookups are slower than Arrays at low N
    // Can't do .fill([]) as that apparently uses the same array reference for every spot. Very cool, John JavaScript
    // Anyway, if you get a yellow in a spot it means you can't put that letter there anymore, but this is also
    // true of grey letters in a multi-letter situation. If the word is 'Howdy' and you guess 'kazoo', that second
    // 'o' is a grey and needs to be treated as an excluded spot the same as the yellow letter does
    const excludedLettersPerSpot: Array<Array<string>> = Array.from({ length: WORD_LENGTH }, () => [])

    // Just a string of a single letter because once it's true once, it's done
    const greenSpots: Array<string | null> = Array(WORD_LENGTH).fill(null)

    // We need to keep track of how many known instances of each letter there are.
    // If somebody gets 2 yellow for the same letter, or 1 green + 1 yellow on the
    // SAME guess, then we know there's duplicates in the word.
    const minimumLetterCount = new Map<string, number>()

    // If we've guessed a letter and we saw a grey, then we know what the max count is for that letter.
    // Most of the time, it will be guessing a single letter and it not existing, and so the max count is 0.
    // But if the word is "howdy" and you guess "booby", you discover the max count for 'o' is just 1
    const maximumLetterCount = new Map<string, number>()

    currentGuesses.forEach(guess => {
        const letterCount = new Map<string, number>()
        const characters = [...guess.characters]

        characters.forEach((letter, i) => {
            if (letter.color === GuessCharacterColor.Yellow || letter.color === GuessCharacterColor.Green) {
                const existingCount = letterCount.get(letter.value) ?? 0
                letterCount.set(letter.value, existingCount + 1)
            }
        })

        characters.forEach((letter, i) => {
            if (letter.color === GuessCharacterColor.Yellow) {
                excludedLettersPerSpot[i].push(letter.value)
            } else if (letter.color === GuessCharacterColor.Gray) {
                // If we found a grey letter, then we have found our maximum and can record it
                maximumLetterCount.set(letter.value, letterCount.get(letter.value) ?? 0)

                // Also exclude the letter for the spot. It won't normally matter but it does
                // If we guessed multiple letters and it's easier to just always record it
                excludedLettersPerSpot[i].push(letter.value)
            } else if (letter.color === GuessCharacterColor.Green) {
                greenSpots[i] = letter.value
            }
        })

        letterCount.forEach((count, letter) => {
            if ((minimumLetterCount.get(letter) ?? 0) < count) {
                minimumLetterCount.set(letter, count)
            }
        })
    })

    // Now we have to do one more letter count pass on just the green letters.
    // We already did per-guess counts, but green letters carry over and we need
    // to do one more pass to make sure they are accounted for
    const greenLetterCount = new Map<string, number>()
    greenSpots.forEach(letter => {
        if (letter !== null) {
            greenLetterCount.set(letter, (greenLetterCount.get(letter) ?? 0) + 1)
        }
    })
    greenLetterCount.forEach((count, letter) => {
        if (minimumLetterCount.get(letter) ?? 0 < count) {
            minimumLetterCount.set(letter, count)
        }
    })

    // For each word:
    // 1) If we know the correct (green) letter in that spot, make sure it matches
    // 2) Each letter does not match a grey character
    // 3) Each letter does not match any yellow characters at that specific spot
    // 4) Every yellow + green letter is represented in the word, as the scenario
    //    where you have repeats and some are green and some are yellow are weird
    return dictionary.filter(word => {
        const letterCount = new Map<string, number>()
        const letterChecks = [...word].every((letter, i) => {
            letterCount.set(letter, (letterCount.get(letter) ?? 0) + 1)

            // If we know the correct letter for this spot, then the only check is if it matched
            if (greenSpots[i] !== null) {
                return greenSpots[i] === letter
            }

            return !excludedLettersPerSpot[i].includes(letter);
        })

        if (!letterChecks) {
            return false
        }

        for (const [letter, minCount] of minimumLetterCount) {
            if ((letterCount.get(letter) ?? 0) < minCount) {
                return false
            }
        }
        for (const [letter, maxCount] of maximumLetterCount) {
            if ((letterCount.get(letter) ?? 0) > maxCount) {
                return false
            }
        }

        return true
    })
}
