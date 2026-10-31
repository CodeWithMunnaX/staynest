import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BedDouble, Baby, CalendarDays, Info, Sofa } from "lucide-react";
import { PROPERTY_TYPES } from "@/lib/categories";
import { Button, GoogleIcon, TextLink } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Accordion, Checkbox, Radio, Toggle } from "@/components/ui/Controls";
import { Callout, Chip, MapChip, SleepTile, Tile, Tooltip } from "@/components/ui/Display";
import { CategoryTabs, PillTabs } from "@/components/Tabs";
import { PriceRows } from "@/components/PriceRows";

export const metadata: Metadata = { title: "Design system" };

const COLORS: [string, string][] = [
  ["Primary 01", "#F6475F"], ["Primary 02", "#FF385C"], ["Shade 01", "#FFFFFF"], ["Shade 02", "#222222"],
  ["Neutral 01", "#F7F7F7"], ["Neutral 02", "#EBEBEB"], ["Neutral 03", "#DDDDDD"], ["Neutral 04", "#D3D3D3"],
  ["Neutral 05", "#C2C2C2"], ["Neutral 06", "#B0B0B0"], ["Neutral 07", "#717171"], ["Neutral 08", "#5E5E5E"],
  ["Error 01", "#FEF8F6"], ["Error 02", "#C13515"], ["Accent 01", "#F6D7DF"], ["Accent 02", "#D03660"],
  ["Discounts", "#008A05"], ["Link", "#004CC4"],
];

const TYPE: [string, string][] = [
  ["Header/22pt Semibold", "text-xl font-semibold"],
  ["Header/22pt Regular", "text-xl"],
  ["Body Copy/18pt Semibold", "text-lg font-semibold"],
  ["Body Copy/18pt Regular", "text-lg"],
  ["Body Copy/16pt Semibold", "text-base font-semibold"],
  ["Body Copy/16pt Regular", "text-base"],
  ["Body Copy/14pt Semibold", "text-sm font-semibold"],
  ["Body Copy/14pt Regular", "text-sm"],
  ["Body Copy/13pt Regular", "text-13"],
  ["Body Copy/12pt Semibold", "text-xs font-semibold"],
  ["Mirco Text/10pt Semibold", "text-micro font-semibold"],
];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b border-neutral-03 py-12">
      <h2 className="mb-1 text-[32px] font-medium">{title}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

const label = "mb-3 text-xs font-medium text-[#9747FF]";

