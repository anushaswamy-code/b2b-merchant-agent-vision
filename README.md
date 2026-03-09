# B2B Merchant Agent Vision

A React + TypeScript + Vite project for the **B2B Merchant Agent** — merchandising tasks and basic analytics in a merchant-facing agent experience.

## Setup

```bash
npm install
npm run dev
```

Then open **http://127.0.0.1:5051** (or the URL Vite prints; port may be 5052 if 5051 is in use).

## Scripts

- **`npm run dev`** — Start dev server
- **`npm run build`** — Production build
- **`npm run preview`** — Preview production build
- **`npm run lint`** — Run ESLint

## Stack

- React 19
- TypeScript
- Vite 7

---

## Seeing components from Figma (Figma MCP)

To get **components as they are in Figma** (not replicated from the prototype), use the Figma MCP with Cursor:

### Option A: Use the current selection in Figma

1. Open your **Figma desktop app** and the file that has the Merchant Agent UI.
2. In the Figma **layers panel**, select the exact frame you want:
   - For the **whole Merchant Agent panel**: select the right-hand panel frame (e.g. “Merchant Agent”, “Agentforce”, or the frame that contains the topic chips + chat + composer).
   - For **one component** (e.g. header, topic chips, composer): select that component/frame.
3. In Cursor, ask:  
   **“Use Figma MCP to get the design context for the currently selected node and generate the React components.”**  
   The MCP will use whatever is selected in Figma and return design/code for that node.

### Option B: Use a Figma URL with node-id

1. In Figma (browser or desktop), open the frame you want, then copy the URL.  
   It should look like:  
   `https://figma.com/design/<fileKey>/<fileName>?node-id=123-456`
2. In Cursor, paste the URL and ask:  
   **“Get the design context from this Figma URL and build the React components for the B2B Merchant Agent Vision project.”**  
   The agent will read the `node-id` from the URL and call the Figma MCP with that node.

### Code Connect (optional)

If the MCP says some Figma components are **not connected to your codebase**, it may ask whether you want to connect them. If you say **yes**, it will run Code Connect suggestions so Figma components map to your React components, which can improve codegen. Your repo already has merchant agent components in `src/components/` that can be mapped to Figma.

### Summary

| Goal | What to do |
|------|------------|
| Get the **whole agent panel** as in Figma | Select the agent panel frame in Figma, then ask for “design context for current selection”. |
| Get **one component** (e.g. composer, header) | Select that component in Figma, then ask for design context. |
| Use a **specific screen** without opening Figma | Share the Figma URL with `node-id` and ask to build from that URL. |
