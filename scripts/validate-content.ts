import { getContentStore } from "../src/lib/content";

try {
  const store = getContentStore();
  console.log(
    `Content valid: ${store.niches.length} niches, ${store.domainMap.size} domains, ${store.concepts.length} concepts.`
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
