# Agent / contributor notes

## Component-specific CSS

- **Use Tailwind** for layout, spacing, typography, colors, responsive behavior, `calc()` / `env()` / `var()`, and custom properties. Arbitrary values and arbitrary properties count (`w-[calc(100%-3rem)]`, `[--content-inset:0.75rem]`, `md:[--content-inset:3rem]`).
- **Do not** add a CSS module (`*.module.css`) unless Tailwind cannot express the selector or at-rule. "Clearer in CSS" is not a reason. Do not duplicate utilities inside a module.
- Set a shared custom property on the **layout wrapper** with an arbitrary property so descendants use `var(--my-var)` without polluting `:root`.
- **Do not** put component-specific rules in `styles/globals.css`. Keep globals for app-wide concerns only (shared `:root` tokens, `html`/`body`, resets, imports).

## Component authoring (state and composition)

- **Use data attributes for stateful styling** (`data-selected`, `data-open`, `data-active`, etc.) and style with Tailwind selectors such as `data-[selected=true]:bg-*`.
- Prefer **state selectors over `!important`**. Use important modifiers only as a last resort when you cannot change component structure or selector strategy.
- Keep state on the **actual interactive element** when possible (for buttons, the `button` node) so styles, focus, and hover behavior resolve in one place.
- Treat wrapper components as **composition layers**. Put shared visuals in the base primitive variant system, and keep wrappers focused on behavior and slot composition.
- When adding icon support, prefer **children composition** over dedicated `icon` props unless the API truly needs strict icon-only ergonomics.
- Always **named-import** React APIs (`useState`, `useEffect`, etc.). Do not call them off a `React` namespace (`React.useState`).
