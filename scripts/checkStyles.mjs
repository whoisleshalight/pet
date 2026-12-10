import fs from "node:fs";
import path from "node:path";
import * as sass from "sass";
import ts from "typescript";

const sourceDirectory = path.resolve("src");
const failures = [];

function listFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      return listFiles(entryPath);
    }

    return [entryPath];
  });
}

function report(filePath, message, line) {
  const relativePath = path.relative(process.cwd(), filePath);
  const location = line ? `${relativePath}:${line}` : relativePath;
  failures.push(`${location}: ${message}`);
}

const files = listFiles(sourceDirectory);
const styleFiles = files.filter((filePath) => filePath.endsWith(".scss"));
const moduleClasses = new Map();
const logicalPropertyPattern =
  /^\s*(?:(?:min-|max-)?(?:inline|block)-size|(?:inset|margin|padding|border)-(?:inline|block)[\w-]*|border-(?:start|end)-[\w-]*)\s*:/;

for (const filePath of styleFiles) {
  const source = fs.readFileSync(filePath, "utf8");

  source.split(/\r?\n/).forEach((line, index) => {
    if (logicalPropertyPattern.test(line)) {
      report(filePath, "Use physical CSS properties.", index + 1);
    }

    if (/!\s*important\b/.test(line) && !line.trimStart().startsWith("//")) {
      report(filePath, "Resolve specificity without !important.", index + 1);
    }
  });

  let css;

  try {
    css = sass.compile(filePath).css;
  } catch (error) {
    report(filePath, error instanceof Error ? error.message : String(error));
    continue;
  }

  const classNames = new Set();

  for (const selector of css.matchAll(/([^{}]+)\{/g)) {
    for (const className of selector[1].matchAll(/\.([a-zA-Z_][\w-]*)/g)) {
      const name = className[1];
      classNames.add(name);

      if (!/^[a-z][a-zA-Z0-9]*$/.test(name)) {
        report(filePath, `Class "${name}" must use camelCase.`);
      }
    }
  }

  if (filePath.endsWith(".module.scss")) {
    moduleClasses.set(filePath, classNames);
  }
}

for (const filePath of files.filter((filePath) => /\.tsx?$/.test(filePath))) {
  const source = fs.readFileSync(filePath, "utf8");
  const sourceFile = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true);
  const styleImports = new Map();

  for (const statement of sourceFile.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) {
      continue;
    }

    const specifier = statement.moduleSpecifier.text;

    if (specifier.endsWith(".module.scss") && statement.importClause?.name) {
      styleImports.set(statement.importClause.name.text, path.resolve(path.dirname(filePath), specifier));
    } else if (specifier.endsWith(".scss") && !filePath.endsWith(`${path.sep}main.tsx`)) {
      report(filePath, "Component styles must use SCSS Modules.");
    }
  }

  function inspectNode(node) {
    if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression)) {
      const modulePath = styleImports.get(node.expression.text);

      if (modulePath && !moduleClasses.get(modulePath)?.has(node.name.text)) {
        const line = sourceFile.getLineAndCharacterOfPosition(node.getStart()).line + 1;
        report(filePath, `SCSS Module does not define "${node.name.text}".`, line);
      }
    }

    ts.forEachChild(node, inspectNode);
  }

  inspectNode(sourceFile);
}

if (failures.length > 0) {
  failures.forEach((failure) => console.error(failure));
  process.exitCode = 1;
} else {
  console.log(`Checked ${styleFiles.length} stylesheets: SCSS, physical properties, camelCase, and CSS Module references are valid.`);
}
