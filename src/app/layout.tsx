import type { Metadata } from "next";
import { getPublicSiteUrl } from "@/lib/seo";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: getPublicSiteUrl(),
  title: { default: "Medical Stock | Your Neighbourhood Pharmacy", template: "%s" },
  description: "Explore published pharmacy information, registered pharmacist details and medicine availability.",
  applicationName: "Medical Stock",
  formatDetection: { telephone: false, address: false, email: false },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-IN"><body>{children}</body></html>;
}