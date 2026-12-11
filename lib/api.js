const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// دالة عامة ترسل الطلبات للسيرفر وتضيف التوكن تلقائياً لو موجود
async function request(endpoint, options = {}) {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error || "حدث خطأ في الاتصال بالسيرفر");
    }
    return data;
}

// الدوال الجاهزة اللي بنستخدمها في صفحات الموقع 👇
export const api = {
    // جلب كل الدورات
    getCourses: () => request("/api/courses"),

    // إنشاء دورة جديدة
    createCourse: (courseData) =>
        request("/api/courses", {
            method: "POST",
            body: JSON.stringify(courseData),
        }),

    // تحديث دورة (مثل ربط قروبات الواتساب)
    updateCourse: (id, courseData) =>
        request(`/api/courses/${id}`, {
            method: "PUT",
            body: JSON.stringify(courseData),
        }),

    // جلب قائمة قروبات الواتساب
    getWhatsAppGroups: () => request("/api/whatsapp/groups"),
};