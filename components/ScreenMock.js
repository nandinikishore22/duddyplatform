// Stylised phone screens drawn with plain elements, tinted with each app's colours.
// They stand in for real screenshots until listings carry uploaded images.

const ink = "#1c1b22";
const soft = "#e6e4ee";
const softer = "#f1f0f6";

function Line({ w = "100%", h = 6, color = soft, className = "" }) {
  return <span className={`block rounded-full ${className}`} style={{ width: w, height: h, background: color }} />;
}

function Header({ title, a }) {
  return (
    <div className="flex items-center justify-between px-3 pt-2 pb-2">
      <span className="truncate text-[10px] font-bold" style={{ color: ink }}>
        {title}
      </span>
      <span className="h-4 w-4 rounded-full" style={{ background: a, opacity: 0.25 }} />
    </div>
  );
}

function TabBar({ a }) {
  return (
    <div className="mt-auto flex items-center justify-around border-t px-3 py-2" style={{ borderColor: soft }}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="h-3 w-3 rounded-[4px]" style={{ background: i === 0 ? a : soft }} />
      ))}
    </div>
  );
}

function Feed({ a, b, title }) {
  return (
    <>
      <Header title={title} a={a} />
      <div className="flex flex-col gap-2 px-3">
        {[0, 1].map((i) => (
          <div key={i} className="overflow-hidden rounded-lg" style={{ background: softer }}>
            <div className="h-14" style={{ background: `linear-gradient(135deg, ${i ? b : a}, ${i ? a : b})`, opacity: 0.9 }} />
            <div className="flex flex-col gap-1.5 p-2">
              <Line w="70%" color={ink} h={5} />
              <Line w="90%" h={4} />
            </div>
          </div>
        ))}
      </div>
      <TabBar a={a} />
    </>
  );
}

function List({ a, title }) {
  return (
    <>
      <Header title={title} a={a} />
      <div className="mx-3 mb-2 h-5 rounded-full" style={{ background: softer }} />
      <div className="flex flex-col gap-2.5 px-3">
        {[62, 48, 70, 54, 66].map((w, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="h-6 w-6 shrink-0 rounded-full" style={{ background: a, opacity: 0.18 + i * 0.12 }} />
            <span className="flex flex-1 flex-col gap-1">
              <Line w={`${w}%`} color={ink} h={5} />
              <Line w={`${w - 20}%`} h={4} />
            </span>
            {i < 2 && <span className="h-3 w-7 rounded-full" style={{ background: a }} />}
          </div>
        ))}
      </div>
      <TabBar a={a} />
    </>
  );
}

function Chart({ a, b, title }) {
  const bars = [38, 62, 45, 80, 56, 92, 68];
  return (
    <>
      <Header title={title} a={a} />
      <div className="mx-3 rounded-lg p-2.5 text-white" style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
        <Line w="40%" h={4} color="rgba(255,255,255,.6)" />
        <Line w="62%" h={9} color="#fff" className="mt-1.5" />
      </div>
      <div className="mx-3 mt-3 flex h-20 items-end gap-1.5">
        {bars.map((h, i) => (
          <span key={i} className="flex-1 rounded-t-[3px]" style={{ height: `${h}%`, background: a, opacity: i === 5 ? 1 : 0.35 }} />
        ))}
      </div>
      <div className="mx-3 mt-3 grid grid-cols-2 gap-2">
        {[0, 1].map((i) => (
          <div key={i} className="flex flex-col gap-1.5 rounded-lg p-2" style={{ background: softer }}>
            <Line w="50%" h={4} />
            <Line w="70%" h={6} color={ink} />
          </div>
        ))}
      </div>
      <TabBar a={a} />
    </>
  );
}

