import type { JsonLdData } from "@/lib/structured-data";

export default function JsonLd({ data }: { data: JsonLdData }) {
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}