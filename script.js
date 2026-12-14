
const SUPABASE_URL = "https://jtkknvqdhcgpeyvtrvdq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_tLUfklzSRvJus4rhsz6rIw_-U8D7ODf";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

console.log("تم الاتصال بإعدادات Supabase بنجاح");
async function loadHotels() {
  const hotelsList = document.getElementById("hotels-list");

  if (!hotelsList) {
    alert("مكان عرض الفنادق غير موجود");
    return;
  }

  hotelsList.innerHTML = "جاري تحميل الفنادق...";

  try {
    const { data, error } = await supabaseClient
      .from("hotels")
      .select("hotel_id, hotel_name, address, city, description, rating, phone");

    if (error) {
      hotelsList.innerHTML = "حصل خطأ: " + error.message;
      return;
    }

    if (!data || data.length === 0) {
      hotelsList.innerHTML = "لا توجد فنادق مسجلة";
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

  } catch (err) {
    hotelsList.innerHTML = "حصل خطأ: " + err.message;
  }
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
  window.location.replace("dashboard.html");
}
async function addHotel() {
  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !userData.user) {
    alert("يجب تسجيل دخول المدير أولاً");
    return;
  }

  const { data: admin, error: adminError } =
    await supabaseClient
      .from("admins")
      .select("admin_id")
      .eq("user_id", userData.user.id)
      .single();

  if (adminError || !admin) {
    alert("لم يتم العثور على بيانات المدير");
    return;
  }

  const { error } = await supabaseClient
    .from("hotels")
    .insert([{
      hotel_name: document.getElementById("hotel_name").value,
      address: document.getElementById("hotel_address").value,
      city: document.getElementById("hotel_city").value,
      description: document.getElementById("hotel_description").value,
      rating: Number(document.getElementById("hotel_rating").value),
      phone: document.getElementById("hotel_phone").value,
      admin_id: admin.admin_id
    }]);

  if (error) {
    alert("حصل خطأ: " + error.message);
    return;
  }

  alert("تمت إضافة الفندق بنجاح");
    }

async function loadAdminHotels() {
  const list = document.getElementById("hotels-admin-list");

  if (!list) return;

  list.innerHTML = "جاري تحميل الفنادق...";

  const { data, error } = await supabaseClient
    .from("hotels")
    .select("hotel_id, hotel_name, address, city, rating, phone")
    .order("hotel_id", { ascending: true });

  if (error) {
    list.innerHTML = "حصل خطأ: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = "لا توجد فنادق مسجلة";
    return;
  }
 list.innerHTML = data.map(hotel => `
  <div class="card">
    <h3>${hotel.hotel_name}</h3>
    <p>المدينة: ${hotel.city}</p>
    <p>العنوان: ${hotel.address}</p>
    <p>التقييم: ${hotel.rating}</p>
    <p>الهاتف: ${hotel.phone}</p>

    <button type="button" onclick="editHotel(${hotel.hotel_id})">
  تعديل الفندق
</button>

<button type="button" onclick="deleteHotel(${hotel.hotel_id})">
  حذف الفندق
</button>
  </div>
`).join("");
}
async function deleteHotel(hotelId) {
  if (!confirm("هل أنت متأكد من حذف هذا الفندق؟")) return;

  const { error } = await supabaseClient
    .from("hotels")
    .delete()
    .eq("hotel_id", hotelId);

  if (error) {
    alert("حصل خطأ أثناء الحذف: " + error.message);
    return;
  }

  alert("تم حذف الفندق بنجاح");
  loadAdminHotels();
    }
