
const SUPABASE_URL = "https://jtkknvqdhcgpeyvtrvdq.supabase.co/rest/v1/";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_tLUfklzSRvJus4rhsz6rIw_-U8D7ODf";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

console.log("تم الاتصال بإعدادات Supabase بنجاح");
async function loadHotels() {
  const { data, error } = await supabaseClient
    .from("hotels")
    .select("hotel_id, hotel_name, address, city, description, rating, phone");

  if (error) {
    console.log("خطأ في عرض الفنادق:", error.message);
    return;
  }

  console.log("بيانات الفنادق:", data);
}

loadHotels();
