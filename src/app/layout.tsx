import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SDU Startup Club Platform",
    template: "%s | SDU Startup Club",
  },
  description: "Platform for SDU University students to submit, review, and grow startup ideas.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  openGraph: {
    title: "SDU Startup Club Platform",
    description: "A warm, rigorous home for student founders at SDU University.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                try {
                  var theme = window.localStorage.getItem("sdu-public-theme");
                  if (theme === "dark") {
                    document.documentElement.dataset.theme = "public-dark";
                    document.documentElement.style.background = "#0C0C10";
                  } else {
                    document.documentElement.style.background = "#EAF5FF";
                  }
                } catch (_) {}
              })();
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
