import Link from "next/link";
import { AppFrame } from "@/components/AppFrame";

export default function NotFound() {
  return (
    <AppFrame>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-moss">
        That clover wilted.
      </h1>
      <Link href="/" className="mt-6 text-leaf">
        Back to today
      </Link>
    </AppFrame>
  );
}
