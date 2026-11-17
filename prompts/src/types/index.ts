export type ExtractTemplateVars<T extends string> =
    T extends `${infer Before}{${infer Param}}${infer After}`
        ? Param | ExtractTemplateVars<`${Before}${After}`>
        : never;

export type ExtractFromTupleArray<
    T extends readonly (readonly [string, string])[],
> = ExtractTemplateVars<T[number][1]>;

export type PromptInputVariables<
    T extends readonly (readonly [string, string])[],
> = {
    [K in ExtractFromTupleArray<T>]: string;
};
