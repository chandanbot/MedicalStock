import type { Metadata } from "next";
import { getPublicSiteUrl } from "@/lib/seo";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: getPublicSiteUrl(),
  title: { default: "Aarogya Medical Store | Demo Website", template: "%s | Aarogya Demo" },
  description: "A fictional pharmacy website demonstration with sample pharmacy details, pharmacist profile, medicine catalogue and stock updates.",
  applicationName: "Medical Stock",
  formatDetection: { telephone: false, address: false, email: false },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN"><body>{children}</body></html>;
}