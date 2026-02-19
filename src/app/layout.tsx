import type {Metadata} from 'next';
import './globals.css';
import '../styles/patent-ui.css';

export const metadata: Metadata = {
  title: 'IntelliPatent AI - AI-Powered Patent Analysis Platform',
  description: 'Upload patents, identify similarity, and discover innovation white spaces with advanced AI-powered intellectual property analysis.',
  keywords: 'patent analysis, AI, prior art search, novelty assessment, patent similarity, IP analytics',
  authors: [{ name: 'IntelliPatent AI Team' }],
  openGraph: {
    title: 'IntelliPatent AI',
    description: 'AI-powered patent analysis and similarity search platform',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#2563eb" />
      </head>
      <body className="font-body antialiased min-h-screen bg-background">{children}</body>
    </html>
  );
}
