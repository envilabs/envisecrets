import { docMetadata } from "@/lib/doc-preview";

export const metadata = docMetadata("/send/security");

export default function DocLayout({ children }: { children: React.ReactNode }) {
  return children;
}
