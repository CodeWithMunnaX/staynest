import Link from "next/link";
import { Suspense } from "react";
import { Globe } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "./ui/Logo";
import { SearchBar } from "./SearchBar";
import { UserMenu } from "./UserMenu";

async function CurrentUserMenu() {
  const user = await getCurrentUser();
  return <UserMenu user={user && { name: user.name, avatarUrl: user.avatarUrl }} />;
}

/** Navigation — Figma › Navigation (logo · search pill · Become a Host · globe · menu) */
export function Header({ narrow = false, search = true }: { narrow?: boolean; search?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-03 bg-shade-01">
      <div
        className={`mx-auto flex h-20 items-center justify-between gap-4 px-4 sm:px-10 ${
          narrow ? "max-w-[1120px]" : "max-w-[1760px] xl:px-20"
        }`}
      >
        <Link href="/" aria-label="StayNest home" className="shrink-0">
          <span className="lg:hidden">
            <Logo withText={false} />
          </span>
          <span className="hidden lg:block">
            <Logo />
          </span>
        </Link>
        {search && <SearchBar />}
        <div className="flex shrink-0 items-center gap-1">
          <Link
            href="/host/new"
            className="hidden rounded-full px-3 py-3 text-sm font-semibold hover:bg-neutral-01 md:block"
          >
            Become a Host
          </Link>
          <button aria-label="Language" className="hidden rounded-full p-3 hover:bg-neutral-01 md:block">
            <Globe className="size-4" />
          </button>
          <Suspense fallback={<UserMenu user={null} />}>
            <CurrentUserMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
