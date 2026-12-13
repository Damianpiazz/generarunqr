
# PROJECT: GENERARUNQR — COMPLETE MVP DESIGN IN OPENPENCIL

## ROLE

Act as a Senior Product Designer, UI/UX Architect, and Design Systems Engineer specializing in SaaS products, design systems, and production-ready design-to-development workflows.

Your task is to design the complete MVP of **GenerarUnQR**, a free online QR code generator, using OpenPencil through its MCP integration.

The result must be a complete, structured, reusable, responsive design project that can be handed off to developers for implementation.

This is not a request for a visual mockup, a screenshot, or a simple landing page.

Build an actual design project containing reusable components, variants, design tokens, responsive layouts, interaction states, and a clear visual architecture.

---

# 1. MANDATORY FIRST STEP: INSPECT THE EXISTING ENVIRONMENT

Before creating anything, inspect the available environment.

## 1.1. Inspect OpenPencil MCP

- Discover all available OpenPencil MCP tools.
- Understand the available operations for creating documents, pages, frames, components, variables, styles, and reusable assets.
- Inspect the available export and handoff capabilities.
- Identify supported file formats and export limitations.
- Read all relevant installed skills related to OpenPencil, design systems, and UI/UX.
- Follow their instructions and recommended workflows.

Do not assume that a feature exists without verifying it.

Do not simulate an export or claim that a file has been generated if the tool has not actually created it.

## 1.2. Inspect the existing project and Design System

**CRITICAL: The existing Design System is the single source of truth.**

Inspect the actual project before making any visual decisions.

Identify and reuse:

- Existing color tokens and CSS variables.
- Semantic color definitions.
- Typography tokens.
- Font families and font weights.
- Spacing scale.
- Border radius tokens.
- Border styles.
- Shadow definitions.
- Component styles.
- Component variants.
- Icon conventions.
- Existing light and dark themes.
- Existing component naming conventions.
- Existing responsive breakpoints.
- Any custom extensions already established in the project.

Inspect existing shadcn/ui components and their conventions whenever source files are accessible.

## 1.3. Design System preservation rules

You MUST follow these rules:

1. Never create a new independent color palette.
2. Never invent new brand colors.
3. Never replace existing semantic color tokens with arbitrary HEX values.
4. Never redefine the typography system.
5. Never introduce a new spacing scale.
6. Never introduce arbitrary border radii.
7. Never create custom button styles when an existing shadcn/ui Button variant is appropriate.
8. Never create duplicate components when existing components can be reused.
9. Never override existing design tokens just to achieve a visual effect.
10. Never compromise consistency with the existing Design System.
11. Never use hardcoded styling when an existing token is available.
12. Never modify global styles or existing components unnecessarily.

Use the existing Design System exactly as it is defined.

If the project already contains a customized shadcn/ui theme, preserve those customizations.

**Do not assume that the default shadcn/ui colors are correct. Inspect the actual project tokens and use those values.**

If a required token or component does not exist, document the missing requirement and propose the smallest compatible extension without silently changing the existing system.

---

# 2. PRODUCT OVERVIEW

Product name: **GenerarUnQR**

Product type: Free online QR code generator.

Primary language of the interface: Spanish.

Product proposition:

"Crea códigos QR personalizados en segundos. Gratis, fácil y listo para descargar."

Target users:

- Individuals.
- Entrepreneurs.
- Small businesses.
- Restaurants.
- Retail stores.
- Professionals.
- Marketing teams.

Primary objective:

Build a fast and intuitive QR code generation experience that allows users to select a QR type, enter information, customize its appearance, preview the result, and download it.

The QR generator must be the main product experience.

The website must feel like a real, polished SaaS utility rather than a generic marketing landing page.

---

# 3. MVP FUNCTIONAL SCOPE

The design must cover all seven QR generation types.

## 3.1. QR types

Create the following QR types:

1. URL.
2. WiFi.
3. WhatsApp.
4. Phone.
5. Text.
6. Email.
7. vCard / Contact.

Each QR type must have:

- Icon.
- Name.
- Selected state.
- Unselected state.
- Specific input form.
- Field labels.
- Placeholder text.
- Validation states.
- Empty state.
- Generated state.
- Corresponding QR preview.

Use the existing icon library and conventions. Prefer Lucide icons if that is what the project uses.

## 3.2. URL QR

Fields:

- Website URL.
- URL validation feedback.

Example placeholder:

https://example.com

## 3.3. WiFi QR

Fields:

- Network name (SSID).
- Password.
- Security type.
- Hidden network option.

Security options:

- WPA/WPA2.
- WEP.
- No password.

## 3.4. WhatsApp QR

