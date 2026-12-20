import { cache } from "react";
import { getSettings } from "./firestore/settings";

// Share the public settings read between layout and page for this request only.
export const getPublicSettings = cache(getSettings);
