import { loadContent } from "../src/lib/content";

const { signs, units } = loadContent("dev");
console.log(`content ok: ${signs.length} signs, ${units.length} units`);
