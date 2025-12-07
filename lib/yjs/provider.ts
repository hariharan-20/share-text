import { WebrtcProvider } from "y-webrtc";
import { HocuspocusProvider } from "@hocuspocus/provider";
import * as Y from "yjs";
import { getRandomColor } from "../utils/colors";
import { getRandomName } from "../utils/names";

// Define the UserAwareness type for better type safety
export interface UserAwareness {
    name: string;
    color: string;
}

export const createDoc = () => new Y.Doc();

import { IndexeddbPersistence } from "y-indexeddb";

export const createProvider = (room: string, doc: Y.Doc, type: 'webrtc' | 'websocket' = 'websocket') => {
    let provider;

    if (type === 'websocket') {
        // Use the dedicated Hocuspocus provider for best compatibility with our server
        provider = new HocuspocusProvider({
            url: process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:1234",
            name: room,
            document: doc,
        });
    } else {
        // Default to WebRTC for serverless peer-to-peer
        provider = new WebrtcProvider(room, doc, {
            signaling: ['wss://signaling.yjs.dev', 'wss://y-webrtc-signaling-eu.herokuapp.com', 'wss://y-webrtc-signaling-us.herokuapp.com']
        });
    }

    // Offline support
    // This will store the document in the browser's IndexedDB
    // It allows for offline editing and faster load times
    // ONLY enabled for WebRTC or if explicitly desired. 
    // For Hocuspocus/WebSocket, we rely on the server validation usually, 
    // but having it doesn't hurt unless we want to strictly test server wipe.

    if (type !== 'websocket') {
        const persistence = new IndexeddbPersistence(room, doc);
    }

    return provider;
};
