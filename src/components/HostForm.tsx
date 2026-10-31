"use client";

import { useActionState, useState } from "react";
import { createListing } from "@/app/actions";
import { AMENITIES, CATEGORIES, PLACE_TYPES, PROPERTY_TYPES } from "@/lib/categories";
import { Button } from "./ui/Button";
import { Checkbox, Counter, Radio, Toggle } from "./ui/Controls";
import { Input, Select, Textarea } from "./ui/Input";
import { Divider, Tile } from "./ui/Display";

const step = "text-xl font-semibold";

export function HostForm() {
  const [state, action, pending] = useActionState(createListing, undefined);
  const [propertyType, setPropertyType] = useState("");
  const f = state?.fields ?? {};

  return (
    <form action={action} className="space-y-12">
      <input type="hidden" name="propertyType" value={propertyType} />

      <section>
        <h2 className={step}>Which of these best describes your place?</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PROPERTY_TYPES.map((p) => (
            <Tile
              key={p.label}
              icon={p.icon}
              label={p.label}
              selected={propertyType === p.label}
              onClick={() => setPropertyType(p.label)}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className={step}>What type of place will guests have?</h2>
        <div className="mt-6 space-y-5">
          {PLACE_TYPES.map((p, i) => (
            <Radio key={p.label} name="placeType" value={p.label} label={p.label} description={p.description} defaultChecked={i === 0} />
          ))}
        </div>
      </section>

      <section>
        <h2 className={step}>Share some basics about your place</h2>
        <div className="mt-2 divide-y divide-neutral-03">
          <Counter label="Guests" name="guests" min={1} defaultValue={4} />
          <Counter label="Bedrooms" name="bedrooms" min={1} defaultValue={2} />
          <Counter label="Beds" name="beds" min={1} defaultValue={2} />
          <Counter label="Bathrooms" name="baths" min={1} defaultValue={1} />
        </div>
      </section>

      <section>
        <h2 className={step}>Tell guests what your place has to offer</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {AMENITIES.map((a) => (
            <Checkbox key={a} name="amenities" value={a} label={a} defaultChecked={["Wifi", "Kitchen"].includes(a)} />
          ))}
        </div>
      </section>

      <Divider />

      <section className="space-y-3">
        <h2 className={`${step} mb-6`}>Now, let&apos;s describe your place</h2>
        <Input label="Title" name="title" defaultValue={f.title} placeholder="Cozy cabin with lake views" maxLength={80} />
        <Textarea
          name="description"
          defaultValue={f.description}
          placeholder="Optional — what makes your place special?"
          maxLength={2000}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="City" name="city" defaultValue={f.city} placeholder="Manali" />
          <Input label="Country" name="country" defaultValue={f.country} placeholder="India" />
        </div>
        <Select label="Category" name="category" defaultValue="Trending">
          {CATEGORIES.map((c) => (
            <option key={c.label}>{c.label}</option>
          ))}
        </Select>
        <Input
          label="Price per night (USD)"
          name="price"
          type="number"
          min={10}
          max={10000}
          defaultValue={f.price ?? "120"}
        />
        <Textarea
          name="images"
          defaultValue={f.images}
          placeholder="Photo URLs (https://…), one per line. Leave empty to use a sample photo."
          helper="Up to 10 photos."
        />
      </section>

      <Toggle name="instantBook" label="Instant Book" description="Guests can book automatically." defaultChecked />

      {state?.error && (
        <p role="alert" className="rounded-lg border border-error-02 bg-error-01 px-4 py-3 text-sm text-error-02">
          {state.error}
        </p>
      )}

      <div className="flex justify-end border-t border-neutral-03 pt-6">
        <Button type="submit" variant="secondary" loading={pending} className="sm:w-auto sm:px-10">
          Publish listing
        </Button>
      </div>
    </form>
  );
}
