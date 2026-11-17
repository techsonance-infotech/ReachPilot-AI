import { Field } from "formik";
import { Input } from "@/client/components/ui/input";
import { Textarea } from "@/client/components/ui/textarea";
import { Label } from "@/client/components/ui/label";
import { PersonaFormikProps } from "./formTypes";
import { UserCircle } from "lucide-react";
import { Spinner } from "../ui/spinner";

interface BasicInformationSectionProps {
  formik: PersonaFormikProps;
  isGrabbingSellerPersonaProfilePic: boolean;
  grabProfilePic: () => void;
}

export const BasicInformationSection = ({
  formik,
  isGrabbingSellerPersonaProfilePic,
  grabProfilePic,
}: BasicInformationSectionProps) => {
  return (
    <div className="card-gradient relative mb-8 overflow-hidden rounded-lg border border-zinc-800/50 p-6">
      <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-teal-500/20 via-teal-400/40 to-emerald-400/20"></div>
      <h2 className="mb-2 text-xl font-semibold">Basic Information</h2>
      <p className="mb-6 text-sm text-zinc-400">
        Enter the persona's personal and company details
      </p>

      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <Label htmlFor="name" className="flex items-center">
            Name <span className="ml-1 text-red-500">*</span>
          </Label>
          <Field
            as={Input}
            id="name"
            name="name"
            placeholder="John Smith"
            className={`mt-2 rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm ${
              formik.touched.name && formik.errors.name ? "border-red-500" : ""
            }`}
          />
          {formik.touched.name && formik.errors.name && (
            <p className="mt-1 text-sm text-red-500">{formik.errors.name}</p>
          )}
        </div>

        <div>
          <Label htmlFor="title" className="flex items-center">
            Job title <span className="ml-1 text-red-500">*</span>
          </Label>
          <Field
            as={Input}
            id="title"
            name="title"
            placeholder="Product manager, CEO/CTO etc"
            className={`mt-2 rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm ${
              formik.touched.title && formik.errors.title
                ? "border-red-500"
                : ""
            }`}
          />
          {formik.touched.title && formik.errors.title && (
            <p className="mt-1 text-sm text-red-500">{formik.errors.title}</p>
          )}
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <Label htmlFor="company_name" className="flex items-center">
            Company name <span className="ml-1 text-red-500">*</span>
          </Label>
          <Field
            as={Input}
            id="company_name"
            name="company_name"
            placeholder="Your Company"
            className={`mt-2 rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm ${
              formik.touched.company_name && formik.errors.company_name
                ? "border-red-500"
                : ""
            }`}
          />
          {formik.touched.company_name && formik.errors.company_name && (
            <p className="mt-1 text-sm text-red-500">
              {formik.errors.company_name}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="company_url" className="flex items-center">
            Company website <span className="ml-1 text-red-500">*</span>
          </Label>
          <Field
            as={Input}
            id="company_url"
            name="company_url"
            type="url"
            placeholder="https://yourcompany.com"
            className={`mt-2 rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm ${
              formik.touched.company_url && formik.errors.company_url
                ? "border-red-500"
                : ""
            }`}
          />
          {formik.touched.company_url && formik.errors.company_url && (
            <p className="mt-1 text-sm text-red-500">
              {formik.errors.company_url}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <Label htmlFor="owner_email" className="flex items-center">
            Associated work email <span className="ml-1 text-red-500">*</span>
          </Label>
          <Field
            as={Input}
            id="owner_email"
            name="owner_email"
            type="email"
            placeholder="john@yourcompany.com"
            className={`mt-2 rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm ${
              formik.touched.owner_email && formik.errors.owner_email
                ? "border-red-500"
                : ""
            }`}
          />
          {formik.touched.owner_email && formik.errors.owner_email && (
            <p className="mt-1 text-sm text-red-500">
              {String(formik.errors.owner_email)}
            </p>
          )}
          <p className="mt-1 text-xs text-zinc-500">
            This email will be used to forward responses
          </p>
        </div>

        <div className="relative">
          <Label htmlFor="linkedin_url" className="flex items-center">
            LinkedIn URL <span className="ml-1 text-red-500">*</span>
          </Label>
          <Field
            as={Input}
            id="linkedin_url"
            name="linkedin_url"
            type="url"
            placeholder="https://www.linkedin.com/in/example"
            className={`mt-2 rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm ${
              formik.touched.linkedin_url && formik.errors.linkedin_url
                ? "border-red-500"
                : ""
            }`}
          />
          {formik.touched.linkedin_url && formik.errors.linkedin_url && (
            <p className="mt-1 text-sm text-red-500">
              {String(formik.errors.linkedin_url)}
            </p>
          )}
          <div className="mt-3 flex items-center justify-between">
            <div className="flex flex-col items-center md:flex-row">
              <div className="mr-3 flex h-16 w-16 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900">
                {formik.values.photo_url ? (
                  <img
                    className="h-12 w-12 rounded-full"
                    src={formik.values.photo_url}
                    alt={formik.values.name}
                  />
                ) : (
                  <UserCircle className="h-9 w-9 text-zinc-700" />
                )}
              </div>
              <div>
                <button
                  type="button"
                  disabled={isGrabbingSellerPersonaProfilePic}
                  onClick={grabProfilePic}
                  className="mb-2 flex items-center rounded-md bg-zinc-800 px-3 py-1.5 text-xs transition-colors hover:bg-zinc-700">
                  {isGrabbingSellerPersonaProfilePic ? (
                    <Spinner size={12} className="mr-2" />
                  ) : (
                    <UserCircle className="mr-1.5 h-3.5 w-3.5 text-zinc-400" />
                  )}
                  Grab Profile Image
                </button>
                <p className="max-w-xs text-xs text-zinc-400">
                  Adding a profile image helps recipients recognize you if it's
                  used in the email signature
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <Label htmlFor="signature_html" className="flex items-center">
            Email signature
          </Label>
          <Field
            as={Textarea}
            id="signature_html"
            name="signature_html"
            rows={3}
            placeholder="Enter your email signature format"
            className={`mt-2 min-h-[80px] resize-none rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm ${
              formik.touched.signature_html && formik.errors.signature_html
                ? "border-red-500"
                : ""
            }`}
          />
          {formik.touched.signature_html && formik.errors.signature_html && (
            <p className="mt-1 text-sm text-red-500">
              {String(formik.errors.signature_html)}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="meeting_url" className="flex items-center">
            Book a meeting link{" "}
            <span className="text-zinc-500">(optional)</span>
          </Label>
          <Field
            as={Input}
            id="meeting_url"
            name="meeting_url"
            type="url"
            placeholder="https://calendly.com/30-minutes-meeting"
            className="mt-2 rounded-md border-zinc-800 bg-zinc-900 p-2.5 text-sm"
          />
        </div>
      </div>
    </div>
  );
};
