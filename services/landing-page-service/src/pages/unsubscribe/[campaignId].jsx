"use client";

import { useEffect, useState } from "react";
import Head from "next/head";
import axios from "axios";
import { useParams } from "next/navigation";
import { useSearchParams } from "next/navigation";

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1A1A1A",
    padding: "1rem",
  },
  card: {
    width: "100%",
    maxWidth: "28rem",
    backgroundColor: "#2D2D2D",
    borderRadius: "0.5rem",
    padding: "2rem",
    boxShadow:
      "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
  },
  title: {
    marginTop: "1.5rem",
    textAlign: "center",
    fontSize: "1.875rem",
    fontWeight: "800",
    color: "white",
  },
  subtitle: {
    marginTop: "0.5rem",
    textAlign: "center",
    fontSize: "0.875rem",
    color: "#D1D5DB",
  },
  form: {
    marginTop: "2rem",
    marginBottom: "1.5rem",
  },
  inputContainer: {
    marginBottom: "1.5rem",
  },
  input: {
    width: "100%",
    backgroundColor: "#1A1A1A",
    color: "white",
    border: "1px solid #4B5563",
    borderRadius: "0.375rem",
    padding: "0.5rem 0.75rem",
    fontSize: "0.875rem",
  },
  button: {
    position: "relative",
    display: "flex",
    width: "100%",
    justifyContent: "center",
    backgroundColor: "#4F46E5",
    color: "white",
    fontWeight: "500",
    padding: "0.5rem 1rem",
    fontSize: "0.875rem",
    borderRadius: "0.375rem",
    border: "none",
    cursor: "pointer",
  },
  buttonDisabled: {
    opacity: "0.5",
    cursor: "not-allowed",
  },
  successMessage: {
    marginTop: "1rem",
    padding: "1rem",
    backgroundColor: "rgba(6, 78, 59, 0.8)",
    color: "#A7F3D0",
    borderRadius: "0.375rem",
  },
  errorMessage: {
    marginTop: "1rem",
    padding: "1rem",
    backgroundColor: "rgba(127, 29, 29, 0.8)",
    color: "#FECACA",
    borderRadius: "0.375rem",
  },
};

export default function UnsubscribePage() {
  const params = useParams();
  const { campaignId } = params ?? {};
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email");

  useEffect(() => {
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [emailParam]);

  const [email, setEmail] = useState(emailParam ?? "");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleUnsubscribe = async (e) => {
    e.preventDefault();
    if (!campaignId) {
      setStatus("error");
      setMessage("Invalid data. Please check the unsubscribe link.");
      return;
    }

    setStatus("loading");

    try {
      await axios.post(`/api/u/${campaignId}`, {
        email,
      });

      setStatus("success");
      setMessage("You have been successfully unsubscribed from this campaign.");
    } catch (error) {
      console.error("Unsubscribe error:", error);
      setStatus("error");
      setMessage(
        error.response?.data?.error ||
          "Failed to unsubscribe. Please try again later.",
      );
    }
  };

  const getButtonStyles = () => {
    return status === "loading"
      ? { ...styles.button, ...styles.buttonDisabled }
      : styles.button;
  };

  const getMessageStyles = () => {
    return status === "success" ? styles.successMessage : styles.errorMessage;
  };

  return (
    <>
      <Head>
        <title>Unsubscribe</title>
        <meta name="description" content="Unsubscribe from our mailing list" />
      </Head>

      <div style={styles.container}>
        <div style={styles.card}>
          <div>
            <h2 style={styles.title}>Unsubscribe</h2>
            <p style={styles.subtitle}>
              Enter your email address to unsubscribe from the mailing list
            </p>
          </div>

          <form style={styles.form} onSubmit={handleUnsubscribe}>
            <div style={styles.inputContainer}>
              <label htmlFor="email" style={{ display: "none" }}>
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                style={styles.input}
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
                style={getButtonStyles()}>
                {status === "loading" ? "Processing..." : "Unsubscribe"}
              </button>
            </div>
          </form>

          {message && <div style={getMessageStyles()}>{message}</div>}
        </div>
      </div>
    </>
  );
}
