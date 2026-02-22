import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portia Math Tutor",
  description: "Fun, interactive math learning for kids",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
