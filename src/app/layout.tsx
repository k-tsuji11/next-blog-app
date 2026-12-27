import type { Metadata } from "next";
import "./globals.css";

import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
import Header from "@/app/_components/Header";

config.autoAddCss = false;

export const metadata: Metadata = {
  title: "My Blog",
  description: "記事の閲覧・検索ができるブログサイト",
};

type Props = {
  children: React.ReactNode;
};

const RootLayout: React.FC<Props> = ({ children }) => {
  return (
    <html lang="ja">
      <body className="flex min-h-screen flex-col bg-[#F0F6FC] text-slate-800 antialiased">
        <Header />

        <div className="w-full flex-1">
          {children}
        </div>
      </body>
    </html>
  );
};

export default RootLayout;