async function editHotel(hotelId) {
  const newName = prompt("اكتب اسم الفندق الجديد:");
  if (newName === null || newName.trim() === "") return;

  const newCity = prompt("اكتب المدينة الجديدة:");
  if (newCity === null || newCity.trim() === "") return;

  const { error } = await supabaseClient
    .from("hotels")
    .update({
      hotel_name: newName,
      city: newCity
    })
    .eq("hotel_id", hotelId);

  if (error) {
    alert("حصل خطأ أثناء التعديل: " + error.message);
    return;
  }

  alert("تم تعديل بيانات الفندق بنجاح");
  loadAdminHotels();
}
async function addRoom() {
  const hotelId = Number(document.getElementById("room_hotel_id").value);

  const roomNumber = document.getElementById("room_number").value;
  const roomType = document.getElementById("room_type").value;
  const price = Number(document.getElementById("room_price").value);
  const capacity = Number(document.getElementById("room_capacity").value);
  const status = document.getElementById("room_status").value;

  const { error } = await supabaseClient
    .from("rooms")
    .insert([{
      hotel_id: hotelId,
      room_number: roomNumber,
      room_type: roomType,
      price_per_night: price,
      capacity: capacity,
      status: status
    }]);

  if (error) {
    alert("حصل خطأ: " + error.message);
    return;
  }

  alert("تمت إضافة الغرفة بنجاح");
}

async function loadAdminRooms() {
  const list = document.getElementById("rooms-admin-list");

  if (!list) return;

  list.innerHTML = "جاري تحميل الغرف...";

  const { data, error } = await supabaseClient
    .from("rooms")
    .select("room_id, hotel_id, room_number, room_type, price_per_night, capacity, status")
    .order("room_id", { ascending: true });

  if (error) {
    list.innerHTML = "حصل خطأ: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = "لا توجد غرف مسجلة";
    return;
  }

  list.innerHTML = data.map(room => `
    <div class="card">
      <h3>الغرفة رقم: ${room.room_number}</h3>
      <p>رقم الفندق: ${room.hotel_id}</p>
      <p>نوع الغرفة: ${room.room_type}</p>
      <p>سعر الليلة: ${room.price_per_night}</p>
      <p>عدد الأشخاص: ${room.capacity}</p>
            <p>الحالة: ${room.status}</p>

    <button type="button" onclick="editRoom(${room.room_id})">
  تعديل الغرفة
</button>

<button type="button" onclick="deleteRoom(${room.room_id})">
  حذف الغرفة
</button>
      

    </div>
  `).join("");
    }
async function editRoom(roomId) {
  const newRoomNumber = prompt("اكتب رقم الغرفة الجديد:");
  if (newRoomNumber === null || newRoomNumber.trim() === "") return;

  const newRoomType = prompt("اكتب نوع الغرفة الجديد:");
  if (newRoomType === null || newRoomType.trim() === "") return;

  const newPrice = prompt("اكتب سعر الليلة الجديد:");
  if (newPrice === null || newPrice.trim() === "") return;

  const newCapacity = prompt("اكتب عدد الأشخاص الجديد:");
  if (newCapacity === null || newCapacity.trim() === "") return;

  const newStatus = prompt("اكتب حالة الغرفة: متاحة أو محجوزة أو صيانة");
  if (newStatus === null || newStatus.trim() === "") return;

  const { error } = await supabaseClient
    .from("rooms")
    .update({
      room_number: newRoomNumber,
      room_type: newRoomType,
      price_per_night: Number(newPrice),
      capacity: Number(newCapacity),
      status: newStatus
    })
    .eq("room_id", roomId);

  if (error) {
    alert("حصل خطأ أثناء التعديل: " + error.message);
    return;
  }

  alert("تم تعديل بيانات الغرفة بنجاح");
  loadAdminRooms();
}
async function deleteRoom(roomId) {
  const confirmDelete = confirm("هل أنت متأكد من حذف الغرفة؟");

  if (!confirmDelete) return;

  const { error } = await supabaseClient
    .from("rooms")
    .delete()
    .eq("room_id", roomId);

  if (error) {
    alert("حصل خطأ أثناء حذف الغرفة: " + error.message);
    return;
  }

  alert("تم حذف الغرفة بنجاح");

  loadAdminRooms();
}

