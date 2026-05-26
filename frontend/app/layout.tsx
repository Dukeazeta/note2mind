import type { Metadata } from 'next';
import { Providers } from '@/components/providers';
import './globals.css';
import './components.css';

export const metadata: Metadata = {
  title: 'Note2Mind — Transform notes into mind maps',
  description:
    'Upload your study notes and let AI generate interactive mind maps, summaries, flashcards, and quizzes. Built for students who think visually.',
  openGraph: {
    title: 'Note2Mind',
    description: 'AI-powered note-to-mindmap study tool for students',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
