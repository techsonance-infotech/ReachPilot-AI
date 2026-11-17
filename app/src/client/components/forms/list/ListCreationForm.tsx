import { Form, FormikProps, FormikProvider } from "formik";
import { z } from "zod";
import { Input } from "../../ui/input";
import { memo } from "react";

export const listFormSchema = z.object({
  name: z.string(),
  error: z.string().optional(),
});

export type ListFormSchema = z.infer<typeof listFormSchema>;

export type ListCreationFormProps = {
  formik: FormikProps<ListFormSchema>;
  namePlaceholder?: string;
};

function ListCreationFormCom({
  formik,
  namePlaceholder,
}: ListCreationFormProps) {
  return (
    <FormikProvider value={formik}>
      <Form className="w-full">
        <div className="mb-6">
          <Input
            type="text"
            value={formik.values.name}
            onChange={formik.handleChange("name")}
            onBlur={formik.handleBlur("name")}
            placeholder={namePlaceholder}
            className="h-auto w-full rounded-md border border-zinc-800 bg-zinc-900 p-3 text-sm text-white"
            required
          />
          {formik.errors.error && (
            <p className="mt-1 text-xs text-red-400">{formik.errors.error}</p>
          )}
          {formik.errors.name && (
            <p className="mt-1 text-xs text-red-400">{formik.errors.name}</p>
          )}
          {formik.values.error && (
            <p className="mt-1 text-xs text-red-400">{formik.values.error}</p>
          )}
        </div>
      </Form>
    </FormikProvider>
  );
}

export const ListCreationForm = memo(ListCreationFormCom);
