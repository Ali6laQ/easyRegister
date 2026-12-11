const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

async function request(endpoint, options = {}) {
    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
    });

    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error || "حدث خطأ في الاتصال بالسيرفر");
    }
    return data;
}

export const api = {
    getCourses: () => request("/api/courses"),

    createCourse: (courseData) =>
        request("/api/courses", {
            method: "POST",
            body: JSON.stringify(courseData),
        }),

    updateCourse: (id, courseData) =>
        request(`/api/courses/${id}`, {
            method: "PUT",
            body: JSON.stringify(courseData),
        }),

    getWhatsAppGroups: () => request("/api/whatsapp/groups"),
};