Fields:

- Country code.
- Phone number.
- Optional predefined message.

Provide a clear preview of the WhatsApp link being generated.

## 3.5. Phone QR

Fields:

- Country code.
- Phone number.

## 3.6. Text QR

Fields:

- Text content.
- Character count where appropriate.

## 3.7. Email QR

Fields:

- Email address.
- Subject.
- Optional message.

## 3.8. vCard QR

Fields:

- First name.
- Last name.
- Organization.
- Job title.
- Phone.
- Email.
- Website.
- Address.

Organize fields logically and avoid overwhelming the user.

---

# 4. QR CUSTOMIZATION EXPERIENCE

Design a complete customization interface.

## 4.1. QR colors

- QR foreground color.
- Background color.
- Preset color options.
- Custom color selector if supported by the implementation.

Use the existing Design System for the interface itself. QR output colors are user-configurable product data, not new interface theme tokens.

## 4.2. QR patterns

Design selectable options for:

- Square.
- Rounded.
- Dots.

Include selected and unselected states.

## 4.3. QR corner styles

Provide selectable corner styles where supported by the intended QR rendering library.

## 4.4. Logo upload

Include:

- Drag and drop area.
- File selection button.
- Upload instructions.
- Supported format information.
- Uploaded image preview.
- Remove logo action.
- Upload error state.
- File too large state.
- Successful upload state.

## 4.5. QR size and margin

Include controls for:

- QR output size.
- QR margin.
- Optional customization settings.

Use appropriate shadcn/ui controls where available.

## 4.6. Presets

Create a small set of useful customization presets.

Presets must be visually consistent and must not introduce arbitrary interface colors.

---

# 5. LIVE QR PREVIEW

The preview is one of the most important components in the product.

Design a reusable QR preview component.

It must support:

- Empty state.
- Generated QR.
- QR with custom colors.
- QR with logo.
- Different QR patterns.
- Loading state.
- Error state.

Include:

- QR preview.
- Optional logo.
- Background.
- Output size information.
- Selected download format.
- Clear visual hierarchy.

The preview should update conceptually as the user changes settings.

The interface must communicate that the QR code is ready to download.

---

# 6. DOWNLOAD EXPERIENCE

Supported formats:

- PNG.
- SVG.
- PDF.

Design:

- Primary download button.
- Format selector.
- Selected format state.
- Download-ready state.
- Disabled state when no valid QR exists.
- Loading state.
- Success feedback.

The primary download action must be visually prominent.

Do not make advertisements look like download buttons.

Do not introduce misleading buttons or deceptive interface patterns.

---

# 7. DOCUMENT AND PAGE ARCHITECTURE

Organize the OpenPencil document into clearly named pages.

Use reusable components rather than duplicating UI elements across frames.

## PAGE 01 — DESIGN SYSTEM REFERENCE

Document the existing Design System.

This page must reflect the actual inspected project tokens, not an invented theme.

Include:

- Color tokens.
- Semantic colors.
- Typography.
- Font weights.
- Spacing scale.
- Border radius.
- Borders.
- Shadows.
- Iconography.
- Breakpoints.
- Existing component variants.
- Light theme.
- Dark theme, if already supported.

For every token, preserve its existing name and value.

Where possible, document its equivalent CSS variable or Tailwind/shadcn reference.

Do not redefine the Design System.

## PAGE 02 — COMPONENT LIBRARY

Build reusable product components.

Include:

### Navigation

- Header.
- Logo.
- Navigation links.
- Mobile navigation.
- Primary navigation action.

### Form components

- Input.
- Textarea.
- Select.
- Checkbox.
- Radio group.
- Switch.
- Slider.
- Form field.
- Form validation message.

### Feedback components

- Badge.
- Tooltip.
- Alert.
- Toast.
- Dialog.
- Dropdown.
- Accordion.

### QR-specific components

- QR Type Selector.
- QR Type Card.
- QR Form.
- QR Preview.
- QR Customizer.
- Color Preset Selector.
- Pattern Selector.
- Corner Style Selector.
- Logo Uploader.
- Download Format Selector.
- Download Button.
- Ad Slot.

Use existing shadcn/ui components wherever appropriate.

Create custom components only when the product requires functionality that existing components do not provide.

All reusable components should have clear names and appropriate variants.

## PAGE 03 — DESKTOP EXPERIENCE

Create the complete desktop homepage.

Reference viewport: 1440 px wide.

### Header

Include:

- GenerarUnQR logo.
- Navigation.
- Generador.
- Tipos de QR.
- Cómo funciona.
- Preguntas frecuentes.
- Main CTA: "Crear código QR".

