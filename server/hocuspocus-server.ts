import { Server } from "@hocuspocus/server";
import { Logger } from "@hocuspocus/extension-logger";
import { Database } from "@hocuspocus/extension-database";
import { supabasePersistence } from "./persistence/supabase";
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

// Configuration
const PORT = Number(process.env.PORT) || 1234;
const RETENTION_PERIOD = 24 * 60 * 60 * 1000; // 24 hours
const CLEANUP_INTERVAL = 60 * 60 * 1000;      // Run every 1 hour

// Supabase Client for Retention Cleanup
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || '';

if (!supabaseUrl || !supabaseKey) {
    console.warn("⚠️  Supabase environment variables missing. Persistence and Cleanup may fail.");
}

const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: false,
    }
});

// 1. Configure Server
const server = Server.configure({
    port: PORT,
    extensions: [
        new Logger(),
        // Use the Database extension with our custom Supabase adapter
        new Database(supabasePersistence),
    ],

    async onConnect(data) {
        console.log(`[Connect] User joining document: ${data.documentName}`);
    },

    async onDisconnect(data) {
        // Log disconnection
        // We could also check connection count to see if the room is empty
        console.log(`[Disconnect] User left document: ${data.documentName}`);
    },
});

// 2. Start Server
server.listen().then(() => {
    console.log(`
    - Hocuspocus Server running!
    - Port: ${PORT}
    - Persistence: Supabase (PostgreSQL)
    - Retention Policy: ${RETENTION_PERIOD / 3600000} hours
    `);
});

// 3. Periodic Cleanup Job (Retention Logic)
setInterval(async () => {
    console.log("[Retention] Running cleanup job...");
    const expirationDate = new Date(Date.now() - RETENTION_PERIOD);

    // Logic: Delete documents where 'last_active' is older than 24 hours.
    // This assumes the 'documents' table has a 'last_active' timestamp column.
    // Our 'supabasePersistence.store' method updates this timestamp on every save.

    try {
        const { error, count } = await supabase
            .from('documents')
            .delete({ count: 'exact' })
            .lt('last_active', expirationDate.toISOString());

        if (error) {
            console.error("[Retention] Error deleting expired documents:", error);
            console.error('[Retention] Error Details:', JSON.stringify(error, null, 2));
        } else {
            if (count !== null && count > 0) {
                console.log(`[Retention] Successfully deleted ${count} expired documents.`);
            } else {
                // Reduce noise, only log cleanup if something happened or on startup
                // console.log("[Retention] No expired documents found to delete.");
            }
        }
    } catch (err) {
        console.error("[Retention] Unexpected error during cleanup:", err);
    }

}, CLEANUP_INTERVAL);
