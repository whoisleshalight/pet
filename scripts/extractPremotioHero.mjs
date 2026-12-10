import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import generatorModule from "@babel/generator";
import * as types from "@babel/types";

const traverse = traverseModule.default ?? traverseModule;
const generate = generatorModule.default ?? generatorModule;
const modules = new Map();
const sourceDirectory = process.env.TEMP;
const rootModuleName = "auDzjcX3.js";
const exportsToCopy = {
  bh: "createPosterWorld",
  kt: "createPosterCard",
  Dm: "createPaperRenderer",
  Ap: "createLensRenderer",
  Tm: "createTextureLayers",
  Mm: "createPointerWake",
  cp: "WebGLRenderer",
  tl: "TextureLoader",
  ml: "PerspectiveCamera",
  Ji: "WebGLRenderTarget",
  Gp: "getSceneScale",
  Kp: "getRingSize",
  V: "cameraDistance",
  vm: "cameraClipping",
  Uh: "sortPosterCards",
  ie: "getPosterCorners",
  Sp: "getPointerLensWeight",
};

function getModule(moduleName) {
  const existing = modules.get(moduleName);

  if (existing) {
    return existing;
  }

  const filename = path.join(sourceDirectory, `premotio-${moduleName}`);
  const source = fs.readFileSync(filename, "utf8");
  const syntaxTree = parse(source, { sourceType: "module" });
  let programPath;

  traverse(syntaxTree, {
    Program(currentPath) {
      programPath = currentPath;
      currentPath.stop();
    },
  });

  const module = {
    name: moduleName,
    source,
    syntaxTree,
    programPath,
    exports: new Map(),
    selected: new Set(),
    sideEffects: new Set(),
    requestedExports: new Set(),
  };

  for (const statement of programPath.node.body) {
    if (statement.type !== "ExportNamedDeclaration") {
      continue;
    }

    for (const specifier of statement.specifiers) {
      module.exports.set(specifier.exported.name, specifier.local.name);
    }
  }

  modules.set(moduleName, module);
  return module;
}

function resolveModuleName(source) {
  if (source === "#entry") {
    return "DvlB7Sp6.js";
  }

  if (!source.startsWith("./")) {
    throw new Error(`Unexpected reference module: ${source}`);
  }

  return source.slice(2);
}

function findDependencies(module, declarationPath) {
  const dependencies = new Set();

  declarationPath.traverse({
    ReferencedIdentifier(identifierPath) {
      const name = identifierPath.node.name;
      const binding = identifierPath.scope.getBinding(name);

      if (binding?.scope === module.programPath.scope) {
        dependencies.add(name);
      }
    },
  });

  return dependencies;
}

function selectBinding(module, name) {
  if (module.selected.has(name)) {
    return;
  }

  const binding = module.programPath.scope.getBinding(name);

  if (!binding) {
    throw new Error(`Missing reference binding ${name} in ${module.name}`);
  }

  module.selected.add(name);

  if (binding.path.isImportSpecifier()) {
    const importedModule = getModule(resolveModuleName(binding.path.parent.source.value));
    const importedName = binding.path.node.imported.name;
    const localName = importedModule.exports.get(importedName);

    if (!localName) {
      throw new Error(`Missing reference export ${importedName} in ${importedModule.name}`);
    }

    importedModule.requestedExports.add(importedName);
    selectBinding(importedModule, localName);
    return;
  }

  for (const dependency of findDependencies(module, binding.path)) {
    selectBinding(module, dependency);
  }
}

const rootModule = getModule(rootModuleName);

for (const name of Object.keys(exportsToCopy)) {
  selectBinding(rootModule, name);
}

// Keep the original engine's prototype and static initialization statements.
let hasNewSideEffects = true;

while (hasNewSideEffects) {
  hasNewSideEffects = false;

  for (const module of modules.values()) {
    for (const statementPath of module.programPath.get("body")) {
      if (
        statementPath.isDeclaration() ||
        statementPath.isImportDeclaration() ||
        statementPath.isExportDeclaration() ||
        module.sideEffects.has(statementPath.node)
      ) {
        continue;
      }

      const dependencies = findDependencies(module, statementPath);
      const affectsSelectedBinding = [...dependencies].some((name) => module.selected.has(name));

      if (!affectsSelectedBinding) {
        continue;
      }

      module.sideEffects.add(statementPath.node);
      hasNewSideEffects = true;

      for (const dependency of dependencies) {
        selectBinding(module, dependency);
      }
    }
  }
}

