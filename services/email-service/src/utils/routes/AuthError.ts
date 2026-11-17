export class AuthError extends Error {
    originalMessage: string;

    // The message is a friendly message for the user
    // The originalMessage is the underlying error
    constructor(message: string, originalMessage?: string) {
        super(message);
        this.originalMessage = originalMessage ?? message;
    }
}
