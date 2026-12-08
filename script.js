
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

  const hotelsList = document.getElementById("hotels-list");

  if (error) {
    hotelsList.innerHTML = "حصل خطأ: " + error.message;
    console.log(error);
    return;
  }

  hotelsList.innerHTML = data.map(hotel => `
    <div>
      <h3>${hotel.hotel_name}</h3>
      <p>المدينة: ${hotel.city}</p>
      <p>العنوان: ${hotel.address}</p>
      <p>التقييم: ${hotel.rating}</p>
      <p>الهاتف: ${hotel.phone}</p>
    </div>
  `).join("");
}

loadHotels();
