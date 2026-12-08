"use client";
import { Dialog } from "@/client/components/ui/dialog";
import { X, ExternalLink, CheckCircle } from "lucide-react";
import Link from "next/link";
import React from "react";
import { motion } from "motion/react";

export type AccountInfoMissingModalProps = {
  hasCompanyInfo: boolean;
  hasSellerPersonaInfo: boolean;
  hasMailboxInfo: boolean;
  hasLinkedinInfo: boolean;
  hasConnectedMailboxes: boolean;
  hasConnectedLinkedIn?: boolean;
  isLinkedinCampaign?: boolean;
  isSalesNavigatorRequired?: boolean;
  hasSalesNavigatorLinkedIn?: boolean;
  isOpen: boolean;
  onClose: () => void;
};

export function AccountInfoMissingModal({
  hasCompanyInfo,
  hasSellerPersonaInfo,
  hasMailboxInfo,
  hasLinkedinInfo,
  hasConnectedMailboxes,
  hasConnectedLinkedIn,
  isLinkedinCampaign,
  isSalesNavigatorRequired,
  hasSalesNavigatorLinkedIn,
  isOpen,
  onClose,
}: AccountInfoMissingModalProps) {
  const setupSteps = [
    {
      title: "Add your company and product information",
      path: "/settings/company",
      description: "Settings > Company tab",
      isCompleted: hasCompanyInfo,
    },
    ...(isLinkedinCampaign
      ? [
          {
            title: "Add the LinkedIn account you want to use",
            path: "/settings/linkedin",
            description: "Linkedin page",
            isCompleted: hasLinkedinInfo,
          },
        ]
      : [
          {
            title: "Set up mailboxes you want to use",
            path: "/mailboxes",
            description: "Mailboxes page",
            isCompleted: hasMailboxInfo,
          },
        ]),
    {
      title: "Sender persona information",
      path: "/settings/sender-persona",
      description: "Settings > Sender persona tab",
      isCompleted: hasSellerPersonaInfo,
    },

    // Conditional LinkedIn step
    ...(isLinkedinCampaign
      ? [
          {
            title: isSalesNavigatorRequired
              ? "Connect LinkedIn Sales Navigator Account to sender persona"
              : "Connect LinkedIn Account to sender persona",
            path: "/settings/sender-persona",
            description:
              "Settings > Sender persona tab > Edit sender persona > Add linkedIn account at the bottom of the form",
            isCompleted:
              hasConnectedLinkedIn &&
              (!isSalesNavigatorRequired ||
                (isSalesNavigatorRequired && hasSalesNavigatorLinkedIn)),
          },
        ]
      : [
          {
            title: "Connect mailboxes to sender persona",
            path: "/settings/sender-persona",
            description:
              "Settings > Sender persona tab > Edit sender persona > Add mailboxes at the bottom of the form",
            isCompleted: hasConnectedMailboxes,
          },
        ]),
  ];

  const completedSteps = setupSteps.filter((step) => step.isCompleted).length;
  const totalSteps = setupSteps.length;
  const progressPercentage = (completedSteps / totalSteps) * 100;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}>
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl">
          {/* Background effects */}
          <div className="absolute inset-0 bg-[radial-gradient(#333_1px,transparent_1px)] opacity-20 [background-size:16px_16px]"></div>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 z-10 rounded-full bg-zinc-800 p-1.5 text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white">
            <X className="h-4 w-4" />
          </button>

          {/* Header */}
          <div className="relative border-b border-zinc-800 bg-zinc-900 p-7">
            <div className="absolute right-0 top-0 h-1 w-full bg-gradient-to-r from-transparent via-zinc-700 to-transparent opacity-30"></div>
            <h2 className="mb-2 flex items-center text-2xl font-bold text-white">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  repeatType: "loop",
                }}
                className="mr-3 inline-block">
                ✨
              </motion.div>
              Workspace Setup Required
            </h2>
            <p className="leading-relaxed text-zinc-400">
              You need to complete the following setup steps before you can
              launch campaigns.
              <br />
              Please complete each item to continue with your campaign setup.
            </p>
          </div>

          {/* Checklist */}
          <div className="custom-scrollbar relative max-h-[60vh] space-y-5 overflow-y-auto p-6">
            {setupSteps.map((step, index) => (
              <motion.div
                key={index}
                className={`flex items-start ${!step.isCompleted ? "-m-2 cursor-pointer rounded-lg p-2 transition-colors hover:bg-zinc-800/50" : ""}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => {
                  if (!step.isCompleted) {
                    onClose();
                    window.location.href = step.path;
                  }
                }}>
                <div className="mt-1 flex-shrink-0">
                  {step.isCompleted ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        damping: 10,
                        stiffness: 200,
                      }}
                      className="relative">
                      <motion.div
                        className="absolute -inset-1.5 rounded-full blur-md"
                        animate={{ opacity: [0.5, 0.9, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        style={{
                          background:
                            "radial-gradient(circle, #3b82f6 0%, transparent 70%)",
                        }}
                      />
                      <CheckCircle className="relative z-10 h-5 w-5 text-[#3b82f6] drop-shadow-[0_0_8px_rgba(59, 130, 246,0.8)]" />
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ scale: 1 }}
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{
                        repeat: Infinity,
                        repeatType: "loop",
                        duration: 2,
                        repeatDelay: 1,
                      }}
                      className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-zinc-700 text-xs text-zinc-500">
                      {index + 1}
                    </motion.div>
                  )}
                </div>

                <div className="ml-4 flex-1">
                  <div className="flex items-start justify-between">
                    <h3 className="font-medium text-white">{step.title}</h3>
                    {!step.isCompleted && (
                      <Link href={step.path} onClick={onClose}>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-300 transition-all hover:bg-zinc-700">
                          Open
                          <ExternalLink className="ml-1.5 h-3 w-3" />
                        </motion.button>
                      </Link>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-zinc-500">
                    {step.description}
                  </p>

                  {step.isCompleted && (
                    <div className="mt-2 flex items-center text-xs text-zinc-400">
                      <CheckCircle className="mr-1.5 h-3 w-3 text-[#3b82f6]" />{" "}
                      Completed
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Progress indicator */}
          <div className="relative px-6 pb-6 pt-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <motion.div
                className="h-full bg-[#3b82f6]"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 1, delay: 0.5 }}
              />
            </div>
            <div className="mt-2 flex justify-between text-xs text-zinc-500">
              <span>
                {completedSteps} of {totalSteps} completed
              </span>
              <span>{Math.round(progressPercentage)}% complete</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </Dialog>
  );
}

export default AccountInfoMissingModal;
