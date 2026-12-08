"use client";

import { WorkspaceRole, workspaceRole } from "@reachpilot-ai/db";
import { getLowerRolesThan } from "@/common/utils/workspaces/roles";
import { FormikConfig, Formik, Form, Field, FormikHelpers } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
// import OutlineButton from "../../common/OutlineButton";
import { useUser } from "@/client/hooks/useUser";
import { ChevronDown, ChevronUp, UserPlus } from "lucide-react";
import { useState } from "react";
import Loader from "../../Loader";
import { useCreditCheckModal } from "../../modals/credit-check/hooks/useCreditCheckModal";
import { FeatureCheckResponse } from "@/server/components/feature-check/database";

export const inviteUserSchema = z.object({
  email: z.string().trim().min(1, { message: "Required" }).email(),
  role: workspaceRole,
  error: z.string().optional(),
});

export type InviteUserSchema = z.infer<typeof inviteUserSchema>;

const validationSchema = toFormikValidationSchema(inviteUserSchema);

type InviteUserFormProps = Omit<
  FormikConfig<InviteUserSchema>,
  "initialValues"
> & {
  initialValues?: InviteUserSchema;
  currentUserRole: WorkspaceRole;
  popupModalData?: FeatureCheckResponse;
  refetchFeatureCheck: () => void;
};

const selectRole = [
  {
    label: "Owner",
    value: workspaceRole.Enum.Owner,
    desc: "Full access to manage everything",
  },
  {
    label: "Manager",
    value: workspaceRole.Enum.Manager,
    desc: "Can create and manage content",
  },
  {
    label: "Viewer",
    value: workspaceRole.Enum.Viewer,
    desc: "View-only access",
  },
];

export function InviteUserForm({
  currentUserRole,
  refetchFeatureCheck,
  ...props
}: InviteUserFormProps) {
  const user = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<WorkspaceRole>(
    currentUserRole === workspaceRole.Enum.Manager
      ? workspaceRole.Enum.Manager
      : workspaceRole.Enum.Viewer,
  );

  const invitepopupData = props?.popupModalData;
  const { open: openModal } = useCreditCheckModal({
    ...invitepopupData,
  });

  const availableRoles = getLowerRolesThan(currentUserRole);

  const handleSubmit = async (
    values: InviteUserSchema,
    helpers: FormikHelpers<InviteUserSchema>,
  ) => {
    if (!invitepopupData?.allowed) {
      openModal();
      helpers.setSubmitting(false);
      return;
    }

    if (props.onSubmit) {
      await props.onSubmit(values, helpers);
      refetchFeatureCheck();
    }
  };

  return (
    <Formik
      {...props}
      initialValues={
        props.initialValues ?? {
          email: "",
          role: selectedRole,
        }
      }
      validate={(values) => {
        const errors: { [key: string]: string } = {};
        if (user?.user?.email && values.email === user.user.email) {
          errors.error = "You cannot invite yourself";
        }
        return errors;
      }}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}>
      {({ isSubmitting, errors, setFieldValue }) => (
        <Form>
          <div className="flex gap-3">
            <div className="flex-1">
              <Field
                type="text"
                name="email"
                placeholder="alex@gmail.com"
                className="w-full flex-1 rounded-md border border-zinc-800 bg-zinc-900 p-2.5 text-sm text-white"
              />
              {errors.email && (
                <div className="mt-2 text-sm text-red-400">{errors.email}</div>
              )}
            </div>
            <div className="relative h-fit w-[160px]">
              <button
                onClick={() => setIsOpen(!isOpen)}
                type="button"
                className={`flex w-full items-center justify-between rounded-md border ${
                  isOpen
                    ? "border-white/30 bg-zinc-800"
                    : "border-zinc-800 bg-zinc-900"
                } p-2.5 text-sm text-white transition-colors md:w-40`}>
                {selectRole.find((role) => role.value === selectedRole)
                  ?.label || "Select"}
                {isOpen ? (
                  <ChevronUp className="ml-2 h-4 w-4" />
                ) : (
                  <ChevronDown className="ml-2 h-4 w-4" />
                )}
              </button>
              {isOpen && (
                <div className="absolute left-0 right-0 top-full z-10 mt-1 rounded-md border border-white/10 bg-[#18181b] shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
                  {selectRole
                    .filter((role) => availableRoles.includes(role.value))
                    .map((item, ind) => (
                      <div
                        key={ind}
                        className={`cursor-pointer px-4 py-2 transition-colors ${
                          selectedRole === item.value
                            ? "bg-zinc-800"
                            : "hover:bg-zinc-800/50"
                        }`}
                        onClick={() => {
                          setSelectedRole(item.value);
                          setFieldValue("role", item.value);
                          setIsOpen(false);
                        }}>
                        <h6 className="font-medium text-white">{item.label}</h6>
                        <p className="text-xs text-zinc-400">{item.desc}</p>
                      </div>
                    ))}
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-[42px] items-center justify-center rounded-[6px] bg-[#2563eb] px-4 py-2 text-white hover:bg-[#1d4ed8] disabled:opacity-50">
              <UserPlus className="mr-2 h-4 w-4" />
              {isSubmitting ? <Loader position="relative" /> : "Invite"}
            </button>
          </div>
          {errors.error && (
            <div className="mt-2 text-sm text-red-400">{errors.error}</div>
          )}
        </Form>
      )}
    </Formik>
  );
}
