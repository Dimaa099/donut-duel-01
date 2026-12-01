import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Donut Duel: The 1 kg High-Protein Recipe
// (u-gentle-marten-81-donut-duel-the-1-kg-high-protein-b7874731, pool $2)
// The entry text: one complete donut recipe for 1 kg of high-protein flour.
// The recipe text itself is never changed by the code around it — the
// helpers below only validate it and write it out.

// Gate from the kit's RULES.txt: /output/entry.txt must be UTF-8 text of
// 1 to 1000 characters, not only white space.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 1000;

// The judged entry, byte for byte. Keep this string untouched: it is 950
// characters (951 bytes with the trailing newline the writer adds).
const RECIPE = `1 kg High-Protein Donuts

INGREDIENTS: 1 kg high-protein flour, 14 g instant yeast, 120 g sugar, 4 eggs (200 g), 480 ml warm milk, 100 g soft butter, 12 g salt, 1 tsp vanilla, oil for frying.

1. KNEAD: Mix flour, yeast, sugar, salt. Add eggs, vanilla, milk at 40 C. Knead 10 min, add butter, knead 8 min more until elastic and windowpane-thin.
2. SHAPE: Rest 10 min. Divide into 24 rings of about 60 g each.
3. PROOF: 45-60 min at 28-30 C until doubled.
4. FRY: 170-175 C, 60-90 sec per side, until golden. Drain on paper; never crowd the pan.

TOPPINGS: (1) Vanilla glaze: 200 g icing sugar + 4 tbsp milk + 1 tsp vanilla; dip warm donuts. (2) Cinnamon sugar: 100 g sugar + 2 tsp cinnamon; toss hot donuts.

TIPS: (1) Keep oil at 170-175 C: cooler oil soaks in and turns greasy, hotter oil burns the outside. (2) Never over-proof: poke the dough, it should spring back slowly. (3) Rest fried donuts 5 min before glazing so they stay soft, not soggy.`;

function charCount(text: string): number {
  // Code points, not UTF-16 units, as the scorer sees the text.
  return [...text].length;
}

function validateRecipe(text: string): void {
  const chars = charCount(text);
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    throw new Error(
      `recipe is ${chars} chars, outside the ${GATE_MIN_CHARS}-${GATE_MAX_CHARS} gate`,
    );
  }
  // The recipe text is fixed: any stray keystroke in it must fail loudly
  // here instead of silently changing the judged entry.
  if (chars !== 950) {
    throw new Error(`recipe must be exactly 950 chars, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("recipe is only white space");
  }
}

function resolveOutputDir(): string {
  // The harness sets MAKEFUN_OUTPUT_DIR for local runs; the grader runs
  // with /output. Falling back keeps both paths writing the same file.
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  if (dir && dir.trim().length > 0) {
    return dir;
  }
  return "/output";
}

function main(): void {
  validateRecipe(RECIPE);
  const outDir = resolveOutputDir();
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  const contents = RECIPE + "\n";
  writeFileSync(target, contents, "utf8");
  // Read the file back and refuse a partial or altered write here,
  // instead of letting a bad file reach the grader.
  const written = readFileSync(target, "utf8");
  if (written !== contents) {
    throw new Error("entry.txt on disk does not match the validated recipe");
  }
  console.log(`Wrote ${target} (${Buffer.byteLength(contents)} bytes)`);
}

main();
