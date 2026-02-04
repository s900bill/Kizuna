import { useEffect, useState, useCallback } from "react";
import { Platform } from "react-native";
import ShareMenu, { ShareCallback, ShareData } from "react-native-share-menu";
import { useRouter, Href } from "expo-router";
import { parseAndroidShareText } from "@/lib/parsePlaceLink";

export function ShareIntentListener() {
    const router = useRouter();
    const [hasHandledInitialShare, setHasHandledInitialShare] = useState(false);

    const handleShare = useCallback((share: ShareData | null) => {
        if (!share || !share.data) return;

        // Ensure we only handle text shares
        if (share.mimeType !== "text/plain") return;

        // Parse the share data
        // Android share text format is usually: "Name\nAddress\nURL"
        const text = share.data as string;
        const parsed = parseAndroidShareText(text);

        if (parsed && parsed.link) {
            // Navigate to add screen with params
            // We need to determine which trip to add to. 
            // Since this is a global listener, we might need to ask the user to select a trip first,
            // or default to the last active trip.
            // For now, let's assume we need to redirect to a trip selection or if we are already in a trip context?
            // Actually, the requirement is to add to wishlist. 
            // If we are deep in the app, maybe we can just push.
            // But if coming from outside, we might need a "ShareTarget" screen.

            // Simplification: Navigate to the first available trip or a trip selector.
            // Since we don't have a "Select Trip for Share" screen yet, 
            // logic: If use is already in a trip, use that. If not, maybe just show an alert or navigation?
            // Wait, the user story implies seamless addition. 

            // Let's rely on the router to handle params.
            // We'll pass the parsed data to a specific route that handles "incoming share"
            // Since we don't have a dedicated "Pick Trip" screen for sharing, 
            // I'll stick to a simple strategy:
            // If the user has a "last active trip" (stored in storage?), use that.
            // Or, navigate to the specific trip page if we can determine it.

            // For this iteration, let's just log or try to navigate to a generic handler.
            // BUT, the most robust way is to navigate to a 'Select Trip' modal or similar.
            // Given the current app structure, let's simply store the shared item in a global state 
            // or navigate to the HOME screen with params to trigger a "Select Trip" modal.

            // However, to keep it simple as per request: 
            // Implementation Plan didn't specify the "Select Trip" flow.
            // I will implement this as a listener that perhaps sets a global state or
            // if we are lucky and the user is on a trip page, it works.

            // Better approach: Navigate to a new route `(app)/share-target` which lists trips to add to.
            // But I cannot create new complex UI without asking.

            // Alternative: Check if we can just pass params to `(app)/index` and let it handle "Incoming Share Item".

            console.log("Received Share Intent:", parsed);

            router.push({
                pathname: '/trip/select',
                params: {
                    title: parsed.title,
                    address: parsed.address,
                    link: parsed.link,
                    type: parsed.type || 'spot' // Default to spot
                }
            } as any)
        }
    }, []);

    useEffect(() => {
        if (Platform.OS !== "android") return;

        // Check for initial share (app opened via share)
        ShareMenu.getInitialShare(handleShare);

        // Listen for shares while app is open
        const listener = ShareMenu.addNewShareListener(handleShare);

        return () => {
            listener.remove();
        };
    }, [handleShare]);

    return null;
}
