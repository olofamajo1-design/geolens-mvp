import { Inter, Source_Serif_4 } from "next/font/google";
import Nav from "./components/Nav";
import "./globals.css";

// The two brand fonts from design/tokens.css, loaded by Next.js.
const inter = Inter({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-inter" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], weight: ["700"], variable: "--font-source-serif" });

export const metadata = {
  title: "GeoLens",
  description: "The story behind the news, and where every claim comes from.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${sourceSerif.variable}`}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <Nav />
        {children}
      </body>
    </html>
  );
}
