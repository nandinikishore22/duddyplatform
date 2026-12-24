import { IconMaker } from "@/components/IconMaker";

export const metadata = {
  title: "App icon maker",
  description: "Make an app icon and download it in the sizes Android, iOS and the web need.",
};

export default function IconMakerPage() {
  return (
    <div className="container-page pt-10">
      <div className="max-w-2xl">
        <p className="eyebrow">For developers</p>
        <h1 className="text-ink mt-2 text-4xl font-bold tracking-tight">App icon maker</h1>
        <p className="text-ink-2 mt-3 text-[17px] leading-relaxed">
          Pick a style, a colour and an icon, or use your own image. Download one zip with the icon in every size Android,
          iOS and the web need.
        </p>
      </div>
      <IconMaker />
    </div>
  );
}
