import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || '';

if (!supabaseUrl || !supabaseKey) {
    console.warn("Supabase Config Missing! Set SUPABASE_URL and SUPABASE_SERVICE_KEY in .env");
}

const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: false,
    }
});

export const supabasePersistence = {
    fetch: async ({ documentName }: { documentName: string }) => {
        try {
            const { data, error } = await supabase
                .from('documents')
                .select('data')
                .eq('name', documentName)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    // Document doesn't exist yet, return null to let Hocuspocus create it
                    return null;
                }
                console.error('[Supabase] Error fetching document:', error);
                return null;
            }

            if (data && data.data) {
                // IMPORTANT: handling the bytea format from Supabase
                // supabase-js returns it as a string (hex) or Buffer
                // Hocuspocus needs Uint8Array.
                if (typeof data.data === 'string') {
                    // Check if it is a hex string (postgres bytea often comes as hex-encoded string starting with \x or just raw)
                    // Postgres returns hex starting with \x. Node Buffer won't like that.
                    let hex = data.data;
                    if (hex.startsWith('\\x')) {
                        hex = hex.slice(2);
                    }
                    return new Uint8Array(Buffer.from(hex, 'hex'));
                }
                return new Uint8Array(data.data);
            }
            return null;
        } catch (err) {
            console.error('[Supabase] Unexpected error in fetch:', err);
            return null;
        }
    },

    store: async ({ documentName, state }: { documentName: string, state: Uint8Array }) => {
        try {
            // Postgres "bytea" columns expect a hex string starting with "\x" when sent via JSON/PostgREST
            // This avoids issues with supabase-js serialization of Buffers
            const hexData = '\\x' + Buffer.from(state).toString('hex');

            const { error } = await supabase
                .from('documents')
                .upsert({
                    name: documentName,
                    data: hexData,
                    last_active: new Date().toISOString()
                }, { onConflict: 'name' });

            if (error) {
                console.error('[Supabase] Error storing document:', error);
                console.error('Error Details:', {
                    code: error.code,
                    message: error.message,
                    details: error.details,
                    hint: error.hint
                });

                if (error.code === '42P01') {
                    console.error("Table 'documents' does not exist! Did you run the SQL creation script?");
                }
            } else {
                console.log(`[Supabase] Successfully stored "${documentName}"`);
            }
        } catch (err) {
            console.error('[Supabase] Unexpected error in store:', err);
        }
    }
};
