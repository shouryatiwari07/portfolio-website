import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const soriaFont = localFont({
  src: "../../public/soria-font.ttf",
  variable: "--font-soria",
  display: "swap",
});

const vercettiFont = localFont({
  src: "../../public/Vercetti-Regular.woff",
  variable: "--font-vercetti",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 1,
  themeColor: "#0690d4",
};

export const metadata: Metadata = {
  title: "Shourya Tiwari",
  description:
    "Systems & AI Developer — C, C++, low-level mechanics, autonomous agents, and 3D WebGL experiences.",
  authors: [{ name: "Shourya Tiwari" }],
  keywords: [
    "Shourya Tiwari",
    "Systems Developer",
    "C",
    "C++",
    "AI Coding",
    "Three.js",
    "React Three Fiber",
    "Next.js",
    "TypeScript",
    "Portfolio",
  ],
  openGraph: {
    title: "Shourya Tiwari — Systems & AI Developer",
    description:
      "C & C++ foundations, AI coding systems, DevOS, Master Blaster Motion, and interactive 3D web experiences.",
    siteName: "Shourya Tiwari Portfolio",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="overscroll-y-none" suppressHydrationWarning>
      <head>
        {/* Paint the saved theme colour before React loads, so a reload never flashes white. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=JSON.parse(localStorage.getItem("theme-storage")||"null");var c=t&&t.state&&t.state.theme&&t.state.theme.color;if(c)document.documentElement.style.setProperty("--theme-bg",c)}catch(e){}`,
          }}
        />
      </head>
      <body
        className={`${soriaFont.variable} ${vercettiFont.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
