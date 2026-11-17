export type RequiredProperty<T, K extends keyof T> = T & { [P in K]-?: T[P] };

export type OptionalProperty<T, K extends keyof T> = Omit<T, K> & {
    [P in K]?: T[P];
};

// Generic tuple type that repeats type T exactly N times
export type Tuple<
    T,
    N extends number,
    R extends T[] = [],
> = R["length"] extends N ? R : Tuple<T, N, [...R, T]>;
