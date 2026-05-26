import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GovCon Broker MVP",
  description: "A starter government contract brokerage dashboard powered by SAM.gov data."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