function Detail({ a, b }) {
  return (
    <>
      <div className="h-[38%]" style={{ background: `linear-gradient(160deg, ${a}, ${b})` }}>
        <div className="flex justify-between p-3">
          <span className="h-4 w-4 rounded-full bg-white/40" />
          <span className="h-4 w-4 rounded-full bg-white/40" />
        </div>
      </div>
      <div className="-mt-3 flex flex-1 flex-col gap-2 rounded-t-xl bg-white px-3 pt-3">
        <Line w="65%" h={8} color={ink} />
        <Line w="35%" h={5} color={a} />
        <Line w="100%" h={4} className="mt-1" />
        <Line w="92%" h={4} />
        <Line w="78%" h={4} />
        <div className="mt-1 flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-4 flex-1 rounded-md" style={{ background: softer }} />
          ))}
        </div>
        <span className="mt-auto mb-3 block h-7 rounded-lg" style={{ background: a }} />
      </div>
    </>
  );
}

function Chat({ a, title }) {
  const bubbles = [
    [false, 62],
    [true, 48],
    [false, 74],
    [true, 56],
    [false, 40],
  ];
  return (
    <>
      <Header title={title} a={a} />
      <div className="flex flex-1 flex-col gap-2 px-3">
        {bubbles.map(([mine, w], i) => (
          <span
            key={i}
            className={`block h-6 rounded-xl ${mine ? "self-end rounded-br-sm" : "self-start rounded-bl-sm"}`}
            style={{ width: `${w}%`, background: mine ? a : softer }}
          />
        ))}
      </div>
      <div className="m-3 flex items-center gap-2">
        <span className="h-6 flex-1 rounded-full" style={{ background: softer }} />
        <span className="h-6 w-6 rounded-full" style={{ background: a }} />
      </div>
    </>
  );
}

function MapScreen({ a }) {
  return (
    <>
      <div className="relative flex-1 overflow-hidden" style={{ background: "#e3ecdf" }}>
        <span className="absolute top-0 left-[30%] h-full w-2 rotate-12 bg-white/90" />
        <span className="absolute top-[42%] left-0 h-2 w-full -rotate-6 bg-white/90" />
        <span className="absolute top-0 left-[68%] h-full w-1.5 -rotate-6 bg-white/80" />
        <span className="absolute top-[12%] left-[8%] h-10 w-12 rounded-md" style={{ background: "#cfe0f2" }} />
        <span className="absolute top-[34%] left-[44%] flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow" style={{ background: a }}>
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
        </span>
      </div>
      <div className="-mt-3 flex flex-col gap-2 rounded-t-xl bg-white px-3 pt-3 pb-3">
        <Line w="30%" h={3} className="mx-auto" />
        <Line w="60%" h={7} color={ink} />
        <Line w="85%" h={4} />
        <span className="mt-1 block h-7 rounded-lg" style={{ background: a }} />
      </div>
    </>
  );
}

function Player({ a, b, title }) {
  return (
    <>
      <Header title={title} a={a} />
      <div className="flex flex-1 flex-col items-center gap-3 px-3">
        <span
          className="mt-3 flex aspect-square w-[68%] items-center justify-center rounded-full"
          style={{ background: `conic-gradient(${a} 0 68%, ${soft} 68% 100%)` }}
        >
          <span className="flex aspect-square w-[82%] flex-col items-center justify-center gap-1.5 rounded-full bg-white">
            <Line w="46%" h={9} color={ink} />
            <Line w="30%" h={4} />
          </span>
        </span>
        <Line w="50%" h={6} color={ink} />
        <Line w="34%" h={4} />
        <div className="mt-1 flex items-center gap-3">
          <span className="h-5 w-5 rounded-full" style={{ background: softer }} />
          <span className="h-9 w-9 rounded-full" style={{ background: `linear-gradient(135deg, ${a}, ${b})` }} />
          <span className="h-5 w-5 rounded-full" style={{ background: softer }} />
        </div>
      </div>
      <TabBar a={a} />
    </>
  );
}