async function addCustomer() {
  const name = document.getElementById("customer_name").value.trim();
  const email = document.getElementById("customer_email").value.trim();
  const phone = document.getElementById("customer_phone").value.trim();

  if (!name || !email || !phone) {
    alert("من فضلك املئي جميع بيانات العميل");
    return;
  }

  const { error } = await supabaseClient
    .from("customers")
    .insert([{
      full_name: name,
      email: email,
      phone: phone
    }]);

  if (error) {
    alert("حصل خطأ: " + error.message);
    return;
  }

  alert("تمت إضافة العميل بنجاح");

  document.getElementById("customer_name").value = "";
  document.getElementById("customer_email").value = "";
  document.getElementById("customer_phone").value = "";

  loadAdminCustomers();
}

async function loadAdminCustomers() {
  const list = document.getElementById("customers-admin-list");

  list.innerHTML = "جاري تحميل العملاء...";

  const { data, error } = await supabaseClient
    .from("customers")
    .select("customer_id, full_name, email, phone")
    .order("customer_id", { ascending: true });

  if (error) {
    list.innerHTML = "حصل خطأ: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = "لا يوجد عملاء مسجلون";
    return;
  }

  list.innerHTML = data.map(customer => `
    <div class="card">
      <h3>${customer.full_name}</h3>
      <p>البريد الإلكتروني: ${customer.email}</p>
      <p>رقم الهاتف: ${customer.phone}</p>
      <p>رقم العميل: ${customer.customer_id}</p>
      <button type="button" onclick="editCustomer(${customer.customer_id})">
  تعديل العميل
</button>

<button type="button" onclick="deleteCustomer(${customer.customer_id})">
  حذف العميل
</button>
  
    </div>
  `).join("");
}

async function editCustomer(customerId) {
  const newName = prompt("اكتبي اسم العميل الجديد:");
  if (newName === null || newName.trim() === "") return;

  const newEmail = prompt("اكتبي البريد الإلكتروني الجديد:");
  if (newEmail === null || newEmail.trim() === "") return;

  const newPhone = prompt("اكتبي رقم الهاتف الجديد:");
  if (newPhone === null || newPhone.trim() === "") return;

  const { error } = await supabaseClient
    .from("customers")
    .update({
      full_name: newName,
      email: newEmail,
      phone: newPhone
    })
    .eq("customer_id", customerId);

  if (error) {
    alert("حصل خطأ أثناء التعديل: " + error.message);
    return;
  }

  alert("تم تعديل بيانات العميل بنجاح");
  loadAdminCustomers();
                                       }

