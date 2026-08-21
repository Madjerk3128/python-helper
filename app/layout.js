import './globals.css';

export const metadata = {
  title: 'Python Helper – GE5153 Python Programming Exam Prep',
  description: 'Premium AI-powered exam preparation platform for GE5153. Question papers, answer keys, revision questions, predicted 2-mark questions, and an AI doubt solver.',
  keywords: 'GE5153, Python programming, exam preparation, Anna University, revision, AI doubt solver',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}
