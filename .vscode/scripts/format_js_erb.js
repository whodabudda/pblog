const fs = require("fs");
const { execSync } = require("child_process");

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/format_js_erb.js path/to/file.js.erb");
  process.exit(1);
}

const text = fs.readFileSync(file, "utf8");

function isInsideString(text, pos) {
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escaped = false;

  for (let i = 0; i < pos; i++) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      continue;
    }
    if (ch === "'" && !inDouble && !inTemplate) {
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle && !inTemplate) {
      inDouble = !inDouble;
    } else if (ch === "`" && !inSingle && !inDouble) {
      inTemplate = !inTemplate;
    }
  }

  return inSingle || inDouble || inTemplate;
}

const placeholders = [];
const sanitized = text.replace(/<%[\s\S]*?%>/g, (match, offset) => {
  const insideString = isInsideString(text, offset);
  const index = placeholders.length;
  placeholders.push(match);
  return insideString
    ? `__ERB_PLACEHOLDER_STRING_${index}__`
    : `/*__ERB_PLACEHOLDER_CODE_${index}__*/`;
});

fs.writeFileSync(file, sanitized, "utf8");

execSync(`npx prettier --parser babel --write "${file}"`, { stdio: "inherit" });

let formatted = fs.readFileSync(file, "utf8");
placeholders.forEach((original, idx) => {
  formatted = formatted
    .replace(`__ERB_PLACEHOLDER_STRING_${idx}__`, original)
    .replace(`/*__ERB_PLACEHOLDER_CODE_${idx}__*/`, original);
});

fs.writeFileSync(file, formatted, "utf8");

