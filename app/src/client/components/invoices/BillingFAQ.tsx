import React from "react";

type FAQItem = {
  question: string;
  answer: React.ReactNode;
};

const billingFaqs: FAQItem[] = [
  {
    question: "When am I billed?",
    answer:
      "Your subscription is billed on the 15th of each month. Any additional usage or add-ons purchased during the month will be prorated and included in your next invoice.",
  },
  {
    question: "How do I update my payment method?",
    answer:
      "You can update your payment method by going to Settings → Billing → Payment Methods. We accept all major credit cards and PayPal.",
  },
  {
    question: "I need a specific invoice format for my company",
    answer: (
      <>
        If you need a specific invoice format or require additional information
        on your invoices (such as tax ID or PO numbers), please contact our
        support team at{" "}
        <a
          href="mailto:billing@example.com"
          className="text-teal-400 hover:underline">
          billing@example.com
        </a>
        .
      </>
    ),
  },
];

export default function BillingFAQ() {
  return (
    <div className="mt-12 border-t border-zinc-800 pt-8">
      <h2 className="mb-4 text-xl font-semibold">Billing FAQ</h2>
      <div className="space-y-6">
        {billingFaqs?.map((faq, index) => (
          <div
            key={index}
            className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-5 transition-colors hover:border-zinc-700/50">
            <h3 className="mb-2 text-base font-medium text-white">
              {faq?.question}
            </h3>
            <p className="text-sm text-zinc-400">{faq?.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
