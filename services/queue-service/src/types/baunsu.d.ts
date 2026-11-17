declare module "baunsu" {
    export class BounceResult {
        constructor();

        matches: Map;
        score: number;
        bounced: boolean;
        threshold: number;
        status: {
            code: string;
            class: {
                code: number;
                message: string;
            };
        };
        subject: {
            code: string;
            class: {
                code: number;
                message: string;
            };
        };
        detail: {
            code: string;
            class: {
                code: number;
                message: string;
            };
        };
        remoteMta: string[] | undefined;
        reportingMta: string[] | undefined;
        diagnosticCodes: string[] | undefined;
        action: string | undefined;
        finalRecipient: string | undefined;

        isHard(): boolean;
        isSoft(): boolean;
    }
    export default class Baunsu {
        constructor();
        on(
            _event: "end",
            _callback: (err: Error, result: BounceResult) => void,
        );
        detect(_data: string): BounceResult;
        detectSync(_data: string): BounceResult;
    }
}
