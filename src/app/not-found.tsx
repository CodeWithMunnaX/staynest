import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-24 sm:px-10">
      <h1 className="text-[64px] font-semibold leading-none">Oops!</h1>
      <p className="mb-8 mt-4 text-xl">We can&apos;t seem to find the page you&apos;re looking for.</p>
      <ButtonLink href="/" variant="secondary" size="small">
        Back to home
      </ButtonLink>
    </div>
  );
}
