// Where the hero's scan line is, in viewport px, for the cursor to decide
// whether it's over paper or system. null when no scan is on screen.
export const scanState: { lineY: number | null } = { lineY: null };
