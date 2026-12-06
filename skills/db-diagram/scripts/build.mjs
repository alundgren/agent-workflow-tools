#!/usr/bin/env node
// Turns a schema description (JSON) into one self-contained HTML diagram.
// Usage: node build.mjs <schema.json> <diagram.html>

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIFFS = ["added", "changed", "removed"];
const DIAGRAM_KEYS = ["title", "groups", "tables"];
const GROUP_KEYS = ["id", "label"];
const TABLE_KEYS = ["name", "group", "badges", "note", "diff", "columns", "indexes"];
const COLUMN_KEYS = ["name", "type", "pk", "fk", "nullable", "default", "check", "note", "diff"];

const problems = [];
const isText = (value) => typeof value === "string" && value.trim() !== "";
const isTextList = (value) => Array.isArray(value) && value.every(isText);

function checkKeys(value, allowed, where) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    problems.push(`${where} must be an object.`);
    return false;
  }
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) {
      problems.push(`${where} has an unknown field "${key}". Allowed: ${allowed.join(", ")}.`);
    }
  }
  return true;
}

function checkOptional(value, test, where, expected) {
  if (value !== undefined && !test(value)) problems.push(`${where} must be ${expected}.`);
}

const isDiff = (value) => DIFFS.includes(value);
const isFlag = (value) => typeof value === "boolean";

function checkDiagram(diagram) {
  if (!checkKeys(diagram, DIAGRAM_KEYS, "The diagram")) return;
  checkOptional(diagram.title, isText, "title", "text");

  const groupIds = new Set();
  if (diagram.groups !== undefined && !Array.isArray(diagram.groups)) {
    problems.push("groups must be a list.");
  }
  for (const [index, group] of (Array.isArray(diagram.groups) ? diagram.groups : []).entries()) {
    const where = `groups[${index}]`;
    if (!checkKeys(group, GROUP_KEYS, where)) continue;
    if (!isText(group.id)) problems.push(`${where}.id must be text.`);
    else if (groupIds.has(group.id)) problems.push(`Group "${group.id}" is listed twice.`);
    else groupIds.add(group.id);
    checkOptional(group.label, isText, `${where}.label`, "text");
  }

  if (!Array.isArray(diagram.tables) || diagram.tables.length === 0) {
    problems.push("tables must be a list with at least one table.");
    return;
  }

  const columnsByTable = new Map();
  for (const [index, table] of diagram.tables.entries()) {
    const where = isText(table?.name) ? `Table "${table.name}"` : `tables[${index}]`;
    if (!checkKeys(table, TABLE_KEYS, where)) continue;
    if (!isText(table.name)) problems.push(`${where}.name must be text.`);
    else if (columnsByTable.has(table.name)) problems.push(`${where} is listed twice.`);
    checkOptional(table.group, (id) => groupIds.has(id), `${where}.group`, "the id of a listed group");
    checkOptional(table.badges, isTextList, `${where}.badges`, "a list of text");
    checkOptional(table.indexes, isTextList, `${where}.indexes`, "a list of text");
    checkOptional(table.note, isText, `${where}.note`, "text");
    checkOptional(table.diff, isDiff, `${where}.diff`, `one of ${DIFFS.join(", ")}`);

    const columnNames = new Set();
    if (!Array.isArray(table.columns) || table.columns.length === 0) {
      problems.push(`${where}.columns must be a list with at least one column.`);
    } else {
      for (const [columnIndex, column] of table.columns.entries()) {
        const at = isText(column?.name)
          ? `${where} column "${column.name}"`
          : `${where}.columns[${columnIndex}]`;
        if (!checkKeys(column, COLUMN_KEYS, at)) continue;
        if (!isText(column.name)) problems.push(`${at}.name must be text.`);
        else if (columnNames.has(column.name)) problems.push(`${at} is listed twice.`);
        else columnNames.add(column.name);
        if (!isText(column.type)) problems.push(`${at}.type must be text, such as "TEXT" or "uuid".`);
        checkOptional(column.pk, isFlag, `${at}.pk`, "true or false");
        checkOptional(column.nullable, isFlag, `${at}.nullable`, "true or false");
        if (column.pk && column.nullable) problems.push(`${at} is both pk and nullable.`);
        checkOptional(
          column.fk,
          (fk) => isText(fk) && /^[^.]+\.[^.]+$/.test(fk),
          `${at}.fk`,
          'text like "other_table.column"',
        );
        checkOptional(column.default, isText, `${at}.default`, "text");
        checkOptional(column.check, isText, `${at}.check`, "text");
        checkOptional(column.note, isText, `${at}.note`, "text");
        checkOptional(column.diff, isDiff, `${at}.diff`, `one of ${DIFFS.join(", ")}`);
      }
    }
    if (isText(table.name)) columnsByTable.set(table.name, columnNames);
  }

  for (const table of diagram.tables) {
    for (const column of Array.isArray(table?.columns) ? table.columns : []) {
      if (!isText(column?.fk) || !/^[^.]+\.[^.]+$/.test(column.fk)) continue;
      const [targetTable, targetColumn] = column.fk.split(".");
      const target = columnsByTable.get(targetTable);
      const at = `Table "${table.name}" column "${column.name}"`;
      if (!target) {
        problems.push(
          `${at} points at table "${targetTable}", which is not in the diagram. Add that table or drop the fk.`,
        );
      } else if (!target.has(targetColumn)) {
        problems.push(`${at} points at "${column.fk}", but "${targetTable}" has no such column.`);
      }
    }
  }
}

const [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath || !outputPath) {
  console.error("Usage: node build.mjs <schema.json> <diagram.html>");
  process.exit(2);
}

let diagram;
try {
  diagram = JSON.parse(readFileSync(inputPath, "utf8"));
} catch (error) {
  console.error(`Cannot read ${inputPath} as JSON: ${error.message}`);
  process.exit(1);
}

checkDiagram(diagram);
if (problems.length) {
  console.error(`${inputPath} has ${problems.length} problem(s):`);
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

const marker = "/*__DIAGRAM_DATA__*/ null";
const template = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "template.html"),
  "utf8",
);
if (!template.includes(marker)) {
  console.error("assets/template.html has no data marker. Reinstall the skill.");
  process.exit(1);
}
// "<" is escaped so a name containing "</script>" cannot end the script block early.
const data = JSON.stringify(diagram).replaceAll("<", "\\u003c");
writeFileSync(outputPath, template.replace(marker, () => data));
console.log(`Wrote ${outputPath}: ${diagram.tables.length} table(s).`);
