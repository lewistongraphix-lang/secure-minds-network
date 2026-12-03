
document.addEventListener("DOMContentLoaded", async () => {

    const form = document.getElementById("contentForm");

    if (!form) return;

    // Verify administrator access

    const { data: auth, error: authError } =
        await db.auth.getUser();

    if (authError || !auth.user) return;

    const { data: profile, error: profileError } =
        await db.from("profiles")
            .select("role")
            .eq("id", auth.user.id)
            .single();

    if (profileError || profile?.role !== "admin") return;

    const table = document.getElementById("contentTable");
    const message = document.getElementById("contentMessage");
    const saveButton = document.getElementById("saveContent");
    const search = document.getElementById("contentSearch");

    let records = [];

    function notify(text, type = "success") {
        message.textContent = text;
        message.className = type;
    }

    // Load content

    async function loadContent() {

        const { data, error } = await db
            .from("website_content")
            .select("*")
            .order("updated_at", { ascending: false });

        if (error) {
            notify("Unable to load content.", "error");
            return;
        }

        records = data || [];
        renderContent();
    }

    // Display content safely

    function renderContent() {

        table.replaceChildren();

        const query = search.value.toLowerCase().trim();

        const filtered = records.filter(item =>
            [item.page, item.section_key, item.title]
                .some(value =>
                    String(value || "")
                        .toLowerCase()
                        .includes(query)
                )
        );

        if (!filtered.length) {

            const row = table.insertRow();
            const cell = row.insertCell();

            cell.colSpan = 5;
            cell.textContent = "No content found.";

            return;
        }

        filtered.forEach(item => {

            const row = table.insertRow();

            row.insertCell().textContent = item.page;
            row.insertCell().textContent = item.section_key;
            row.insertCell().textContent = item.title;

            const statusCell = row.insertCell();
            const status = document.createElement("span");

            status.className = item.published
                ? "status-published"
                : "status-draft";

            status.textContent = item.published
                ? "Published"
                : "Draft";

            statusCell.appendChild(status);

            const actions = row.insertCell();

            const edit = document.createElement("button");

            edit.type = "button";
            edit.className = "edit-btn";
            edit.textContent = "Edit";

            edit.addEventListener("click", () => {
                editContent(item);
            });

            const remove = document.createElement("button");

            remove.type = "button";
            remove.className = "delete-btn";
            remove.textContent = "Delete";

            remove.addEventListener("click", () => {
                deleteContent(item.id);
            });

            actions.append(edit, remove);
        });
    }

    // Save content

    form.addEventListener("submit", async e => {

        e.preventDefault();

        const id = document.getElementById("contentId").value;

        const content = {

            page: document.getElementById("contentPage").value,

            section_key:
                document.getElementById("sectionKey").value.trim(),

            title:
                document.getElementById("contentTitle").value.trim(),

            content:
                document.getElementById("contentBody").value.trim(),

            image_url:
                document.getElementById("contentImage").value.trim(),

            published:
                document.getElementById("contentPublished").checked,

            updated_at: new Date().toISOString()
        };

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        try {

            const query = id
                ? db.from("website_content").update(content).eq("id", id)
                : db.from("website_content").insert(content);

            const { error } = await query.select("id").single();

            if (error) throw error;

            resetForm();

            notify("Content saved successfully.");

            await loadContent();

        } catch (error) {

            notify(error.message || "Unable to save content.", "error");

        } finally {

            saveButton.disabled = false;
            saveButton.textContent = "Save Content";
        }
    });

    // Edit content

    function editContent(item) {

        document.getElementById("contentId").value = item.id;

        document.getElementById("contentPage").value = item.page;

        document.getElementById("sectionKey").value =
            item.section_key;

        document.getElementById("contentTitle").value =
            item.title || "";

        document.getElementById("contentBody").value =
            item.content || "";

        document.getElementById("contentImage").value =
            item.image_url || "";

        document.getElementById("contentPublished").checked =
            Boolean(item.published);

        form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    // Delete content

    async function deleteContent(id) {

        if (!confirm("Permanently delete this content?")) return;

        const { error } = await db
            .from("website_content")
            .delete()
            .eq("id", id)
            .select("id")
            .single();

        if (error) {
            notify("Unable to delete content.", "error");
            return;
        }

        resetForm();
        notify("Content deleted successfully.");

        await loadContent();
    }

    // Reset editor

    function resetForm() {
        form.reset();
        document.getElementById("contentId").value = "";
    }

    document.getElementById("clearContent")
        .addEventListener("click", () => {
            resetForm();
            message.textContent = "";
        });

    search.addEventListener("input", renderContent);

    await loadContent();
});