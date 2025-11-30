import type { Metadata } from "next";
import { Playfair_Display, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["700", "900"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500"],
});

export const metadata: Metadata = {
  title: "Maktspill.no – Politikk uten spin. Fakta + forslag.",
  description: "Stortinget stemmer. Vi viser deg nøyaktig hva som skjedde – hvem som snudde, hvem som holdt linjen, og hva et pragmatisk kompromiss faktisk kunne sett ut.",
  keywords: ["Stortinget", "avstemninger", "norsk politikk", "politikk", "demokrati"],
  openGraph: {
    title: "Maktspill.no – Politikk uten spin",
    description: "Alle Stortingets avstemninger + AI-genererte kompromissforslag",
    locale: "nb_NO",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="no">
      <body className={`${playfair.variable} ${inter.variable} ${jetbrains.variable} antialiased font-sans`}>
        {children}
      </body>
    </html>
  );
}