for (const module of modules.values()) {
  console.log(`${module.name}: ${module.selected.size} bindings, ${module.sideEffects.size} initializers`);
}

if (process.argv.includes("--inspect")) {
  process.exit(0);
}

const outputDirectory = path.resolve("src/features/posterScene/reference");
fs.mkdirSync(outputDirectory, { recursive: true });

for (const module of modules.values()) {
  const statements = [];

  for (const statement of module.programPath.node.body) {
    if (statement.type === "ImportDeclaration") {
      const specifiers = statement.specifiers.filter((specifier) => module.selected.has(specifier.local.name));

      if (specifiers.length > 0) {
        const importedModuleName = resolveModuleName(statement.source.value);
        statements.push(types.importDeclaration(specifiers, types.stringLiteral(`./${importedModuleName}`)));
      }
    } else if (statement.type === "VariableDeclaration") {
      const declarations = statement.declarations.filter((declaration) => {
        return declaration.id.type === "Identifier" && module.selected.has(declaration.id.name);
      });

      if (declarations.length > 0) {
        statements.push(types.variableDeclaration(statement.kind, declarations));
      }
    } else if (statement.type === "FunctionDeclaration" || statement.type === "ClassDeclaration") {
      if (module.selected.has(statement.id.name)) {
        statements.push(statement);
      }
    } else if (module.sideEffects.has(statement)) {
      statements.push(statement);
    }
  }

  const exportSpecifiers = [...module.requestedExports].map((exportedName) => {
    return types.exportSpecifier(types.identifier(module.exports.get(exportedName)), types.identifier(exportedName));
  });

  if (module.name === rootModuleName) {
    for (const [localName, exportedName] of Object.entries(exportsToCopy)) {
      exportSpecifiers.push(types.exportSpecifier(types.identifier(localName), types.identifier(exportedName)));
    }
  }

  statements.push(types.exportNamedDeclaration(null, exportSpecifiers));
  let generatedSource = generate(types.file(types.program(statements)), { comments: true, compact: false }).code;

  if (module.name === rootModuleName) {
    // Keep the requested white background when regenerating the reference scene.
    generatedSource = generatedSource.replace("value: new Q(245 / 255, 245 / 255, 247 / 255)", "value: new Q(1, 1, 1)");

    const edgeGlowShader = fs.readFileSync(path.join(outputDirectory, "frameEdgeGlow.glsl"), "utf8");
    const shaderMainMarker = "void main() {\n  // the seventh screen";
    const finalColourMarker = "  colour = mix(colour, dim.rgb, dim.a);";

    if (!generatedSource.includes(shaderMainMarker) || !generatedSource.includes(finalColourMarker)) {
      throw new Error("The reference lens shader could not be found for dynamic frame lighting.");
    }

    generatedSource = generatedSource.replace(shaderMainMarker, `${edgeGlowShader}\n\n${shaderMainMarker}`);
    generatedSource = generatedSource.replace(
      finalColourMarker,
      [
        "  colour = applyFrameEdgeGlow(colour, ${xp.lens.toFixed(3)} * appear, ${(2 * xp.spread ** 2).toFixed(4)});",
        finalColourMarker,
      ].join("\n"),
    );
  }
  const sourceDigest = crypto.createHash("sha256").update(module.source).digest("hex");
  const provenance = `// Extracted premotio.com Hero runtime with local background and dynamic frame lighting.\n// Source: https://premotio.com/_nuxt/${module.name}\n// Original SHA-256: ${sourceDigest}\n// This third-party runtime is kept separate from the React integration.\n`;
  let license = "";

  if (module.name === rootModuleName) {
    const licenseText = fs.readFileSync(path.resolve("public/licenses/three.txt"), "utf8");
    license = `/*! Three.js portions:\n${licenseText}\n*/\n`;
  }

  fs.writeFileSync(path.join(outputDirectory, module.name), `${provenance}${license}${generatedSource}\n`);
  console.log(`${module.name}: wrote ${generatedSource.length} characters`);
}
