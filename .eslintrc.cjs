module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react-hooks/recommended",
  ],
  ignorePatterns: ["dist", ".eslintrc.cjs"],
  parser: "@typescript-eslint/parser",
  plugins: ["react-refresh"],
  rules: {
    "react-refresh/only-export-components": [
      "warn",
      { allowConstantExport: true },
    ],
  },
  overrides: [
    {
      files: ["packages/**/*.{ts,tsx}"],
      rules: {
        "@typescript-eslint/consistent-type-imports": [
          "error",
          { fixStyle: "separate-type-imports", disallowTypeAnnotations: false },
        ],
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["@/*", "**/src/**"],
                message: "Code in packages/ must not import app code.",
              },
            ],
          },
        ],
      },
    },
  ],
};
