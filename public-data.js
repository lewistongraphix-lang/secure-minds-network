
document.addEventListener("DOMContentLoaded", async () => {

    if (!window.db) return;

    const client = window.db;

    function safeUrl(value) {

        if (!value) return null;

        try {

            const url = new URL(value, location.href);

            if (url.protocol === "https:" ||
                (
                    url.origin === location.origin &&
                    url.protocol === "http:"
                )) {

                return url.href;
            }

        } catch {}

        return null;
    }

    // =====================================
    // PUBLIC PROFILE
    // =====================================

    async function loadProfile() {

        const { data, error } = await client
            .from("website_profile")
            .select("*")
            .single();

        if (error || !data) return;

        document.querySelectorAll("[data-profile]")
            .forEach(element => {

                const field = element.dataset.profile;

                const value = data[field];

                if (!value) return;

                if (element.tagName === "IMG") {

                    const url = safeUrl(value);

                    if (url) element.src = url;

                } else if (element.tagName === "A") {

                    const url = safeUrl(value);

                    if (url) element.href = url;

                } else {

                    element.textContent = value;
                }
            });

        const hero = document.querySelector(".hero");

        const background = safeUrl(data.background_image);

        if (hero && background) {

            hero.style.backgroundImage =
                "linear-gradient(rgba(7,13,25,.85), rgba(7,13,25,.9)), url(" +
                JSON.stringify(background) + ")";
        }
    }

    // =====================================
    // EDITABLE WEBSITE CONTENT
    // =====================================

    async function loadContent() {

        const page = document.body.dataset.page;

        if (!page) return;

        const { data, error } = await client
            .from("website_content")
            .select("*")
            .eq("page", page)
            .eq("published", true);

        if (error) return;

        (data || []).forEach(record => {

            document.querySelectorAll("[data-content]")
                .forEach(element => {

                    if (element.dataset.content !==
                        record.section_key) return;

                    const title =
                        element.querySelector("[data-content-title]");

                    const body =
                        element.querySelector("[data-content-body]");

                    const image =
                        element.querySelector("[data-content-image]");

                    if (title && record.title) {
                        title.textContent = record.title;
                    }

                    if (body && record.content) {
                        body.textContent = record.content;
                    }

                    const url = safeUrl(record.image_url);

                    if (image && url) image.src = url;
                });
        });
    }

    // =====================================
    // PUBLIC COLLECTIONS
    // =====================================

    async function loadCollection(table, containerId) {

        const container =
            document.getElementById(containerId);

        if (!container) return;

        const { data, error } = await client
            .from(table)
            .select("*")
            .eq("published", true)
            .order("created_at", { ascending: false });

        if (error || !data) return;

        container.replaceChildren();

        if (!data.length) {

            const empty = document.createElement("p");

            empty.textContent = "No published updates yet.";

            container.appendChild(empty);

            return;
        }

        data.forEach(record => {

            const card = document.createElement("article");

            card.className = "dynamic-card";

            const imageUrl = safeUrl(record.image_url);

            if (imageUrl) {

                const image = document.createElement("img");

                image.src = imageUrl;
                image.alt = record.title || "SMN activity";
                image.loading = "lazy";

                card.appendChild(image);
            }

            const title = document.createElement("h3");

            title.textContent = record.title || "SMN Update";

            const description = document.createElement("p");

            description.textContent =
                record.description || record.message || "";

            card.append(title, description);

            if (record.event_date) {

                const date = document.createElement("p");

                date.textContent =
                    "Date: " + record.event_date;

                card.appendChild(date);
            }

            if (record.location) {

                const location = document.createElement("p");

                location.textContent =
                    "Location: " + record.location;

                card.appendChild(location);
            }

            if (record.status) {

                const status = document.createElement("p");

                status.textContent =
                    "Status: " + record.status;

                card.appendChild(status);
            }

            const url = safeUrl(
                record.file_url ||
                record.external_url ||
                record.link_url
            );

            if (url) {

                const link = document.createElement("a");

                link.href = url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.className = "btn btn-primary";
                link.textContent = "Learn More";

                card.appendChild(link);
            }

            container.appendChild(card);
        });
    }

    // =====================================
    // HOMEPAGE ANNOUNCEMENTS
    // =====================================

    async function loadAnnouncements() {

        const container =
            document.getElementById("publicAnnouncements");

        if (!container) return;

        const { data, error } = await client
            .from("announcements")
            .select("*")
            .eq("published", true)
            .order("created_at", { ascending: false });

        if (error || !data) return;

        container.replaceChildren();

        const active = data.filter(record =>
            !record.expires_at ||
            new Date(record.expires_at) > new Date()
        );

        container.hidden = active.length === 0;

        active.forEach(record => {

            const item = document.createElement("article");

            item.className = "announcement-item";

            const title = document.createElement("h3");

            title.textContent = record.title;

            const message = document.createElement("p");

            message.textContent = record.message;

            item.append(title, message);

            const url = safeUrl(record.link_url);

            if (url) {

                const link = document.createElement("a");

                link.href = url;
                link.textContent = "Learn More";

                item.appendChild(link);
            }

            container.appendChild(item);
        });
    }

    await Promise.allSettled([
        loadProfile(),
        loadContent(),
        loadAnnouncements(),
        loadCollection("events", "publicEvents"),
        loadCollection("resources", "publicResources"),
        loadCollection("gallery", "publicGallery")
    ]);
});