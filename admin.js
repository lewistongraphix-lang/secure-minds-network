
// ========================================
// SECURE MINDS NETWORK ADMIN SYSTEM
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    const db = window.db;

    const loginForm = document.getElementById("loginForm");

    const protectedPage =
        document.body.dataset.protected === "true";

    // ========================================
    // 1. DATABASE CONNECTION
    // ========================================

    if (!db) {

        const message =
            document.getElementById("loginMessage") ||
            document.getElementById("authLoading");

        if (message) {
            message.textContent =
                "Supabase configuration is missing.";
        }

        console.error("Supabase connection unavailable.");

        return;
    }

    // ========================================
    // 2. PASSWORD VISIBILITY
    // ========================================

    const togglePassword =
        document.getElementById("togglePassword");

    if (togglePassword) {

        togglePassword.addEventListener("click", () => {

            const password =
                document.getElementById("password");

            const icon =
                togglePassword.querySelector("i");

            const visible =
                password.type === "password";

            password.type =
                visible ? "text" : "password";

            if (icon) {
                icon.className = visible
                    ? "fa-solid fa-eye-slash"
                    : "fa-solid fa-eye";
            }

        });

    }

    // ========================================
    // 3. ADMIN LOGIN
    // ========================================

    if (loginForm) {

        loginForm.addEventListener("submit", async (e) => {

            e.preventDefault();

            const email =
                document.getElementById("email").value.trim();

            const password =
                document.getElementById("password").value;

            const message =
                document.getElementById("loginMessage");

            const button =
                document.getElementById("loginButton");

            button.disabled = true;

            button.textContent = "Signing in...";

            message.textContent = "";

            try {

                const { data, error } =
                    await db.auth.signInWithPassword({
                        email,
                        password
                    });

                if (error || !data.user) {

                    throw new Error(
                        "Unable to sign in. Check your credentials."
                    );

                }

                const {
                    data: profile,
                    error: profileError
                } = await db

                    .from("profiles")

                    .select("full_name, role")

                    .eq("id", data.user.id)

                    .single();

                if (
                    profileError ||
                    !profile ||
                    profile.role !== "admin"
                ) {

                    await db.auth.signOut();

                    throw new Error(
                        "Administrator access is required."
                    );

                }

                message.textContent =
                    "Login successful.";

                message.className = "success";

                window.location.replace(
                    "./admin-dashboard.html"
                );

            } catch (error) {

                message.textContent = error.message;

                message.className = "error";

            } finally {

                button.disabled = false;

                button.textContent = "Sign In";

            }

        });

    }

    // ========================================
    // 4. PROTECTED PAGE VERIFICATION
    // ========================================

    if (protectedPage) {

        try {

            const { data, error } =
                await db.auth.getUser();

            if (error || !data.user) {

                window.location.replace(
                    "./admin-login.html"
                );

                return;

            }

            const {
                data: profile,
                error: profileError
            } = await db

                .from("profiles")

                .select("full_name, role")

                .eq("id", data.user.id)

                .single();

            if (
                profileError ||
                !profile ||
                profile.role !== "admin"
            ) {

                await db.auth.signOut();

                window.location.replace(
                    "./admin-login.html"
                );

                return;

            }

            document.querySelectorAll(".admin-name")

                .forEach(element => {

                    element.textContent =
                        profile.full_name;

                });

            const adminApp =
                document.getElementById("adminApp");

            const authLoading =
                document.getElementById("authLoading");

            if (adminApp) {

                adminApp.hidden = false;

            }

            if (authLoading) {

                authLoading.hidden = true;

            }

        } catch (error) {

            console.error(
                "Administrator verification failed.",
                error
            );

            window.location.replace(
                "./admin-login.html"
            );

            return;

        }

    }

    // ========================================
    // 5. LOGOUT
    // ========================================

    document.querySelectorAll(".logout-btn")

        .forEach(button => {

            button.addEventListener("click", async () => {

                if (!confirm("Do you want to log out?")) {

                    return;

                }

                try {

                    const { error } =
                        await db.auth.signOut();

                    if (error) {

                        throw error;

                    }

                    window.location.replace(
                        "./admin-login.html"
                    );

                } catch {

                    alert(
                        "Logout failed. Please try again."
                    );

                }

            });

        });

    // ========================================
    // 6. MOBILE SIDEBAR
    // ========================================

    const menuButton =
        document.getElementById("adminMenu");

    const sidebar =
        document.getElementById("sidebar");

    const overlay =
        document.getElementById("sidebarOverlay");

    function closeSidebar() {

        sidebar?.classList.remove("open");

        overlay?.classList.remove("open");

        menuButton?.setAttribute(
            "aria-expanded",
            "false"
        );

    }

    if (menuButton && sidebar && overlay) {

        menuButton.addEventListener("click", () => {

            const open =
                sidebar.classList.toggle("open");

            overlay.classList.toggle("open", open);

            menuButton.setAttribute(
                "aria-expanded",
                String(open)
            );

        });

        overlay.addEventListener(
            "click",
            closeSidebar
        );

        document.addEventListener("keydown", (e) => {

            if (e.key === "Escape") {

                closeSidebar();

            }

        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 768) {

                closeSidebar();

            }

        });

    }

    // ========================================
    // 7. DASHBOARD STATISTICS
    // ========================================

    async function loadDashboardStats() {

        const stats =
            document.querySelectorAll("[data-count]");

        await Promise.all(

            Array.from(stats).map(async element => {

                try {

                    const table =
                        element.dataset.count;

                    const { count, error } = await db

                        .from(table)

                        .select("*", {

                            count: "exact",

                            head: true

                        });

                    element.textContent = error

                        ? "Unavailable"

                        : count ?? 0;

                } catch {

                    element.textContent =
                        "Unavailable";

                }

            })

        );

    }

    // ========================================
    // 8. WEBSITE PROFILE MANAGEMENT
    // ========================================

    async function loadWebsiteProfile() {

        const form =
            document.getElementById("profileForm");

        if (!form) return;

        const message =
            document.getElementById("profileMessage");

        const saveButton =
            document.getElementById("saveProfile");

        if (!message || !saveButton) return;

        saveButton.disabled = true;

        try {

            const { data, error } = await db

                .from("website_profile")

                .select("*")

                .single();

            if (error || !data) {

                throw new Error(
                    "Unable to load the website profile."
                );

            }

            const fields = [

                "full_name",

                "professional_title",

                "institution",

                "location",

                "biography",

                "profile_image",

                "background_image",

                "linkedin_url",

                "instagram_url"

            ];

            fields.forEach(field => {

                const input =
                    document.getElementById(field);

                if (input) {

                    input.value =
                        data[field] ?? "";

                }

            });

            saveButton.disabled = false;

            form.addEventListener("submit", async (e) => {

                e.preventDefault();

                saveButton.disabled = true;

                saveButton.textContent = "Saving...";

                message.textContent = "";

                const updates = {};

                fields.forEach(field => {

                    const input =
                        document.getElementById(field);

                    if (input) {

                        updates[field] =
                            input.value.trim();

                    }

                });

                updates.updated_at =
                    new Date().toISOString();

                try {

                    const {
                        data: saved,
                        error
                    } = await db

                        .from("website_profile")

                        .update(updates)

                        .eq("id", data.id)

                        .select("id")

                        .single();

                    if (error || !saved) {

                        throw new Error(
                            "Profile update failed."
                        );

                    }

                    message.textContent =
                        "Profile updated successfully.";

                    message.className = "success";

                } catch (error) {

                    message.textContent =
                        error.message;

                    message.className = "error";

                } finally {

                    saveButton.disabled = false;

                    saveButton.textContent =
                        "Save Changes";

                }

            });

        } catch (error) {

            message.textContent =
                error.message;

            message.className = "error";

        }

    }

    // ========================================
    // 9. INITIALIZE DASHBOARD
    // ========================================

    if (protectedPage) {

        await loadDashboardStats();

        await loadWebsiteProfile();

    }

});
