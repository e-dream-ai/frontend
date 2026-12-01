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
      files: ["apps/**/*.{ts,tsx}"],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["**/apps/**", "**/web/src/**", "**/studio/src/**"],
                message: "An app must not import another app's code.",
              },
              {
                group: ["**/packages/**"],
                message: "Import shared code as @infinidream/shared/...",
              },
            ],
          },
        ],
      },
    },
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
                group: ["@/*", "**/src/**", "**/apps/**"],
                message: "Code in packages/ must not import app code.",
              },
            ],
          },
        ],
      },
    },
  ],
};
