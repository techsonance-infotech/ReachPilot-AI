"use client";

import { useParams } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

export function Unsubscribe({ onSubmit }) {
  const params = useParams();
  const { campaignId } = params ?? {};
  const { email: emailParam } = useSearchParams();

  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState(emailParam);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#1A1A1A] p-4">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-[#2D2D2D] p-8 shadow-xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
            Unsubscribe
          </h2>
          <p className="mt-2 text-center text-sm text-gray-300">
            Enter your email address to unsubscribe from our mailing list
          </p>
        </div>

        <form
          className="mt-8 space-y-6"
          onSubmit={async (e) => {
            e.preventDefault();

            setStatus("loading");
            try {
              const result = await onSubmit(campaignId, email);
              setStatus("idle");
              setMessage("Successfully unsubscribed");
            } catch (error) {
              console.error("Unsubscribe error:", error);
              setStatus("error");
              setMessage("Failed to unsubscribe. Please try again later.");
            }
          }}>
          <div>
            <label htmlFor="email" className="sr-only">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="relative block w-full appearance-none rounded-md border border-gray-600 bg-[#1A1A1A] px-3 py-2 text-white placeholder-gray-400 focus:z-10 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:text-sm"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={status === "loading"}
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={status === "loading"}
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#2D2D2D] disabled:cursor-not-allowed disabled:opacity-50">
              {status === "loading" ? "Processing..." : "Unsubscribe"}
            </button>
          </div>
        </form>

        {message && (
          <div
            className={`mt-4 rounded-md p-4 ${
              status === "success"
                ? "bg-green-900 text-green-200"
                : "bg-red-900 text-red-200"
            }`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
