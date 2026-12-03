
const SUPABASE_URL = "https://bmtsyotxiczqqzcepgep.supabase.co";

const SUPABASE_KEY = "sb_publishable_mAMpC7A6qZ2evky6sMEfMA_5ol6ZCfo";

window.db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
