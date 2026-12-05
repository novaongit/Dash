import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ProgressProvider } from "@/components/ProgressProvider";
import { SearchProvider } from "@/components/SearchProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSearchIndex, getSemanticCorpus } from "@/lib/content";

export const metadata: Metadata = {
  title: {
    default: "Dash — Learn Tech Foundations Without Jargon",
    template: "%s · Dash",
  },
  description:
    "A calm, beginner-friendly learning map for DevOps and AI/ML with short explanations, visual diagrams, and cross-domain connections.",
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var stored = localStorage.getItem('dash_theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const searchItems = getSearchIndex();
  const semanticCorpus = getSemanticCorpus();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <ThemeProvider>
          <ProgressProvider>
            <SearchProvider items={searchItems} semanticCorpus={semanticCorpus}>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </SearchProvider>
          </ProgressProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
