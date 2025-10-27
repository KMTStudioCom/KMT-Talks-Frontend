import Footer from "@/components/Footer";
import dynamic from "next/dynamic";
const Nav = dynamic(() => import("@/components/Nav"), {
  loading: () => (
    <nav className="shadow-simple bg-surface-1/97.5 sticky top-0 z-10 h-14 w-full backdrop-blur-sm"></nav>
  ),
});
import BreadcrumbNav from "@/components/BreadcrumbNav";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-svh flex-col">
      <Nav />
      <main className="grow pt-4 pb-8">
        <BreadcrumbNav />
        {children}
      </main>
      <Footer />
    </div>
  );
}
