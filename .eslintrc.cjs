module.exports = {
  root: true,
  env: { 
    browser: true, 
    es2022: true,
    node: true // Para archivos de configuración
  },
  parser: "@typescript-eslint/parser",
  parserOptions: { 
    ecmaVersion: "latest", 
    sourceType: "module",
    ecmaFeatures: {
      jsx: true
    },
    project: "./tsconfig.json"
  },
  plugins: [
    "react", 
    "react-hooks", 
    "@typescript-eslint", 
    "import",
    "jsx-a11y" // Reglas de accesibilidad
  ],
  extends: [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:@typescript-eslint/recommended-requiring-type-checking",
    "plugin:import/recommended",
    "plugin:import/typescript",
    "plugin:jsx-a11y/recommended", // Accesibilidad
    "prettier" // Debe ir al final
  ],
  settings: { 
    react: { version: "detect" },
    "import/resolver": {
      typescript: {
        alwaysTryTypes: true
      }
    }
  },
  rules: {
    // React rules
    "react/react-in-jsx-scope": "off", // React 17+
    "react/prop-types": "off", // TypeScript ya maneja esto
    "react/jsx-uses-react": "off",
    
    // Import organization
    "import/order": ["warn", { 
      "newlines-between": "always",
      "groups": [
        ["builtin", "external"],
        ["internal"],
        ["parent", "sibling", "index"]
      ],
      "pathGroups": [
        {
          "pattern": "@/**",
          "group": "internal"
        }
      ]
    }],
    
    // TypeScript rules
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/no-unused-vars": "warn",
    "@typescript-eslint/no-explicit-any": "warn",
    
    // General rules
    "no-console": "warn",
    "prefer-const": "error"
  },
  overrides: [
    {
      // Reglas específicas para archivos de configuración
      files: ["*.config.js", "*.config.ts", "*.config.mjs"],
      env: {
        node: true,
      },
      rules: {
        "import/no-default-export": "off"
      }
    }
  ]
};