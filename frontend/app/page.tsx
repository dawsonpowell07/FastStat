import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center">
      <h1 className="text-2xl font-bold">FastStat</h1>
      <Button variant={"link"} asChild>
        <Link href="/dashboard">Go To Dashboard</Link>
      </Button>
    </main>
  );
}
