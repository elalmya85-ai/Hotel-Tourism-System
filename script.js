
const SUPABASE_URL = "https://jtkknvqdhcgpeyvtrvdq.supabase.co/rest/v1/";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_tLUfklzSRvJus4rhsz6rIw_-U8D7ODf";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

console.log("تم الاتصال بإعدادات Supabase بنجاح");
