import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Medical Store | Your Local Pharmacy",
  description: "Find medicines and check the latest stock update from your local pharmacy."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
