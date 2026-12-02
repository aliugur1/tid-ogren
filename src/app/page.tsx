import { Roadmap } from "@/components/Roadmap";
import { getContent } from "@/lib/content";

export default function Home() {
  return <Roadmap units={getContent().units} />;
}
