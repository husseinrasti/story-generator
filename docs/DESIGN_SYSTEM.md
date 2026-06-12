# Design System — Short Video Generator

This design system defines the components, typography, layout structures, and visual tokens for the Web-First redesign of the Short Video Generator. 

Our core philosophy is **Linear Simplicity**: content creators should focus on one task at a time in a clean, distraction-free, light-mode desktop web environment.

---

## 1. Visual Foundation & Tokens

### Colors
We strictly utilize neutral white, black, and light gray tones to emphasize creator media assets.

| Token | Class / Value | Hex | Purpose |
| :--- | :--- | :--- | :--- |
| **Canvas Background** | `bg-[#f9f9fb]` | `#F9F9FB` | Soft warm gray page backdrop |
| **Panel Background** | `bg-white` | `#FFFFFF` | Cards, dialogue overlays, header bars |
| **Text Primary** | `text-neutral-900` | `#171717` | Headings, active values, button labels |
| **Text Secondary** | `text-neutral-500` | `#737373` | Subtitles, labels, helpers, placeholders |
| **Text Muted** | `text-neutral-400` | `#A3A3A3` | Disabled states, step spacers |
| **Border Low-Contrast**| `border-neutral-100`| `#F5F5F5` | Step separators, card sections |
| **Border High-Contrast**| `border-neutral-200`| `#E5E5E5` | Active inputs, primary panels, card borders |
| **Accent Gray** | `bg-neutral-50` | `#FAFAFA` | Active selector states, hover overlays |
| **Focus Ring** | `ring-neutral-400` | `#A3A3A3` | Focused form control indicator |

### Typography
We use a modern, clean sans-serif typeface (Inter or system sans-serif) to ensure high readability and premium desktop-class aesthetics.

- **Title 1 (Page Title):** `text-2xl font-bold tracking-tight text-neutral-900`
- **Title 2 (Card Header):** `text-sm font-semibold text-neutral-800`
- **Sub-label / Metadata:** `text-[10px] font-bold text-neutral-400 uppercase tracking-wider`
- **Body Regular:** `text-sm text-neutral-600 leading-relaxed`
- **Body Small:** `text-xs text-neutral-500`
- **Placeholder / Action Text:** `text-xs font-semibold text-neutral-500`

### Spacing & Layout
- **Page Container:** `max-w-xl mx-auto py-10 px-4 w-full flex-1 flex flex-col` (Maintains focus in a unified 576px wide center column).
- **Section Spacing:** `space-y-6` or `space-y-8` (Large, generous margins to avoid density stress).
- **Inner Padding:** `p-5` or `p-6` for cards, `py-3 px-4` for form controls.
- **Radius:** `rounded-xl` (`12px`) for cards and inputs, `rounded-2xl` (`16px`) for primary container blocks.
- **Shadow:** `shadow-sm` (Light grey vertical offsets: `0 1px 2px 0 rgba(0, 0, 0, 0.05)`) or `shadow-none`.

---

## 2. Core Design Components

### Step Indicators
Renders as a flat horizontal menu below the header toolbar.
- **Layout:** Centered inline flex row with neutral arrow spacers.
- **Active Step:** `text-neutral-950 font-bold border-b-2 border-neutral-950 pb-1`
- **Inactive/Completed Steps:** `text-neutral-400 font-medium hover:text-neutral-700`
- **Spacers:** `ChevronRight` (neutral-200)

### Buttons
All buttons feature soft, round edges, standard line heights, and micro-hover states.
1. **Primary Button:** Large black button.
   - Classes: `bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold py-3 px-6 shadow-sm transition-colors`
2. **Secondary / Outline Button:** Light outline button.
   - Classes: `bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-200 rounded-xl text-xs font-semibold py-3 px-6 transition-colors`
3. **Ghost Action Icon Button:** Minimal inline controller.
   - Classes: `text-neutral-400 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg p-1.5 transition-colors`

### Inputs & Textareas
- **Input Text:** `bg-neutral-50 border border-neutral-200 text-neutral-800 placeholder:text-neutral-400 text-xs rounded-lg py-2.5 px-3 w-full focus-visible:ring-1 focus-visible:ring-neutral-400 transition-all`
- **Textarea Script:** `min-h-[120px] bg-neutral-50 border border-neutral-200 text-neutral-800 placeholder:text-neutral-400 text-sm leading-relaxed rounded-lg p-3 w-full resize-y focus-visible:ring-1 focus-visible:ring-neutral-400 transition-all`

### Cards
- **Structure:** `border border-neutral-200 bg-white rounded-xl shadow-sm overflow-hidden`
- **Interactive Card (Part Card, Selectable Styles):** `transition-all duration-200 hover:border-neutral-300 hover:shadow-md cursor-pointer`
- **Active Card:** `border-neutral-900 bg-neutral-50`

### Dialogs & Modals (Projects List, Settings)
- **Overlay:** Back blur screen `bg-black/5 backdrop-blur-sm`
- **Content Panel:** `bg-white border border-neutral-200 rounded-2xl max-w-md w-full p-6 shadow-xl`
- **Transitions:** Centered bounce-in scale animations.