async function deleteCustomer(customerId) {
  const confirmDelete = confirm("هل أنت متأكد من حذف العميل؟");

  if (!confirmDelete) return;

  const { error } = await supabaseClient
    .from("customers")
    .delete()
    .eq("customer_id", customerId);

  if (error) {
    alert("حصل خطأ أثناء حذف العميل: " + error.message);
    return;
  }

  alert("تم حذف العميل بنجاح");

  loadAdminCustomers(); 
}
async function addTrip() {
  const { data: userData, error: userError } =
    await supabaseClient.auth.getUser();

  if (userError || !userData.user) {
    alert("يجب تسجيل دخول المدير أولاً");
    return;
  }

  const { data: admin, error: adminError } =
    await supabaseClient
      .from("admins")
      .select("admin_id")
      .eq("user_id", userData.user.id)
      .single();

  if (adminError || !admin) {
    alert("لم يتم العثور على بيانات المدير");
    return;
  }

  const name = document.getElementById("trip_name").value.trim();
  const destination = document.getElementById("trip_destination").value.trim();
  const departureDate = document.getElementById("trip_departure_date").value;
  const returnDate = document.getElementById("trip_return_date").value;
  const price = Number(document.getElementById("trip_price").value);
  const totalSeats = Number(document.getElementById("trip_total_seats").value);
  const description = document.getElementById("trip_description").value.trim();

  if (
    !name || !destination || !departureDate || !returnDate ||
    document.getElementById("trip_price").value === "" ||
    document.getElementById("trip_total_seats").value === ""
  ) {
    alert("من فضلك املئي جميع البيانات المطلوبة");
    return;
  }

  if (returnDate < departureDate || price < 0 || totalSeats <= 0) {
    alert("راجعي التواريخ والسعر وعدد المقاعد");
    return;
  }

  const { error } = await supabaseClient
    .from("trips")
    .insert([{
      trip_name: name,
      destination: destination,
      departure_date: departureDate,
      return_date: returnDate,
      price: price,
      total_seats: totalSeats,
      description: description,
      admin_id: admin.admin_id
    }]);

  if (error) {
    alert("حصل خطأ: " + error.message);
    return;
  }

  alert("تمت إضافة الرحلة بنجاح");

  document.getElementById("trip_name").value = "";
  document.getElementById("trip_destination").value = "";
  document.getElementById("trip_departure_date").value = "";
  document.getElementById("trip_return_date").value = "";
  document.getElementById("trip_price").value = "";
  document.getElementById("trip_total_seats").value = "";
  document.getElementById("trip_description").value = "";

  loadAdminTrips();
}
async function loadAdminTrips() {
  const list = document.getElementById("trips-admin-list");

  list.innerHTML = "جاري تحميل الرحلات...";

  const { data, error } = await supabaseClient
    .from("trips")
    .select("trip_id, trip_name, destination, departure_date, return_date, price, total_seats, description")
    .order("trip_id", { ascending: true });

  if (error) {
    list.innerHTML = "حصل خطأ: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = "لا توجد رحلات مسجلة";
    return;
  }

  list.innerHTML = data.map(trip => `
    <div class="card">
      <h3>${trip.trip_name}</h3>
      <p>وجهة الرحلة: ${trip.destination}</p>
      <p>تاريخ الذهاب: ${trip.departure_date}</p>
      <p>تاريخ العودة: ${trip.return_date}</p>
      <p>سعر الرحلة: ${trip.price}</p>
      <p>عدد المقاعد: ${trip.total_seats}</p>
      <p>الوصف: ${trip.description || "لا يوجد وصف"}</p>
      <p>رقم الرحلة: ${trip.trip_id}</p>

      <button type="button" onclick="editTrip(${trip.trip_id})">
        تعديل الرحلة
      </button>

      <button type="button" onclick="deleteTrip(${trip.trip_id})">
        حذف الرحلة
      </button>
    </div>
  `).join("");
}

async function editTrip(tripId) {
  const newName = prompt("اكتبي اسم الرحلة الجديد:");
  if (newName === null || newName.trim() === "") return;

  const newDestination = prompt("اكتبي وجهة الرحلة الجديدة:");
  if (newDestination === null || newDestination.trim() === "") return;

  const newDepartureDate = prompt("اكتبي تاريخ الذهاب الجديد (YYYY-MM-DD):");
  if (newDepartureDate === null || newDepartureDate.trim() === "") return;

  const newReturnDate = prompt("اكتبي تاريخ العودة الجديد (YYYY-MM-DD):");
  if (newReturnDate === null || newReturnDate.trim() === "") return;

  if (newReturnDate < newDepartureDate) {
    alert("تاريخ العودة لازم يكون بعد تاريخ الذهاب");
    return;
  }

  const newPrice = prompt("اكتبي سعر الرحلة الجديد:");
  if (newPrice === null || newPrice.trim() === "" || Number(newPrice) < 0) return;

  const newSeats = prompt("اكتبي عدد المقاعد الجديد:");
  if (newSeats === null || newSeats.trim() === "" || Number(newSeats) <= 0) return;

  const newDescription = prompt("اكتبي وصف الرحلة الجديد:");

  const { error } = await supabaseClient
    .from("trips")
    .update({
      trip_name: newName,
      destination: newDestination,
      departure_date: newDepartureDate,
      return_date: newReturnDate,
      price: Number(newPrice),
      total_seats: Number(newSeats),
      description: newDescription || ""
    })
    .eq("trip_id", tripId);

  if (error) {
    alert("حصل خطأ أثناء التعديل: " + error.message);
    return;
  }

  alert("تم تعديل الرحلة بنجاح");
  loadAdminTrips();
}

async function deleteTrip(tripId) {
  if (!confirm("هل أنت متأكد من حذف هذه الرحلة؟")) return;

  const { error } = await supabaseClient
    .from("trips")
    .delete()
    .eq("trip_id", tripId);

  if (error) {
    alert("حصل خطأ أثناء الحذف: " + error.message);
    return;
  }

  alert("تم حذف الرحلة بنجاح");
  loadAdminTrips();
                                  }


