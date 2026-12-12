import "./globals.css";

export const metadata = {
  title: "BriefReady — Turn vague requests into clear projects",
  description: "AI-powered project requirement analysis for freelancers and teams."
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
