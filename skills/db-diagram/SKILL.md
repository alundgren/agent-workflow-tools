---
name: db-diagram
description: Draw a database schema, or a change to one, as a pannable and zoomable HTML diagram of tables, columns and foreign keys, with added, changed and removed parts highlighted. Use when the person asks to see a database schema or data model, or wants to look over the schema changes in a plan, branch or pull request.
---

# Database diagram

You describe the schema in a small JSON file. `scripts/build.mjs` turns it into one HTML file
with no dependencies. The person can pan, zoom, drag tables, and click a table to highlight
what it links to.

The diagram shows what you put in the JSON and nothing else. No tool checks it against the
real database, so get the schema from the best source you have and tell the person which
source you used.

## 1. Get the schema

Pick the first source that is available:

1. The database itself. SQLite: `sqlite3 <file> .schema`. PostgreSQL:
   `pg_dump --schema-only`, or `\d+ <table>` in `psql`. A throwaway database that the
   project's own setup or migration code just created is as good as a real one.
2. The migration or schema files in the repository. Read all of them in order; a later
   migration can change or drop what an earlier one made.
3. A plan or a description from the person, when the schema does not exist yet.

For a change, get both states: before and after. For a pull request, that is the base
branch and the head branch.

## 2. Write the JSON

```json
{
  "title": "Shop database: add order notes",
  "groups": [{ "id": "orders", "label": "Orders" }],
  "tables": [
    {
      "name": "order_notes",
      "group": "orders",
      "diff": "added",
      "note": "Free text a support agent attaches to an order.",
      "badges": ["STRICT"],
      "columns": [
        { "name": "id", "type": "uuid", "pk": true },
        { "name": "order_id", "type": "uuid", "fk": "orders.id" },
        { "name": "body", "type": "text", "nullable": true },
        { "name": "written_at", "type": "timestamptz", "default": "now()" }
      ],
      "indexes": ["order_notes_order (order_id)"]
    }
  ]
}
```

Only `tables`, and each table's `name` and `columns`, and each column's `name` and `type`,
are required. [assets/example.json](assets/example.json) is a complete example.

| Field | Meaning |
| --- | --- |
| `groups` | Optional boxes drawn around related tables. Use them once there are more than about eight tables. Group by what the tables are for. |
| table `badges` | Short facts about the whole table, such as `STRICT`, `FTS5` or `RLS`. |
| table `note`, column `note` | One short sentence, shown when zoomed in. For a changed column, say what changed: `was integer`. |
| table `indexes` | One line of text per index. Include unique, partial and expression indexes as written. |
| column `pk` | `true` for every column in the primary key. |
| column `fk` | `"other_table.column"`. The other table must be in the diagram. This draws the arrow. |
| column `nullable` | `true` when the column allows NULL. Leave it out for NOT NULL columns. Get this right for every column; a wrong `?` is the most misleading mistake you can make here. |
| column `default`, `check` | The expression as text, without the `DEFAULT` or `CHECK` keyword. |
| `diff` on a table or column | `added`, `changed` or `removed`. Leave it out for anything that stays the same. |

To show a change, describe the schema after the change, and also keep every removed table
and removed column in the JSON, marked `removed`. Mark a table `changed` when any of its
columns or indexes differ. Include unchanged tables that a changed table points at or is
pointed at by, so the change can be read in context. Leave out unrelated unchanged tables
when the schema is large.

To show a schema with no change, leave out every `diff`.

## 3. Build

```sh
node <this skill's folder>/scripts/build.mjs schema.json diagram.html
```

The script rejects unknown fields, missing names or types, duplicate tables or columns, and
an `fk` that points at a table or column that is not in the diagram. Fix what it reports and
run it again. It needs Node 18 or newer and nothing else.

Write `schema.json` and `diagram.html` to a temporary folder unless the person asks to keep
them. Do not commit them.

## 4. Show it

Use whatever this environment offers for showing an HTML file to the person: an artifact or
preview tool if one exists, otherwise give the path to `diagram.html` so they can open it in
a browser. Then say in one or two sentences where the schema came from and, for a change,
what was added, changed and removed.

The page explains nothing on screen, so mention the controls once if the person has not used
it before: scroll to pan, Ctrl or Cmd + scroll to zoom, drag a table to move it, click a
table to highlight its links, and `Fit` in the bottom right corner to see everything.
Zooming out hides plain columns first and then everything except table names.