async function addTripBooking() {
  const customerId = Number(document.getElementById("booking_customer_id").value);
  const tripId = Number(document.getElementById("booking_trip_id").value);
  const travelersCount = Number(document.getElementById("booking_travelers_count").value);
  const totalPrice = Number(document.getElementById("booking_total_price").value);
  const status = document.getElementById("booking_status").value;

  if (!customerId || !tripId || travelersCount <= 0 ||
      document.getElementById("booking_total_price").value === "" ||
      totalPrice < 0) {
    alert("من فضلك راجعي بيانات الحجز");
    return;
  }

  const { error } = await supabaseClient
    .from("tripbookings")
    .insert([{
      customer_id: customerId,
      trip_id: tripId,
      booking_date: new Date().toISOString(),
      travelers_count: travelersCount,
      total_price: totalPrice,
      booking_status: status
    }]);

  if (error) {
    alert("حصل خطأ أثناء إضافة الحجز: " + error.message);
    return;
  }

  alert("تمت إضافة الحجز بنجاح");
  loadAdminTripBookings();
}

async function loadAdminTripBookings() {
  const list = document.getElementById("trip-bookings-admin-list");

  list.innerHTML = "جاري تحميل الحجوزات...";

  const { data, error } = await supabaseClient
    .from("tripbookings")
    .select("trip_booking_id, customer_id, trip_id, booking_date, travelers_count, total_price, booking_status")
    .order("trip_booking_id", { ascending: true });

  if (error) {
    list.innerHTML = "حصل خطأ: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = "لا توجد حجوزات مسجلة";
    return;
  }

  list.innerHTML = data.map(booking => `
    <div class="card">
      <p>رقم الحجز: ${booking.trip_booking_id}</p>
      <p>رقم العميل: ${booking.customer_id}</p>
      <p>رقم الرحلة: ${booking.trip_id}</p>
      <p>تاريخ الحجز: ${booking.booking_date}</p>
      <p>عدد المسافرين: ${booking.travelers_count}</p>
      <p>السعر الإجمالي: ${booking.total_price}</p>
      <p>حالة الحجز: ${booking.booking_status}</p>

      <button type="button" onclick="editTripBooking(${booking.trip_booking_id})">
        تعديل الحجز
      </button>

      <button type="button" onclick="deleteTripBooking(${booking.trip_booking_id})">
        حذف الحجز
      </button>
    </div>
  `).join("");
}

async function editTripBooking(bookingId) {
  const count = prompt("اكتبي عدد المسافرين الجديد:");
  if (count === null || count.trim() === "" || Number(count) <= 0) return;

  const price = prompt("اكتبي السعر الإجمالي الجديد:");
  if (price === null || price.trim() === "" || Number(price) < 0) return;

  const status = prompt("اكتبي حالة الحجز الجديدة: مؤكد أو قيد التأكيد أو ملغي");
  if (status === null || status.trim() === "") return;

  const { error } = await supabaseClient
    .from("tripbookings")
    .update({
      travelers_count: Number(count),
      total_price: Number(price),
      booking_status: status
    })
    .eq("trip_booking_id", bookingId);

  if (error) {
    alert("حصل خطأ أثناء التعديل: " + error.message);
    return;
  }

  alert("تم تعديل الحجز بنجاح");
  loadAdminTripBookings();
}

async function deleteTripBooking(bookingId) {
  if (!confirm("هل أنت متأكدة من حذف هذا الحجز؟")) return;

  const { error } = await supabaseClient
    .from("tripbookings")
    .delete()
    .eq("trip_booking_id", bookingId);

  if (error) {
    alert("حصل خطأ أثناء الحذف: " + error.message);
    return;
  }

  alert("تم حذف الحجز بنجاح");
  loadAdminTripBookings();
      }
  
