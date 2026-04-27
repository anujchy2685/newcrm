import { Toaster } from "@/components/ui/sonner";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { RouterProvider } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { router } from "./routes";

function InnerApp() {
  const { loginStatus, identity } = useInternetIdentity();
  const isAuthenticated = loginStatus === "success" && identity !== undefined;

  return <RouterProvider router={router} context={{ isAuthenticated }} />;
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <InnerApp />
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  );
}
