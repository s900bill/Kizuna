# Kizuna Design System: Aurora Glassmorphism

This document defines the design standards for the Kizuna application, ensuring a premium, unified aesthetic across all screens.

## 1. Core Philosophy
- **Light & Ethereal**: Use light, airy gradients (`BackgroundGradient`) instead of solid backgrounds.
- **Glassmorphism**: Content should float on semi-transparent cards (`GlassCard`) with blur effects.
- **Depth**: Use subtle shadows and borders to create hierarchy without heavy lines.
- **Vibrant yet Readable**: Use deeply saturated colors for interactive elements (#1E3A8A Blue) against soft pastel backgrounds.

## 2. Color Palette

### Backgrounds (Aurora Gradient)
- **Top-Left**: `#E0F2FE` (Light Blue)
- **Middle**: `#F3E8FF` (Pale Purple)
- **Bottom-Right**: `#FCE7F3` (Soft Rose)

### Typography
- **Primary Text**: `#374151` (Gray-700) - Used for headings and main content. High contrast on light bg.
- **Secondary Text**: `#4B5563` (Gray-600) - Used for subtitles and metadata.
- **Interactive/Brand**: `#1E3A8A` (Deep Blue) - Used for primary actions, icons, and active states.
- **Error**: `#EF4444` (Red-500)

### Glass Elements (GlassCard)
- **Gradient**: `rgba(255, 255, 255, 0.6)` to `rgba(255, 255, 255, 0.25)`
- **Border**: `rgba(255, 255, 255, 0.65)` (1.5px solid)
- **Shadow**: `#4C1D95` (Deep Violet), Opacity 0.15

## 3. Core Components Usage

### Page Layout
All pages MUST be wrapped in `<BackgroundGradient>`.
Native headers should generally be hidden (`headerShown: false`) in favor of custom transparent headers to maximize the gradient effect.

```tsx
<BackgroundGradient style={styles.container}>
  <CustomHeader />
  <Content />
</BackgroundGradient>
```

### Cards
Use `<GlassCard>` for any content container (list items, forms, details).

```tsx
<GlassCard style={styles.card}>
  <Text style={styles.title}>Content Title</Text>
</GlassCard>
```

### Headers
Use a custom header block with a transparent background.
- **Back Button**: Circular, glass style (`rgba(255,255,255,0.7)`), 40x40 size.
- **Title**: Large, bold, dark text (`#1E3A8A`).

## 4. Typography Rules
- **Page Titles**: FontSize 32, FontWeight 800, Color #1E3A8A.
- **Section Headers**: FontSize 20, FontWeight 700, Color #374151.
- **Body Text**: FontSize 16, Regular, Color #374151.
- **Metadata/Time**: FontSize 14, Color #6B7280.