async function addRoomBooking() {
  const customerId = Number(document.getElementById("room_booking_customer_id").value);
  const roomId = Number(document.getElementById("room_booking_room_id").value);
  const checkIn = document.getElementById("room_booking_check_in").value;
  const checkOut = document.getElementById("room_booking_check_out").value;
  const guestsCount = Number(document.getElementById("room_booking_guests_count").value);
  const totalPrice = Number(document.getElementById("room_booking_total_price").value);
  const status = document.getElementById("room_booking_status").value;

  if (!customerId || !roomId || !checkIn || !checkOut ||
      guestsCount <= 0 ||
      document.getElementById("room_booking_total_price").value === "" ||
      totalPrice < 0 || checkOut <= checkIn) {
    alert("من فضلك راجعي بيانات حجز الغرفة");
    return;
  }

  const { error } = await supabaseClient
    .from("bookings")
    .insert([{
      customer_id: customerId,
      room_id: roomId,
      booking_date: new Date().toISOString(),
      check_in: checkIn,
      check_out: checkOut,
      guests_count: guestsCount,
      total_price: totalPrice,
      booking_status: status
    }]);

  if (error) {
    alert("حصل خطأ أثناء إضافة الحجز: " + error.message);
    return;
  }

  alert("تمت إضافة حجز الغرفة بنجاح");
  loadAdminRoomBookings();
}

async function loadAdminRoomBookings() {
  const list = document.getElementById("room-bookings-admin-list");
  if (!list) return;

  list.innerHTML = "جاري تحميل حجوزات الغرف...";

  const { data, error } = await supabaseClient
    .from("bookings")
    .select("booking_id, customer_id, room_id, booking_date, check_in, check_out, guests_count, total_price, booking_status")
    .order("booking_id", { ascending: true });

  if (error) {
    list.innerHTML = "حصل خطأ: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = "لا توجد حجوزات غرف مسجلة";
    return;
  }

  list.innerHTML = data.map(booking => `
    <div class="card">
      <p>رقم الحجز: ${booking.booking_id}</p>
      <p>رقم العميل: ${booking.customer_id}</p>
      <p>رقم الغرفة: ${booking.room_id}</p>
      <p>تاريخ الحجز: ${booking.booking_date}</p>
      <p>تاريخ الدخول: ${booking.check_in}</p>
      <p>تاريخ الخروج: ${booking.check_out}</p>
      <p>عدد النزلاء: ${booking.guests_count}</p>
      <p>السعر الإجمالي: ${booking.total_price}</p>
      <p>حالة الحجز: ${booking.booking_status}</p>

      <button type="button" onclick="editRoomBooking(${booking.booking_id})">
        تعديل الحجز
      </button>

      <button type="button" onclick="deleteRoomBooking(${booking.booking_id})">
        حذف الحجز
      </button>
    </div>
  `).join("");
}
async function editRoomBooking(bookingId) {
  const count = prompt("اكتبي عدد النزلاء الجديد:");
  if (count === null || count.trim() === "" || Number(count) <= 0) return;

  const price = prompt("اكتبي السعر الإجمالي الجديد:");
  if (price === null || price.trim() === "" || Number(price) < 0) return;

  const status = prompt("اكتبي حالة الحجز الجديدة:");
  if (status === null || status.trim() === "") return;

  const { error } = await supabaseClient
    .from("bookings")
    .update({
      guests_count: Number(count),
      total_price: Number(price),
      booking_status: status
    })
    .eq("booking_id", bookingId);

  if (error) {
    alert("حصل خطأ أثناء التعديل: " + error.message);
    return;
  }

  alert("تم تعديل حجز الغرفة بنجاح");
  loadAdminRoomBookings();
}

async function deleteRoomBooking(bookingId) {
  if (!confirm("هل أنت متأكدة من حذف حجز الغرفة؟")) return;

  const { error } = await supabaseClient
    .from("bookings")
    .delete()
    .eq("booking_id", bookingId);

  if (error) {
    alert("حصل خطأ أثناء الحذف: " + error.message);
    return;
  }

  alert("تم حذف حجز الغرفة بنجاح");
  loadAdminRoomBookings();
      }
    

