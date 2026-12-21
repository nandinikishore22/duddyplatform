import Link from "next/link";
import { Copy, Crown, Globe, MessageSquare, Sparkles } from "lucide-react";
import { duddyProjectsUrl, duddySignupUrl } from "@/lib/links";

export const metadata = {
  title: "Publish your app",
  description: "Make a Duddy project public and get a marketplace listing with your developer profile.",
};

const steps = [
  {
    icon: Sparkles,
    title: "Build it on Duddy",
    text: "Any project in your workspace can be listed, whether you described it to the AI, dragged it together or imported it from Figma.",
  },
  {
    icon: Globe,
    title: "Make the project public",
    text: "Switch the project to public in Duddy. It gets a listing here with its screenshots, description and your profile.",
  },
  {
    icon: Copy,
    title: "Choose what people can do",
    text: "Let people take a copy of the project to use or adapt, or keep it as a showcase that only invites messages.",
  },
  {
    icon: MessageSquare,
    title: "Hear from customers",
    text: "Signed-in Duddy users can message you from your listing or profile about custom work.",
  },
];

export default function PublishPage() {
  return (
    <div className="container-page pt-10">
      <div className="max-w-2xl">
        <p className="eyebrow">For developers</p>
        <h1 className="text-ink mt-2 text-4xl font-bold tracking-tight">Publish your Duddy app to the marketplace</h1>
        <p className="text-ink-2 mt-3 text-[17px] leading-relaxed">
          Your projects stay private until you decide otherwise. Make one public and it becomes a listing that customers can
          explore, use or contact you about.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={duddyProjectsUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-lg">
            Open my Duddy projects
          </a>
          <a href={duddySignupUrl} target="_blank" rel="noreferrer" className="btn btn-outline btn-lg">
            Start building for free
          </a>
        </div>
      </div>

      <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="bg-accent-soft text-accent flex h-10 w-10 items-center justify-center rounded-xl">
                <step.icon size={20} aria-hidden="true" />
              </span>
              <span className="text-muted text-sm font-semibold tabular-nums">0{index + 1}</span>
            </div>
            <h2 className="text-ink mt-4 text-[17px] font-semibold">{step.title}</h2>
            <p className="text-ink-2 mt-1.5 text-sm leading-relaxed">{step.text}</p>
          </li>
        ))}
      </ol>

      <section id="premium" className="card border-gold/40 mt-12 scroll-mt-24 p-7 sm:p-9">
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <p className="text-gold flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase">
              <Crown size={13} aria-hidden="true" />
              Premium placement
            </p>
            <h2 className="text-ink mt-2 text-2xl font-bold tracking-tight">Be the first developer customers see</h2>
            <p className="text-ink-2 mt-3 text-[15px] leading-relaxed">
              Premium developers appear in the sponsored row at the top of the home page and the developer directory, and
              their apps can be featured in the spotlight. Sponsored placements are always labelled.
            </p>
            <a href="https://duddy.io/contact-us" target="_blank" rel="noreferrer" className="btn btn-primary mt-6">
              Ask about premium placement
            </a>
          </div>
          <ul className="text-ink-2 space-y-3 text-[15px]">
            <li className="border-line border-b pb-3">Spotlight banner on the home page</li>
            <li className="border-line border-b pb-3">Premium developers row, above the charts</li>
            <li className="border-line border-b pb-3">Premium badge on your profile and listings</li>
            <li>Listed first in the developer directory</li>
          </ul>
        </div>
      </section>

      <p className="text-muted mt-8 text-sm">
        Looking for an app instead?{" "}
        <Link href="/apps" className="text-accent font-semibold hover:underline">
          Browse the marketplace
        </Link>
      </p>
    </div>
  );
}
