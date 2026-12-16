<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Git
- Never create branches, worktrees, or commits automatically. Only do so when the user explicitly
asks for that specific action in the current request.
- Leave changes uncommitted in the working tree on the current branch and let the user decide when
and how to commit.

## Database
Apply schema changes only with 'npm run db: push' (drizzle-kit push").
Never use migrations: do not run
"drizzle-kit generate' or 'drizzle-kit migrate, and
do not create migration files or a 'drizzle/ folder.

## Data
This is a development project. There is no backwards compatibility and the data is worthless. Prefer
data loss: never backfill, migrate, or preserve existing rows, and never spend effort on keeping old
data working. Every schema change means a clean slate.

## DiceBear

Use DiceBear 11. Documentation: https://www.dicebear.com/llms.txt

There are seven native cores with identical output, not one library with
wrappers. Use the one matching this project's language. Do not reach for the
JavaScript core when the project is written in something else:

    JavaScript  @dicebear/core + @dicebear/styles
    PHP         dicebear/core + dicebear/styles
    Python      dicebear-core + dicebear-styles
    Rust        dicebear-core + dicebear-styles
    Go          github.com/dicebear/dicebear-go/v11 + github.com/dicebear/styles/v11
    Dart        dicebear_core + dicebear_styles
    C#          DiceBear.Core + DiceBear.Styles

Every style page carries a loading snippet for all seven, for example
https://www.dicebear.com/styles/lorelei/index.md

HTTP API: https://api.dicebear.com/11.x/<style>/svg?seed=<seed> The seed is a
query parameter, not a path segment. Options are query parameters too; array
values are separated by commas.

Options named after a component end in Variant: eyesVariant, not eyes. This
holds in all seven cores and in the HTTP API. Look up the options of a style at
https://api.dicebear.com/11.x/<style>/options.json

Write these forms, not the ones on the left. The left column is pre-10 and the
API does not reject it, so an outdated call runs and silently does the wrong
thing:

    avatars.dicebear.com/api/<style>/<seed>.svg  ->  api.dicebear.com/11.x/<style>/svg?seed=<seed>
    api.dicebear.com/9.x/<style>/svg             ->  api.dicebear.com/11.x/<style>/svg
    npm install @dicebear/collection             ->  npm install @dicebear/styles
    npm install @dicebear/lorelei                ->  npm install @dicebear/styles
    createAvatar(lorelei, { seed })              ->  new Avatar(new Style(definition), { seed })
    { eyes: ['variant01'] }                      ->  { eyesVariant: ['variant01'] }
    ?radius=50                                   ->  ?borderRadius=50

Only JavaScript and the HTTP API have a pre-10 form. The other six cores were
released in 2026 and never had one, so any older-looking PHP, Python, Rust, Go,
Dart or C# API attributed to DiceBear is invented rather than outdated.

## Forms

One schema, one action, one form component. In this order:

1. Validation lives in `lib/validations/<domain>.ts` and is generated from the
   Drizzle table with `createInsertSchema` from `drizzle-zod`. Put the user-facing
   messages in the schema refinements. Derive the client contract with `.pick()`
   or `.extend()` and expose the `z.infer` type. Ids, owner ids, third-party ids
   and timestamps stay out of what the client can send.
2. Writes go through a server action in `actions/<domain>.ts`. Start it with
   `"use server"`, then `const { userId } = await auth.protect()`; never accept
   the owner from the client. Take the input as `unknown`, `safeParse` it with the
   schema, return `{ <entity> } | { error }` instead of throwing on bad input, and
   `revalidatePath` after the write.
3. The form is a client component using `react-hook-form` with
   `zodResolver(schema)`, typed as `z.infer<typeof schema>`, and the same schema
   the action validates. Defaults also seed generated values, e.g. `nanoid()` for
   a face or an id.
4. Read reactive values with `useWatch({ control: form.control, name })`. Never
   use `form.watch`, which fails the `react-hooks` lint rules.

Layout and states:

- Compose with `FieldGroup` + `Field`, `FieldLabel`, `FieldDescription`,
  `FieldError`. Never lay out a form with raw `div`s and `space-y-*`.
- Mirror validation on both sides of a field: `data-invalid` on `Field`,
  `aria-invalid` on the control, `<FieldError errors={[errors.x]} />` underneath.
- 2–7 exclusive choices are a `ToggleGroup` + `ToggleGroupItem`, not mapped
  `Button`s. A preset that fills another field is still a toggle: derive its
  `value` from that field so it unpresses when the field no longer matches.
- Submit buttons disable and show `<Spinner data-icon="inline-start" />` while
  pending. `Button` has no loading prop.
- Dialog forms always render a `DialogTitle`, put the `FieldGroup` inside a
  `<form>`, and use `DialogFooter` for Cancel and submit. The trigger button stays
  in the page and the dialog wraps it with `DialogTrigger render={children}`.
- Reset the form, including generated values, when the dialog opens and after a
  successful submit, so a re-open never shows stale input or a reused face.
- On success: close the dialog and confirm with `toast.add({ title, description })`.
  On a returned error: `form.setError("root", { message })` and render
  `<FieldError errors={[errors.root]} />` next to the footer.

Before reporting a form as done, run `bun run typecheck`, `bun run lint` and
`bun run build`, then exercise it in the browser: open it, apply presets, shuffle
or reset generated values, and submit empty to confirm the error states render.
