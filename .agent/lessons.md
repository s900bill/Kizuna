# Kizuna AI Developer Lessons

This file contains accumulated knowledge, encountered bugs, and fixes specific to the Kizuna React Native codebase, to prevent future AI agents from repeating past mistakes.

## [2026-03-07] Android Fabric Shadow Transparency Artifact (elevation bleed)

**The Bug:** When building for Android with the New Architecture (Fabric), using `TouchableOpacity` (or anything that manipulates opacity) around an element that uses `elevation` (shadows) together with `borderRadius`, Android will render a thick, solid dark grey box behind the card during the opacity fade animation. This looks like a dirty, massive gray shadow appearing inside the content.

**The Cause:** Android's rendering engine on Fabric struggles to interpolate the alpha channel on elevated view boundaries accurately when the background becomes semi-transparent. It physically draws the shadow layer behind the view, which "bleeds" through the card as the card becomes transparent.

**The Fix:** NEVER use `TouchableOpacity` as the wrapper for elevated cards (e.g. `SurfaceCard` with `variant="elevated"`).
Always use `Pressable` and handle the click effect via:

1. `android_ripple={{ color: "rgba(0,0,0,0.05)" }}` for a native Android effect (which does not manipulate the actual card opacity).
2. For iOS only, conditionally apply opacity in the style array: `Platform.OS === 'ios' && pressed && { opacity: 0.7 }`.