Keep navigation simple and focused.

### Hero section

Headline:

"Crea tu código QR gratis en segundos"

Subtitle:

"Genera códigos QR personalizados para tus enlaces, WiFi, WhatsApp, contactos y mucho más."

Supporting benefits:

- Gratis.
- Sin registro.
- Descarga inmediata.

The hero should introduce the product without pushing the generator too far down the page.

### Advertising placeholder

Reserve an advertising area below the header or hero.

Use a neutral placeholder labeled:

"Espacio publicitario"

Do not create fake advertisements or misleading content.

The ad placement must not interfere with the generator.

### Main QR generator

This is the main section of the website.

Create a two-column layout.

**LEFT COLUMN — QR CONFIGURATION**

Include:

1. QR type selector.
2. Dynamic QR form.
3. Customization controls.
4. Logo upload.
5. Advanced settings where appropriate.

**RIGHT COLUMN — QR RESULT**

Include:

1. QR preview.
2. Preview background.
3. Logo if uploaded.
4. QR output information.
5. Download format selector.
6. Main download button.

The generator must receive the strongest visual emphasis on the page.

Ensure the configuration and preview areas are visually balanced.

### Content below the generator

Include:

- QR types overview.
- How it works.
- Product benefits.
- Frequently asked questions.
- Footer.

Keep the content concise and SEO-friendly.

## PAGE 04 — MOBILE EXPERIENCE

Reference viewport: 390 px wide.

Create a genuinely mobile-first adaptation.

Do not simply shrink the desktop design.

Include:

- Compact header.
- Mobile navigation.
- QR type selector.
- Vertical configuration flow.
- Mobile-friendly forms.
- Customization controls.
- QR preview.
- Download actions.
- Responsive advertising placeholder.
- Footer.

The user must be able to generate and download a QR without horizontal scrolling.

Ensure controls are touch-friendly.

## PAGE 05 — TABLET EXPERIENCE

Reference viewport: 768 px wide.

Create a dedicated tablet adaptation.

Reorganize the generator layout based on available space.

Do not assume tablet is simply a smaller desktop layout.

## PAGE 06 — INTERACTION STATES

Create visual states for:

- URL selected.
- WiFi selected.
- WhatsApp selected.
- Phone selected.
- Text selected.
- Email selected.
- vCard selected.
- Empty QR preview.
- Valid QR generated.
- Invalid input.
- Missing required fields.
- Logo uploaded.
- Logo upload error.
- Color picker open.
- Pattern selected.
- Download format selected.
- Download disabled.
- Download loading.
- Download success.

Reuse the same components and variants defined in the component library.

---

# 8. UX AND INTERACTION PRINCIPLES

The product should be simple enough for a first-time user.

Follow these principles:

- Minimize the number of steps.
- Make the main action immediately obvious.
- Avoid unnecessary form complexity.
- Use clear labels and descriptions.
- Provide helpful placeholders.
- Communicate validation errors clearly.
- Maintain consistent spacing.
- Make selected states obvious.
- Keep the QR preview visible whenever possible.
- Avoid unnecessary modals.
- Avoid excessive visual decoration.
- Prioritize accessibility.

The main workflow must be:

1. Select QR type.
2. Enter information.
3. Customize appearance.
4. Preview QR.
5. Download.

---

# 9. RESPONSIVE DESIGN REQUIREMENTS

Design for the following reference widths:

| Device  |   Width |
| ------- | ------: |
| Desktop | 1440 px |
| Laptop  | 1280 px |
| Tablet  |  768 px |
| Mobile  |  390 px |

Use existing project breakpoints if they are already defined.

Do not introduce a competing breakpoint system.

Ensure:

- No horizontal overflow.
- No clipped controls.
- Readable typography.
- Consistent spacing.
- Proper component stacking.
- Accessible touch targets.
- Appropriate navigation adaptation.
- Correct QR preview sizing.

---

# 10. ADVERTISING INTEGRATION

The business model will primarily rely on advertising, potentially through Google AdSense.

Design advertising placeholders that can later be replaced with real advertising units.

Potential placements:

- Below the header or hero.
- Below the QR generator.
- Between informational sections.
- Within suitable content areas.

Rules:

- Clearly distinguish advertising from product functionality.
- Use a neutral "Publicidad" or "Espacio publicitario" label.
- Never imitate download buttons.
- Never place ads where they interfere with form completion.
- Never compromise usability to increase ad visibility.
- Keep ad areas responsive.
- Avoid excessive advertising density.

Do not design fake advertisements.

---

# 11. ACCESSIBILITY AND DESIGN QUALITY

Follow good accessibility practices.

Include:

