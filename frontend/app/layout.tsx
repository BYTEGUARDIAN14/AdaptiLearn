import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "AdaptiLearn — AI-Powered Adaptive Learning",
  description:
    "Master complex topics with AI-powered adaptive learning. Personalized quizzes, instant feedback, and intelligent remediation.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-text-primary antialiased">
        <Toaster
          position="top-right"
          toastOptions={{
            className: "toast-custom",
            duration: 3000,
            style: {
              background: "#0F1117",
              color: "#FFFFFF",
              fontSize: "0.875rem",
              borderRadius: "8px",
              padding: "12px 16px",
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