export default function DesignSystemPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-10">
      <h1 className="text-[40px] font-semibold">StayNest UI Kit</h1>
      <p className="text-base text-neutral-07">Every component used in this app, built from the Figma community kit.</p>

      <Block title="Colors">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {COLORS.map(([n, hex]) => (
            <div key={n}>
              <div className="h-16 rounded-lg border border-neutral-03" style={{ background: hex }} />
              <p className="mt-2 text-xs font-semibold">{n}</p>
              <p className="text-xs text-neutral-07">{hex}</p>
            </div>
          ))}
          {["bg-gradient-01", "bg-gradient-02", "bg-gradient-03"].map((g, i) => (
            <div key={g}>
              <div className={`h-16 rounded-lg ${g}`} />
              <p className="mt-2 text-xs font-semibold">Gradient 0{i + 1}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {["shadow-elevation-01", "shadow-elevation-02", "shadow-elevation-03"].map((s, i) => (
            <div key={s} className={`grid h-24 place-items-center rounded-xl bg-shade-01 text-sm ${s}`}>
              Elevation 0{i + 1}
            </div>
          ))}
        </div>
      </Block>

      <Block title="Typography">
        <div className="space-y-3">
          {TYPE.map(([n, cls]) => (
            <div key={n} className="flex items-baseline gap-6">
              <span className="w-52 shrink-0 text-xs text-neutral-07">{n}</span>
              <span className={cls}>Where are you going?</span>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Buttons">
        <p className={label}>Primary · Secondary · Tertiary</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Button>Button</Button>
          <Button variant="secondary">Button</Button>
          <Button variant="tertiary">Button</Button>
          <Button loading>Button</Button>
          <Button variant="secondary" loading>Button</Button>
          <Button variant="tertiary" icon={<GoogleIcon />}>Button</Button>
          <Button disabled>Button</Button>
          <Button variant="secondary" disabled>Button</Button>
          <Button variant="tertiary" disabled>Button</Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-4">
          <Button size="small">Button</Button>
          <Button size="small" variant="secondary">Button</Button>
          <Button size="small" variant="tertiary">Button</Button>
        </div>
        <p className={`${label} mt-8`}>Links</p>
        <div className="flex flex-wrap gap-6 text-sm">
          <TextLink href="/ui" className="no-underline">Cleaning fee</TextLink>
          <TextLink href="/ui" className="no-underline">Show more ›</TextLink>
          <TextLink href="/ui">Show</TextLink>
          <TextLink href="/ui" tone="blue">Terms of Service</TextLink>
        </div>
      </Block>

      <Block title="Chips">
        <p className={label}>Chips</p>
        <div className="flex flex-wrap gap-4">
          <Chip>1</Chip>
          <Chip className="border-shade-02">1</Chip>
          <Chip className="ring-2 ring-shade-02 ring-offset-2">1</Chip>
          <Chip selected>1</Chip>
        </div>
        <p className={`${label} mt-8`}>Map Chips</p>
        <div className="flex flex-wrap gap-4">
          <MapChip price="$99" />
          <MapChip price="$99" active />
          <MapChip price="$99" visited />
          <MapChip price="$99" saved />
        </div>
      </Block>

      <Block title="Tabs">
        <p className={label}>Underline Tabs</p>
        <CategoryTabs active="Domes" />
        <p className={`${label} mt-8`}>Pill Tabs</p>
        <PillTabs tabs={["Choose dates", "I'm flexible"]} defaultValue="I'm flexible" />
      </Block>

      <Block title="Tiles">
        <p className={label}>Property Type</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PROPERTY_TYPES.map((p, i) => (
            <Tile key={p.label} icon={p.icon} label={p.label} selected={i === 0} />
          ))}
        </div>
        <p className={`${label} mt-8`}>Sleep Areas</p>
        <div className="flex flex-wrap gap-4">
          <SleepTile icon={BedDouble} name="Bedroom 1" beds="1 queen bed" />
          <SleepTile icon={Baby} name="Bedroom 2" beds="1 crib" />
          <SleepTile icon={Sofa} name="Living room" beds="1 sofa bed" />
        </div>
      </Block>

      <Block title="Inputs">
        <div className="grid gap-6 sm:grid-cols-2">
          <Input placeholder="Placeholder text" />
          <Input placeholder="Placeholder text" helper="Optional helper text" />
          <Input label="Label" placeholder="Placeholder text" icon={<CalendarDays className="size-4" />} />
          <Input label="Label" defaultValue="Filling the input with real text" helper="Optional helper text" />
          <Input label="Label" placeholder="Placeholder text" error="Error message" />
          <Textarea label="Message the host" placeholder="Optional placeholder text" />
        </div>
      </Block>

      <Block title="Drop Down">
        <div className="grid gap-6 sm:grid-cols-3">
          <Select defaultValue="a">
            <option value="a">Placeholder text</option>
            <option>Option two</option>
          </Select>
          <Select label="Label" defaultValue="a">
            <option value="a">Placeholder text</option>
            <option>Option two</option>
          </Select>
          <Select icon={<Info className="size-4" />} defaultValue="a">
            <option value="a">Placeholder text</option>
            <option>Option two</option>
          </Select>
        </div>
      </Block>

      <Block title="Checkbox · Radio · Toggle">
        <div className="grid gap-10 sm:grid-cols-3">
          <div className="space-y-4">
            <Checkbox label="Wifi" defaultChecked />
            <Checkbox label="Kitchen" />
            <Checkbox label="Disabled" disabled />
          </div>
          <div className="space-y-4">
            <Radio name="demo" label="Entire home" defaultChecked />
            <Radio name="demo" label="Private room" />
            <Radio name="demo" label="Shared room" />
          </div>
          <div className="space-y-4">
            <Toggle label="Instant Book" defaultChecked />
            <Toggle label="Self check-in" />
          </div>
        </div>
      </Block>

      <Block title="Tooltip · Callouts">
        <div className="mb-10">
          <Tooltip text="Your booking is protected">
            <Button size="small" variant="tertiary">Hover me</Button>
          </Tooltip>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <Callout title="This is a rare find.">Hope&apos;s place on StayNest is usually fully booked.</Callout>
          <Callout title="Lower price." icon="tag">Your dates are $40 less than the avg. nightly rate.</Callout>
          <Callout title="Free cancellation" icon="clock">for 48 hours.</Callout>
        </div>
      </Block>

      <Block title="Cards · Accordion">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="rounded-xl border border-neutral-03 p-6 shadow-elevation-03">
            <PriceRows listing={{ pricePerNight: 500, cleaningFee: 200, serviceFee: 0 }} nights={5} />
          </div>
          <Accordion
            items={[
              { q: "What is NestCover?", a: "NestCover is comprehensive protection included for free with every booking." },
              { q: "House rules", a: "Check-in after 3:00 PM." },
            ]}
          />
        </div>
      </Block>
    </div>
  );
}
