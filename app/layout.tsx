import 'ux4g-web-components/styles.css';
import "./globals.css";
import { Ux4g } from "@/components/Ux4g";
import { PledgeProviders } from "@/components/PledgeProviders";


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <Ux4g/>
        <PledgeProviders>{children}</PledgeProviders>
      </body>
    </html>
  );
}
