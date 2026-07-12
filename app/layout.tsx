import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans, Great_Vibes } from "next/font/google";
import "./globals.css";
import Providers from "@/components/provider";
import { Toaster } from "@/components/ui/sonner";
import { Toaster as HotToaster } from "react-hot-toast";
import Script from "next/script";

const cormorant = Cormorant_Garamond({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const greatVibes = Great_Vibes({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-great-vibes",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'),
  alternates: {
    canonical: './',
  },
  title: {
    default: "The Uphaar Box | Handcrafted Resin Art & Aesthetic Gifts",
    template: "%s | The Uphaar Box",
  },
  description: "Discover exclusive handcrafted resin art, luxury soy candles, concrete homeware, and curated gift hampers. Shop unique, aesthetic gifts for birthdays, weddings, and corporate events.",
  keywords: [
    "Resin Art",
    "Handmade Gifts",
    "Luxury Soy Candles",
    "Concrete Decor",
    "Gift Hampers India",
    "Personalized Gifts",
    "Corporate Gifting",
    "Aesthetic Home Decor",
    "Resin Clocks",
    "Wedding Favors"
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "The Uphaar Box",
    title: "The Uphaar Box | Handcrafted Resin Art & Aesthetic Gifts",
    description: "Discover exclusive handcrafted resin art, luxury soy candles, concrete homeware, and curated gift hampers.",
    url: './',
    images: [
      {
        url: '/logo-new.png',
        width: 800,
        height: 600,
        alt: 'The Uphaar Box',
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Uphaar Box | Handcrafted Resin Art & Aesthetic Gifts",
    description: "Discover exclusive handcrafted resin art, luxury soy candles, concrete homeware, and curated gift hampers.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${cormorant.variable} ${plusJakarta.variable} ${greatVibes.variable} bg-background text-text antialiased overflow-x-hidden`}
        suppressHydrationWarning
      >
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-KCCCSWW4"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <Providers>{children}</Providers>
        <Toaster />
        <HotToaster position="top-center" />
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-KCCCSWW4');`,
          }}
        />
      </body>
    </html>
  );
}
