import { FormikConfig, FormikValues, useFormik } from "formik";
import { useEffect } from "react";
import { useCampaignCreationContext } from "../CampaignCreationContext";

/**
 * A hook that integrates Formik with the CampaignCreationContext
 * It's used to allow submitting a form from another component
 * In our use case, we use it to allow the CampaignFooter to submit the form
 *
 * @param config - The Formik configuration
 * @returns The Formik instance
 */
export function useFormikWithContext<Values extends FormikValues>(
    config: FormikConfig<Values>,
) {
    const { _formHandler } = useCampaignCreationContext();

    // Create the Formik instance
    const formik = useFormik<Values>(config);

    // Register the form submission function with the context
    useEffect(() => {
        // Create a submit function that validates the form
        const submitForm = async (): Promise<boolean> => {
            try {
                // Submit the form and wait for validation
                await formik.submitForm();

                // Return whether the form is valid (no errors)
                const hasErrors = Object.keys(formik.errors).length > 0;
                return !hasErrors;
            } catch (_error) {
                return false;
            }
        };

        // Register the submit function with the context
        _formHandler.registerSubmitForm(submitForm);
    }, [formik, _formHandler]);

    // Mark form as dirty when values change
    useEffect(() => {
        if (formik.dirty) {
            _formHandler.markFormAsDirty();
        }
    }, [formik.dirty, _formHandler]);

    return formik;
}