async function loadAvailableRooms() {
  const list = document.getElementById("available-rooms-list");
  const roomSelect = document.getElementById("guest_room_id");

  if (!list || !roomSelect) return;

  list.innerHTML = "جاري تحميل الغرف المتاحة...";
  roomSelect.innerHTML = '<option value="">اختار الغرفة المناسبة</option>';

  const { data, error } = await supabaseClient
    .from("rooms")
    .select("room_id, hotel_id, room_number, room_type, price_per_night, capacity, status")
    .eq("status", "متاحة")
    .order("room_id", { ascending: true });

  if (error) {
    list.innerHTML = "حصل خطأ: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = "لا توجد غرف متاحة حاليًا";
    return;
  }

  roomSelect.innerHTML =
  '<option value="">اختار الغرفة المناسبة</option>';

data.forEach(room => {
  const option = document.createElement("option");
  option.value = room.room_id;
  option.textContent =
    `الغرفة ${room.room_number} - ${room.room_type} - سعر الليلة ${room.price_per_night}`;
  roomSelect.appendChild(option);
});
  
    
  

  list.innerHTML = data.map(room => `
    <div class="card">
      <h3>الغرفة رقم: ${room.room_number}</h3>
      <p>نوع الغرفة: ${room.room_type}</p>
      <p>سعر الليلة: ${room.price_per_night}</p>
      <p>عدد الأشخاص: ${room.capacity}</p>
    </div>
  `).join("");
}

  
async function confirmRoomBooking() {
  const name = document.getElementById("guest_name").value.trim();
  const email = document.getElementById("guest_email").value.trim();
  const phone = document.getElementById("guest_phone").value.trim();
  const roomId = Number(document.getElementById("guest_room_id").value);
  const checkIn = document.getElementById("guest_check_in").value;
  const checkOut = document.getElementById("guest_check_out").value;
  const guests = Number(document.getElementById("guest_count").value);
  const message = document.getElementById("guest-booking-message");

  if (!name || !email || !phone || !roomId || !checkIn || !checkOut || guests <= 0) {
    message.textContent = "من فضلك املأ جميع البيانات";
    return;
  }

  message.textContent = "جاري تأكيد الحجز...";

  const { data, error } = await supabaseClient.rpc(
    "create_guest_room_booking",
    {
      p_name: name,
      p_email: email,
      p_phone: phone,
      p_room_id: roomId,
      p_check_in: checkIn,
      p_check_out: checkOut,
      p_guests_count: guests
    }
  );

  if (error) {
    message.textContent = "حصل خطأ: " + error.message;
    return;
  }

  message.textContent = "تم إرسال الحجز بنجاح. رقم الحجز: " + data;
}
document.addEventListener("DOMContentLoaded", function() {
  loadAvailableRooms();
});

