import { notFound } from "next/navigation";
import { Showcase } from "./showcase";

// Component playground for the e2e tests; never served in production.
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Showcase />;
}
