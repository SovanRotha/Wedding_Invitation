import { Divider } from "@/components/ornaments/Ornaments";
import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="paper flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <h1 className="text-5xl">This page is not in the invitation</h1>
      <Divider className="my-8" />
      <LinkButton href="/">Go to the invitation</LinkButton>
    </main>
  );
}
