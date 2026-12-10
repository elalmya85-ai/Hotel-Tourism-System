
const SUPABASE_URL = "https://jtkknvqdhcgpeyvtrvdq.supabase.co";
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
async function adminLogin() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");

  message.textContent = "جاري تسجيل الدخول...";

  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email: email,
      password: password
    });

  if (error) {
    message.textContent = "خطأ في تسجيل الدخول: " + error.message;
    return;
  }

  const { data: admin, error: adminError } =
    await supabaseClient
      .from("admins")
      .select("role")
      .eq("user_id", data.user.id)
      .single();

  if (adminError || !admin || admin.role !== "مدير") {
    message.textContent = "هذا الحساب ليس لديه صلاحية المدير";
    await supabaseClient.auth.signOut();
    return;
  }

  message.textContent = "تم تسجيل دخول المدير بنجاح";
  window.location.href = "dashboard.html";
}