function Grid({ a, b, title }) {
  return (
    <>
      <Header title={title} a={a} />
      <div className="mb-2 flex gap-1.5 px-3">
        {[true, false, false].map((on, i) => (
          <span key={i} className="h-4 w-10 rounded-full" style={{ background: on ? a : softer }} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 px-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="overflow-hidden rounded-lg" style={{ background: softer }}>
            <div className="h-11" style={{ background: `linear-gradient(135deg, ${a}, ${b})`, opacity: 0.35 + i * 0.18 }} />
            <div className="flex flex-col gap-1 p-1.5">
              <Line w="80%" h={4} color={ink} />
              <Line w="40%" h={4} color={a} />
            </div>
          </div>
        ))}
      </div>
      <TabBar a={a} />
    </>
  );
}

function Calendar({ a, title }) {
  return (
    <>
      <Header title={title} a={a} />
      <div className="flex justify-between px-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className="flex h-9 w-5 flex-col items-center justify-center gap-1 rounded-md"
            style={{ background: i === 2 ? a : "transparent" }}
          >
            <span className="h-1 w-2 rounded-full" style={{ background: i === 2 ? "rgba(255,255,255,.7)" : soft }} />
            <span className="h-1.5 w-2.5 rounded-full" style={{ background: i === 2 ? "#fff" : ink }} />
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2 px-3">
        {[0.95, 0.55, 0.3].map((opacity, i) => (
          <div key={i} className="flex gap-2 rounded-lg p-2" style={{ background: softer }}>
            <span className="w-1 rounded-full" style={{ background: a, opacity }} />
            <span className="flex flex-1 flex-col gap-1.5">
              <Line w={`${70 - i * 12}%`} h={5} color={ink} />
              <Line w="45%" h={4} />
            </span>
          </div>
        ))}
      </div>
      <TabBar a={a} />
    </>
  );
}

function Profile({ a, b }) {
  return (
    <>
      <div className="flex flex-col items-center gap-2 px-3 pt-5">
        <span className="h-12 w-12 rounded-full" style={{ background: `linear-gradient(135deg, ${a}, ${b})` }} />
        <Line w="46%" h={7} color={ink} />
        <Line w="30%" h={4} />
      </div>
      <div className="mx-3 mt-3 grid grid-cols-3 gap-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1 rounded-lg py-2" style={{ background: softer }}>
            <Line w="50%" h={6} color={a} />
            <Line w="60%" h={3} />
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2.5 px-3">
        {[58, 72, 50].map((w, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-[5px]" style={{ background: softer }} />
            <Line w={`${w}%`} h={5} />
          </div>
        ))}
      </div>
      <TabBar a={a} />
    </>
  );
}

const variants = {
  feed: Feed,
  list: List,
  chart: Chart,
  detail: Detail,
  chat: Chat,
  map: MapScreen,
  player: Player,
  grid: Grid,
  calendar: Calendar,
  profile: Profile,
};

const labels = {
  feed: "Home feed",
  list: "List",
  chart: "Insights",
  detail: "Details",
  chat: "Chat",
  map: "Map",
  player: "Timer",
  grid: "Catalogue",
  calendar: "Schedule",
  profile: "Profile",
};

export function screenLabel(variant) {
  return labels[variant] ?? "Screen";
}

export function ScreenMock({ app, variant, width = 200, className = "" }) {
  const Screen = variants[variant] ?? List;
  return (
    <div
      role="img"
      aria-label={`${app.name}, ${screenLabel(variant)} screen (illustration)`}
      className={`shrink-0 overflow-hidden rounded-[22px] border-[5px] border-[#0f0e13] bg-white shadow-lg ${className}`}
      style={{ width, aspectRatio: "9 / 18.5" }}
    >
      <div className="flex h-full flex-col" aria-hidden="true">
        <div className="flex justify-center pt-1.5">
          <span className="h-1.5 w-10 rounded-full bg-[#0f0e13]" />
        </div>
        <Screen a={app.colors[0]} b={app.colors[1]} title={app.name} />
      </div>
    </div>
  );
}
