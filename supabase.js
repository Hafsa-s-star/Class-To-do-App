import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

const supabaseUrl = "https://uiwmuwqarhngnhppqfqo.supabase.co";
const supabaseKey = "sb_publishable_lXI3MvI6rVyWQKQ4P5r2ZA_zP8Ix1D7";

const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
