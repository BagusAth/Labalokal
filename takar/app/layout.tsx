import type { Metadata, Viewport } from "next";
import {
  Inter,
  Space_Grotesk,
  Space_Mono,
} from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});
const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});
export const viewport: Viewport = { themeColor: "#174c42" };

export const metadata: Metadata = {
  title: "LabaLokal | Harga jual per kota",
  description: "Hitung modal resep dan tentukan harga jual berdasarkan harga bahan di kotamu.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${spaceGrotesk.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
