import BrandMark from "./BrandMark.jsx";

export default function AuthLayout({ children, footerText }) {
  return (
    <main className="theme-page flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8">
      <section className="w-full max-w-[440px]">
        <div className="mb-7 flex flex-col items-center text-center">
          <BrandMark />
          <p className="theme-heading mt-3 text-xl font-semibold tracking-tight">Samvaad</p>
        </div>
        <div className="theme-card rounded-2xl border p-6 sm:p-10">
          {children}
        </div>
        <p className="theme-copy mt-6 text-center text-sm">
          {footerText ?? "A considered space for thoughtful conversations."}
        </p>
      </section>
    </main>
  );
}
