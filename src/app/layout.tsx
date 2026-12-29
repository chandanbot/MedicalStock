import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
 title: "Medical Stock | Your Neighbourhood Pharmacy",
 description: "Explore medicine information and connect with your neighbourhood pharmacy through Medical Stock."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="en"><body>{children}</body></html>;
}