// عرض الرحلات السياحية المتاحة للعميل
async function loadPublicTrips() {
  const list = document.getElementById("public-trips-list");
  const tripSelect = document.getElementById("guest_trip_id");

  if (!list || !tripSelect) return;

  list.innerHTML = "جاري تحميل الرحلات...";
  tripSelect.innerHTML =
    '<option value="">اختار الرحلة المناسبة</option>';
  tripSelect.style.display = "block";

  const { data, error } = await supabaseClient
    .from("trips")
    .select("*")
    .order("trip_id", { ascending: true });

  if (error) {
    list.innerHTML = "حصل خطأ: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = "لا توجد رحلات متاحة حاليًا";
    return;
  }

  tripSelect.innerHTML = "";

const firstOption = document.createElement("option");
firstOption.value = "";
firstOption.textContent = "اختار الرحلة المناسبة";
tripSelect.appendChild(firstOption);

data.forEach(trip => {
  const option = document.createElement("option");
  option.value = String(trip.trip_id);
  option.textContent =
    trip.trip_name + " - " + trip.destination + " - السعر " + trip.price;

  tripSelect.appendChild(option);
});
  
    
    list.innerHTML = data.map(trip => `
    <div class="card">
      <h3>${trip.trip_name}</h3>
      <p>الوجهة: ${trip.destination}</p>
      <p>الوصف: ${trip.description || "لا يوجد وصف"}</p>
      <p>تاريخ المغادرة: ${trip.departure_date}</p>
      <p>تاريخ العودة: ${trip.return_date}</p>
      <p>السعر: ${trip.price}</p>
      <p>عدد المقاعد: ${trip.total_seats}</p>
    </div>
  `).join("");
}
// تأكيد حجز الرحلة من موقع العميل
async function confirmTripBooking() {
  alert("زر تأكيد حجز الرحلة يعمل");
  const name = document.getElementById("trip_guest_name").value.trim();
  const email = document.getElementById("trip_guest_email").value.trim();
  const phone = document.getElementById("trip_guest_phone").value.trim();
  const tripId = document.getElementById("guest_trip_id").value;
  const travelersCount = Number(
    document.getElementById("trip_travelers_count").value
  );

  const message = document.getElementById("trip-booking-message");

  if (!name || !email || !phone || !tripId || !travelersCount) {
    message.textContent = "من فضلك أدخل جميع البيانات واختار الرحلة.";
    return;
  }

  if (travelersCount <= 0) {
    message.textContent = "عدد المسافرين لازم يكون أكبر من صفر.";
    return;
  }

  message.textContent = "جاري تسجيل الحجز...";

  const { data, error } = await supabaseClient.rpc(
    "create_guest_trip_booking",
    {
      p_name: name,
      p_email: email,
      p_phone: phone,
      p_trip_id: Number(tripId),
      p_travelers_count: travelersCount
    }
  );

  if (error) {
    message.textContent = "حصل خطأ أثناء الحجز: " + error.message;
    return;
  }

  message.textContent =
    "تم حجز الرحلة بنجاح! رقم الحجز: " + data;
}
async function loadGuestBookings() {
  const email = document.getElementById("guest_booking_email").value.trim();
  const phone = document.getElementById("guest_booking_phone").value.trim();
  const list = document.getElementById("guest-bookings-list");

  if (!email || !phone) {
    list.textContent = "من فضلك أدخل البريد الإلكتروني ورقم الهاتف.";
    return;
  }

  list.textContent = "جاري تحميل الحجوزات...";

  const { data, error } = await supabaseClient.rpc("get_guest_bookings", {
    p_email: email,
    p_phone: phone
  });

  if (error) {
    list.textContent = "حصل خطأ: " + error.message;
    return;
  }

  const rooms = data?.rooms || [];
  const trips = data?.trips || [];

  if (rooms.length === 0 && trips.length === 0) {
    list.textContent = "لا توجد حجوزات مسجلة.";
    return;
  }

  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));

  list.innerHTML = `
    <h3>حجوزات الغرف</h3>
    ${rooms.length ? rooms.map(b => `
      <div class="card">
        <p>رقم الحجز: ${esc(b.booking_id)}</p>
        <p>الفندق: ${esc(b.hotel_name)}</p>
        <p>رقم الغرفة: ${esc(b.room_number)}</p>
        <p>تاريخ الدخول: ${esc(b.check_in)}</p>
        <p>تاريخ الخروج: ${esc(b.check_out)}</p>
        <p>عدد النزلاء: ${esc(b.guests_count)}</p>
        <p>السعر الإجمالي: ${esc(b.total_price)}</p>
        <p>الحالة: ${esc(b.booking_status)}</p>
      </div>
    `).join("") : "<p>لا توجد حجوزات غرف.</p>"}

    <h3>حجوزات الرحلات</h3>
    ${trips.length ? trips.map(b => `
      <div class="card">
        <p>رقم الحجز: ${esc(b.trip_booking_id)}</p>
        <p>الرحلة: ${esc(b.trip_name)}</p>
        <p>الوجهة: ${esc(b.destination)}</p>
        <p>عدد المسافرين: ${esc(b.travelers_count)}</p>
        <p>السعر الإجمالي: ${esc(b.total_price)}</p>
        <p>تاريخ الحجز: ${esc(b.booking_date)}</p>
        <p>الحالة: ${esc(b.booking_status)}</p>
      </div>
    `).join("") : "<p>لا توجد حجوزات رحلات.</p>"}
  `;
                               }
