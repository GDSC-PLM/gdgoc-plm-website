import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { editorButton, editorHeading, editorNotice, editorPrimary } from "@/features/cms/editor-style";
import { signOut, startGoogleSignIn } from "../actions";

const notices: Record<string, string> = {
  denied: "Sign-in was denied. Ask a full administrator to verify your invitation and its expiry.",
  limited: "Too many sign-in attempts. Try again in one minute.",
  unavailable: "CMS sign-in is temporarily unavailable. Try again later or contact your administrator.",
  signout: "Sign-out could not be completed. Try again.",
};

export default async function AdminLogin({ searchParams }: PageProps<"/admin/login">) {
  const { status } = await searchParams;
  const notice = typeof status === "string" && Object.hasOwn(notices, status) ? notices[status] : null;
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
    <section className="mx-auto grid max-w-4xl overflow-hidden rounded-[2rem] border border-border bg-card md:my-16 md:grid-cols-[1fr_0.75fr]">
      <div className="self-center space-y-6 px-6 py-10 sm:p-12">
        <h1 className={editorHeading + " text-balance"}>Administrator <span className="whitespace-nowrap">sign-in</span></h1>
        <p className="max-w-sm leading-relaxed text-[#c9bddc]">Use the Google account approved for the GDGoC PLM CMS.</p>
        {notice && <p role="status" className={editorNotice}>{notice}</p>}
        <form action={startGoogleSignIn}>
          <button className={editorPrimary}>Continue with Google <ArrowRight aria-hidden="true" size={18} /></button>
        </form>
        {(status === "denied" || status === "signout") && (
          <form action={signOut}><button className={editorButton}>Sign out</button></form>
        )}
      </div>
      <div aria-hidden="true" className="relative order-first grid min-h-32 place-items-center overflow-hidden border-b border-border bg-[radial-gradient(ellipse_at_center,#554470_0%,#2b1d40_45%,#171024_90%)] md:order-last md:min-h-96 md:border-b-0 md:border-l">
        <Image src="/home/partners/asset-orbit1.svg" alt="" fill className="object-cover opacity-70" sizes="(min-width:768px) 380px, 100vw" />
        <Image src="/home/hero/img8PointCompassStarSvg.svg" width={96} height={96} alt="" className="relative size-16 md:size-24" />
      </div>
    </section>
    </main>
  );
}
