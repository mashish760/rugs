import Layout_Comp from "./Layout_Comp";

export const metadata = {
  title: "SMORIENTALRUGS",
  description: "SM Oriental Rugs - Carpets",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Layout_Comp>{children}</Layout_Comp>
      </body>
    </html>
  );
}
