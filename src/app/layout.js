import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "Pipedrive Migrate",
  description: "Migrate your HubSpot data to Pipedrive",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
