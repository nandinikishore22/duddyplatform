import { ShotMaker } from "@/components/ShotMaker";

export const metadata = {
  title: "App screenshot maker",
  description: "Ready app mockups for your store page. Drop in your app screens, change the text and style, and download the set.",
};

export default function ScreenshotMakerPage() {
  return (
    <div className="container-page pt-8">
      <div className="max-w-4xl">
        <p className="eyebrow">For developers</p>
        <h1 className="text-ink mt-1.5 text-3xl font-bold tracking-tight sm:text-4xl">App screenshot maker</h1>
        <p className="text-ink-2 mt-2 text-base leading-relaxed">
          Drop your app screens into ready mockups, set the text and style, and download store screenshots.
        </p>
      </div>
      <ShotMaker />
    </div>
  );
}
