import './globals.css'

export const metadata = {
  title: 'EDA Microservices Demo',
  description: 'Event-Driven Architecture demonstration with microservices',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
