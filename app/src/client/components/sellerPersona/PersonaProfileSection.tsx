import { Field } from "formik";
import { Textarea } from "@/client/components/ui/textarea";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import { PersonaFormikProps } from "./formTypes";

interface PersonaProfileSectionProps {
  formik: PersonaFormikProps;
}

export const PersonaProfileSection = ({
  formik,
}: PersonaProfileSectionProps) => {
  return (
    <div className="card-gradient relative mb-8 overflow-hidden rounded-lg border border-zinc-800/50 p-6">
      <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-amber-500/20 via-amber-400/40 to-orange-400/20"></div>
      <h2 className="mb-2 text-xl font-semibold">Persona Profile</h2>
      <p className="mb-6 text-sm text-zinc-400">
        Define the personality and communication style
      </p>

      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <Label htmlFor="responsibilities" className="flex items-center">
            Persona's responsibilities
          </Label>
          <Field
            as={Textarea}
            id="responsibilities"
            name="responsibilities"
            rows={2}
            placeholder={`• Lead generation strategy
• Client relationship management
• Sales process optimization`}
            className={`mt-2 min-h-[80px] resize-none rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm ${
              formik.touched.responsibilities && formik.errors.responsibilities
                ? "border-red-500"
                : ""
            }`}
          />
          {formik.touched.responsibilities &&
            formik.errors.responsibilities && (
              <p className="mt-1 text-sm text-red-500">
                {String(formik.errors.responsibilities)}
              </p>
            )}
        </div>

        <div>
          <Label htmlFor="goals" className="flex items-center">
            Goals
          </Label>
          <Field
            as={Textarea}
            id="goals"
            name="goals"
            rows={2}
            placeholder={`• Increase qualified leads by 30%
• Improve conversion rates
• Build long-term partnerships`}
            className={`mt-2 min-h-[80px] resize-none rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm ${
              formik.touched.goals && formik.errors.goals
                ? "border-red-500"
                : ""
            }`}
          />
          {formik.touched.goals && formik.errors.goals && (
            <p className="mt-1 text-sm text-red-500">
              {String(formik.errors.goals)}
            </p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="tone" className="flex items-center">
          Communication tone
        </Label>
        <Field
          as={Input}
          id="tone"
          name="tone"
          placeholder="Professional yet approachable, consultative, solution-focused"
          className={`mt-2 rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm ${
            formik.touched.tone && formik.errors.tone ? "border-red-500" : ""
          }`}
        />
        {formik.touched.tone && formik.errors.tone && (
          <p className="mt-1 text-sm text-red-500">
            {String(formik.errors.tone)}
          </p>
        )}
      </div>
    </div>
  );
};
