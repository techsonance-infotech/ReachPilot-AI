import Sentiment from "sentiment";
import assert from "assert";
import { spamWords } from "@reachpilot-ai/prompts/src/utils/spam";

// 🔒 Security: Pre-compile regexes to prevent ReDoS attacks
// This replaces dynamic regex creation with safer static regexes
function escapeRegExp(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Pre-compile all spam word regexes once for security and performance
const precompiledSpamRegexes = spamWords.map((word) => {
    const escapedWord = escapeRegExp(word);
    return new RegExp(`\\b${escapedWord}\\b`, "gi");
});

export default class TextStatistics {
    private static cleanText(text: string): string {
        assert(typeof text === "string", "cleanText expects a string");
        // all these tags should be preceeded by a full stop.
        const fullStopTags = [
            "li",
            "p",
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "dd",
        ];

        fullStopTags.forEach(function (tag) {
            text = text.replace("</" + tag + ">", ".");
        });

        text = text
            .replace(/<[^>]+>/g, "") // Strip tags
            .replace(/[,:;()/&+]|--/g, " ") // Replace commas, hyphens etc (count them as spaces)
            .replace(/[.!?]/g, ".") // Unify terminators
            .replace(/^\s+/, "") // Strip leading whitespace
            .replace(/[.]?(\w+)[.]?(\w+)@(\w+)[.](\w+)[.]?/g, "$1$2@$3$4") // strip periods in email addresses (so they remain counted as one word)
            .replace(/[ ]*(\n|\r\n|\r)[ ]*/g, ".") // Replace new lines with periods
            .replace(/([.])[.]+/g, ".") // Check for duplicated terminators
            .replace(/[ ]*([.])/g, ". ") // Pad sentence terminators
            .replace(/\s+/g, " ") // Remove multiple spaces
            .replace(/\s+$/, ""); // Strip trailing whitespace

        if (text.slice(-1) != ".") {
            text += "."; // Add final terminator, just in case it's missing.
        }

        return text;
    }

    private text: string;
    private sentiment: Sentiment;

    constructor(text: string) {
        assert(typeof text === "string", "TextStatistics expects a string");
        this.text = TextStatistics.cleanText(text);
        this.sentiment = new Sentiment();
    }

    public sentimentAnalysis(): Sentiment.AnalysisResult {
        return this.sentiment.analyze(this.text);
    }

    public daleChallReadabilityScore(): number {
        const wordCount = this.wordCount();
        const difficultWordCount = this.wordsWithThreeSyllables();
        const percentDifficultWords = (difficultWordCount / wordCount) * 100;
        let rawScore = 0;

        if (percentDifficultWords > 5) {
            rawScore =
                0.1579 * percentDifficultWords +
                0.0496 * (wordCount / this.sentenceCount() + 3.6365);
        } else {
            rawScore =
                0.1579 * percentDifficultWords +
                0.0496 * (wordCount / this.sentenceCount());
        }

        return Math.round(rawScore * 10) / 10;
    }

    public fleschKincaidReadingEase(): number {
        return (
            Math.round(
                (206.835 -
                    1.015 * this.averageWordsPerSentence() -
                    84.6 * this.averageSyllablesPerWord()) *
                    10,
            ) / 10
        );
    }

    public fleschKincaidGradeLevel(): number {
        return (
            Math.round(
                (0.39 * this.averageWordsPerSentence() +
                    11.8 * this.averageSyllablesPerWord() -
                    15.59) *
                    10,
            ) / 10
        );
    }

    public gunningFogScore(): number {
        return (
            Math.round(
                (this.averageWordsPerSentence() +
                    this.percentageWordsWithThreeSyllables(false)) *
                    0.4 *
                    10,
            ) / 10
        );
    }

    public colemanLiauIndex(): number {
        return (
            Math.round(
                (5.89 * (this.letterCount() / this.wordCount()) -
                    0.3 * (this.sentenceCount() / this.wordCount()) -
                    15.8) *
                    10,
            ) / 10
        );
    }

    public smogIndex(): number {
        return (
            Math.round(
                1.043 *
                    Math.sqrt(
                        this.wordsWithThreeSyllables() *
                            (30 / this.sentenceCount()) +
                            3.1291,
                    ) *
                    10,
            ) / 10
        );
    }

    public automatedReadabilityIndex(): number {
        return (
            Math.round(
                (4.71 * (this.letterCount() / this.wordCount()) +
                    0.5 * (this.wordCount() / this.sentenceCount()) -
                    21.43) *
                    10,
            ) / 10
        );
    }

    public textLength(): number {
        return this.text.length;
    }

    public letterCount(): number {
        return this.text.replace(/[^a-z]+/gi, "").length;
    }

    public wordCount(): number {
        return this.text.split(/[^a-z0-9'@.-]+/i).length || 1;
    }

    public spamWordCount(): number {
        // 🔒 Security: Use pre-compiled regexes to prevent ReDoS attacks
        return precompiledSpamRegexes.reduce((count, regex) => {
            return count + (this.text.match(regex) || []).length;
        }, 0);
    }

    public questionCount(): number {
        return (this.text.match(/\?/g) || []).length;
    }

    public sentenceCount(): number {
        return this.text.replace(/[^.!?]/g, "").length || 1;
    }

    public averageWordsPerSentence(): number {
        return this.wordCount() / this.sentenceCount();
    }

    public averageSyllablesPerWord(): number {
        let syllableCount = 0;
        const wordCount = this.wordCount();

        this.text.split(/\s+/).forEach((word) => {
            syllableCount += this.syllableCount(word);
        });

        // Prevent NaN...
        return (syllableCount || 1) / (wordCount || 1);
    }

    public percentageWordsWithThreeSyllables(countProperNouns = true): number {
        return (
            (this.wordsWithThreeSyllables(countProperNouns) /
                this.wordCount()) *
            100
        );
    }

    public wordsWithThreeSyllables(countProperNouns = true): number {
        let longWordCount = 0;

        this.text.split(/\s+/).forEach((word) => {
            // We don't count proper nouns or capitalised words if the countProperNouns attribute is set.
            // Defaults to true.
            if (
                (!word.match(/^[A-Z]/) || countProperNouns) &&
                this.syllableCount(word) > 2
            ) {
                longWordCount += 1;
            }
        });

        return longWordCount;
    }

    public syllableCount(word: string): number {
        let syllableCount = 0;
        let prefixSuffixCount = 0;
        let wordPartCount = 0;

        // Prepare word - make lower case and remove non-word characters
        word = word.toLowerCase().replace(/[^a-z]/g, "");

        // Specific common exceptions that don't follow the rule set below are handled individually
        // Array of problem words (with word as key, syllable count as value)
        const problemWords = {
            simile: 3,
            forever: 3,
            shoreline: 2,
        };

        // Return if we've hit one of those...
        // eslint-disable-next-line no-prototype-builtins
        if (problemWords.hasOwnProperty(word)) {
            return problemWords[word as keyof typeof problemWords] as number;
        }

        // These syllables would be counted as two but should be one
        const subSyllables = [
            /cial/,
            /tia/,
            /cius/,
            /cious/,
            /giu/,
            /ion/,
            /iou/,
            /sia$/,
            /[^aeiuoyt]{2,}ed$/,
            /.ely$/,
            /[cg]h?e[rsd]?$/,
            /rved?$/,
            /[aeiouy][dt]es?$/,
            /[aeiouy][^aeiouydt]e[rsd]?$/,
            /^[dr]e[aeiou][^aeiou]+$/, // Sorts out deal, deign etc
            /[aeiouy]rse$/, // Purse, hearse
        ];

        // These syllables would be counted as one but should be two
        const addSyllables = [
            /ia/,
            /riet/,
            /dien/,
            /iu/,
            /io/,
            /ii/,
            /[aeiouym]bl$/,
            /[aeiou]{3}/,
            /^mc/,
            /ism$/,
            /([^aeiouy])\1l$/,
            /[^l]lien/,
            /^coa[dglx]./,
            /[^gq]ua[^auieo]/,
            /dnt$/,
            /uity$/,
            /ie(r|st)$/,
        ];

        // Single syllable prefixes and suffixes
        const prefixSuffix = [
            /^un/,
            /^fore/,
            /ly$/,
            /less$/,
            /ful$/,
            /ers?$/,
            /ings?$/,
        ];

        // Remove prefixes and suffixes and count how many were taken
        prefixSuffix.forEach((regex) => {
            if (word.match(regex)) {
                word = word.replace(regex, "");
                prefixSuffixCount += 1;
            }
        });

        wordPartCount = word.split(/[^aeiouy]+/gi).filter((wordPart) => {
            return !!wordPart.replace(/\s+/gi, "").length;
        }).length;

        // Get preliminary syllable count...
        syllableCount = wordPartCount + prefixSuffixCount;

        // Some syllables do not follow normal rules - check for them
        subSyllables.forEach((syllable) => {
            if (word.match(syllable)) {
                syllableCount -= 1;
            }
        });

        addSyllables.forEach((syllable) => {
            if (word.match(syllable)) {
                syllableCount += 1;
            }
        });

        return syllableCount || 1;
    }
}
