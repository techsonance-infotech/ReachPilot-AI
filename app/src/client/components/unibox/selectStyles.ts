import { CSSObject } from "@emotion/react";

type SelectState = {
    isSelected: boolean;
    isFocused: boolean;
    isDisabled: boolean;
    isLoading: boolean;
    isMulti: boolean;
    isClearable: boolean;
    hasValue: boolean;
};

export const selectStyles: Record<
    string,
    (base: CSSObject, state: SelectState) => CSSObject
> = {
    control: (base) => ({
        ...base,
        background: "#05050A",
        borderColor: "#232324",
        width: "8rem",
        height: "2rem",
        cursor: "pointer",
        borderRadius: "10px",
        fontSize: "0.75rem",
    }),
    singleValue: (base) => ({
        ...base,
        color: "white",
        fontSize: "1.75rem",
    }),
    valueContainer: (base) => ({
        ...base,
        padding: "0 0px",
        fontSize: "0.75rem",
        display: "flex",
        flexDirection: "row",
        flexWrap: "nowrap",
        whiteSpace: "nowrap",
    }),
    option: (base, state) => ({
        ...base,
        paddingLeft: "1.5rem",
        backgroundColor: state.isSelected ? "#333" : base.backgroundColor,
        color: state.isSelected ? "white" : base.color,
    }),
    multiValue: (base) => ({
        ...base,
        backgroundColor: "transparent",
    }),
    multiValueLabel: (base) => ({
        ...base,
        color: "white",
        padding: 0,
    }),
    multiValueRemove: (base) => ({
        ...base,
        display: "none",
    }),
    menu: (base) => ({
        ...base,
        width: "10rem",
        zIndex: 1000,
        background: "#000",
        color: "white",
        border: "1px solid",
        borderColor: "#232324",
    }),
    indicatorSeparator: (base) => ({
        ...base,
        display: "none",
    }),
    clearIndicator: (base) => ({
        ...base,
        display: "block",
        color: "white",
    }),
    dropdownIndicator: (base, state) => ({
        ...base,
        display: state.hasValue ? "none" : "",
    }),
};
