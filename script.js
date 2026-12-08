
// رسالة ترحيب بالموقع
document.addEventListener("DOMContentLoaded", function () {
    console.log("نظام إدارة الفنادق والرحلات السياحية يعمل بنجاح");

    const buttons = document.querySelectorAll(".card button");

    buttons.forEach(function (button) {
        button.addEventListener("click", function () {
            alert("سيتم تفعيل هذه الخدمة بعد ربط قاعدة البيانات.");
        });
    });
});