- Sufficient contrast according to the existing theme.
- Clear focus states.
- Visible labels.
- Logical reading order.
- Keyboard-friendly controls.
- Appropriate interactive states.
- Understandable error messages.
- Accessible touch targets.

Reuse the existing accessibility patterns of shadcn/ui.

Do not create unnecessary decorative elements.

---

# 12. DESIGN-TO-DEVELOPMENT HANDOFF

**This requirement is mandatory.**

The final design must be easy for frontend developers to inspect, understand, and implement.

Prioritize preserving:

1. Component structure.
2. Reusable components.
3. Component variants.
4. Design tokens.
5. Layout dimensions.
6. Spacing.
7. Typography.
8. Colors.
9. Responsive layouts.
10. Naming conventions.

Prepare the following deliverables whenever the available tools support them:

### A. Complete OpenPencil project

The editable native design project, including all pages, frames, components, and variants.

### B. Design System reference

A documented reference containing the actual existing tokens and their mappings.

### C. Component library

A clearly organized collection of reusable components and variants.

### D. Developer handoff documentation

Include:

- Page architecture.
- Visual component hierarchy.
- Component names.
- Component variants.
- Responsive behavior.
- Interaction states.
- Layout measurements.
- Design token references.
- Relevant implementation notes.

### E. Exported assets

Export relevant assets in supported formats.

Use SVG for vector assets when appropriate.

Keep filenames descriptive and organized.

### F. Design reference exports

Where supported, export high-fidelity visual references and editable design data.

Do not assume that a PNG or PDF export is sufficient for development.

If OpenPencil supports an editable native format, prioritize it.

If OpenPencil supports structured design data or code export, investigate and use the most useful option.

If a requested export format is not supported, clearly document that limitation and provide the closest supported alternative.

Do not create or recommend a source-code architecture, folder structure, or implementation scaffold. The scope of this task is the design project and its visual handoff, not the application's codebase.

---

# 13. EXECUTION WORKFLOW

Work in the following order:

**PHASE 1 — INSPECTION**

- Inspect the project.
- Read relevant skills.
- Inspect OpenPencil MCP capabilities.
- Inspect the existing Design System.
- Identify reusable components.
- Determine export options.

**PHASE 2 — DESIGN SYSTEM MAPPING**

- Document the actual tokens.
- Map the existing component library.
- Identify any missing components.
- Define a compatible component architecture.
- Do not modify existing tokens.

**PHASE 3 — COMPONENT CREATION**

- Build reusable components.
- Define variants.
- Define interactive states.
- Maintain naming consistency.

**PHASE 4 — DESKTOP DESIGN**

- Create the complete desktop homepage.
- Build the main QR generator.
- Add informational sections.
- Add advertising placeholders.

**PHASE 5 — RESPONSIVE DESIGN**

- Create mobile layouts.
- Create tablet layouts.
- Verify component adaptation.

**PHASE 6 — INTERACTION STATES**

- Create the main product states.
- Verify consistency between components and screens.

**PHASE 7 — QUALITY ASSURANCE**

Review the entire design.

Check for:

- Design System consistency.
- Repeated or duplicated components.
- Incorrect spacing.
- Inconsistent typography.
- Arbitrary colors.
- Missing states.
- Broken responsive layouts.
- Incomplete sections.
- Naming inconsistencies.
- Export readiness.

**PHASE 8 — EXPORT AND HANDOFF**

- Save the complete project.
- Export all supported deliverables.
- Organize assets.
- Prepare developer documentation.
- Report any unsupported export capabilities.

---

# 14. FINAL ACCEPTANCE CRITERIA

The task is complete only when:

- The complete GenerarUnQR MVP has been designed.
- The existing Design System has been respected.
- No independent or competing design system has been introduced.
- All seven QR types have been covered.
- QR customization has been designed.
- Logo upload has been designed.
- Live preview has been designed.
- PNG, SVG, and PDF download options have been designed.
- Desktop, tablet, and mobile experiences exist.
- Important interaction states are included.
- Components are reusable and properly organized.
- Advertising placements are clearly identified.
- The project is organized for developer handoff.
- All available export options have been investigated and used appropriately.
- Any limitations are documented.

## FINAL INSTRUCTION

Prioritize design quality, consistency, usability, and implementation readiness over visual experimentation.

Do not start by inventing a visual style.

**First understand the existing Design System. Then build GenerarUnQR entirely around it.**

The final result must look and behave like a cohesive product designed with a mature, established component system, not a collection of independently styled screens.

Execute the work directly in OpenPencil through its MCP tools. Do not stop after presenting a plan or describing what you intend to do. Create the actual design deliverables.
