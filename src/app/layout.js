import "./globals.css";

export const metadata = {
  title: "Sahaay AI | Recovery Support",
  description: "A private recovery-support and crisis-action companion.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
