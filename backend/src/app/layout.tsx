import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Yogyakarta Tourism API",
  description: "Backend API for the Yogyakarta tourism recommendation system",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id"><body>{children}</body></html>
  );
}
