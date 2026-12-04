import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** Atomic-design layering: a layer may import only from the layers below it.
 *  atoms → molecules → organisms → templates → pages (app/). */
const above = (...layers) => layers.flatMap((l) => [`@/components/${l}`, `@/components/${l}/**`]);
const layer = (name, forbidden, message) => ({
  files: [`components/${name}/**/*.{ts,tsx}`],
  rules: {
    "no-restricted-imports": ["error", { patterns: [{ group: above(...forbidden), message }] }],
  },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  layer("atoms", ["molecules", "organisms", "templates"], "Atoms are the lowest layer: they can't import molecules, organisms or templates."),
  layer("molecules", ["organisms", "templates"], "Molecules can use atoms only — not organisms or templates."),
  layer("organisms", ["templates"], "Organisms can use atoms and molecules only — not templates."),
]);

export default eslintConfig;
