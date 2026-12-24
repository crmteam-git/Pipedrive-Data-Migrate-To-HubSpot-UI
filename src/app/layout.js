import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "Pipedrive Migrate",
  description: "Migrate your Pipedrive data to HubSpot",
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
