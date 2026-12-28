import { IconMaker } from "@/components/IconMaker";

export const metadata = {
  title: "App icon maker",
  description: "Make an app icon and download it in the sizes Android, iOS and the web need.",
};

export default function IconMakerPage() {
  return (
    <div className="container-page pt-8">
      <div className="max-w-4xl">
        <p className="eyebrow">For developers</p>
        <h1 className="text-ink mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">App icon maker</h1>
        <p className="text-ink-2 mt-2 text-base leading-relaxed">
          Pick a colour and an icon, or use your own image. Download one zip with every size Android, iOS and the web need.
        </p>
      </div>
      <IconMaker />
    </div>
  );
}
