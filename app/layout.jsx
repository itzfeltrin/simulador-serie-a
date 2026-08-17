import './globals.css';

export const metadata = {
  title: 'Simulador Brasileirão Série A',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
