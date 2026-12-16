import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./style.css";
import Provider from "../context/VasoolContext";
import "./platform.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "VasoolAI · Recovery workspace" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Provider configured={!!process.env.GEMINI_API_KEY}>
          {children}
        </Provider>
      </body>
    </html>
  );
}
