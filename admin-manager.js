
document.addEventListener("DOMContentLoaded", async () => {

    const module = document.body.dataset.module;

    if (!module) return;

    // =====================================
    // VERIFY ADMINISTRATOR
    // =====================================

    const { data: auth, error: authError } =
        await db.auth.getUser();

    if (authError || !auth.user) return;

    const { data: profile, error: profileError } =
        await db.from("profiles")
            .select("role")
            .eq("id", auth.user.id)
            .single();

    if (profileError || profile?.role !== "admin") return;

    // =====================================
    // MODULE CONFIGURATIONS
    // =====================================

    const modules = {

        events: {
            title: "Events Management",
            description:
                "Manage school visits, workshops and awareness campaigns.",

            columns: ["title", "event_date", "location", "status", "published"],

            fields: [
                ["title", "Event Title", "text", true],
                ["description", "Description", "textarea"],
                ["event_date", "Event Date", "date"],
                ["event_time", "Event Time", "time"],
                ["location", "Location", "text"],
                ["image_url", "Event Image", "image"],
                ["status", "Event Status", "select", true,
                    ["proposed", "upcoming", "completed", "cancelled"]],
                ["published", "Publish Event", "checkbox"]
            ]
        },

        resources: {
            title: "Resources Management",
            description:
                "Publish cybersecurity guides and educational materials.",

            columns: ["title", "category", "resource_type", "published"],

            fields: [
                ["title", "Resource Title", "text", true],
                ["description", "Description", "textarea"],
                ["category", "Category", "text"],
                ["resource_type", "Resource Type", "select", true,
                    ["guide", "pdf", "video", "external"]],
                ["file_url", "Upload PDF", "pdf"],
                ["external_url", "External Link", "url"],
                ["image_url", "Cover Image", "image"],
                ["published", "Publish Resource", "checkbox"]
            ]
        },

        gallery: {
            title: "Gallery Management",
            description:
                "Upload approved photographs from activities and events.",

            columns: ["title", "image_url", "published"],

            fields: [
                ["title", "Photo Title", "text"],
                ["description", "Description", "textarea"],
                ["image_url", "Upload Photograph", "image", true],
                ["published", "Publish Photograph", "checkbox"]
            ]
        },

        quiz_questions: {
            title: "Quiz Management",
            description:
                "Create educational cybersecurity quiz questions.",

            columns: ["question", "correct_answer", "difficulty", "published"],

            fields: [
                ["question", "Question", "textarea", true],
                ["option_a", "Option A", "text", true],
                ["option_b", "Option B", "text", true],
                ["option_c", "Option C", "text", true],
                ["option_d", "Option D", "text", true],
                ["correct_answer", "Correct Answer", "select", true,
                    ["A", "B", "C", "D"]],
                ["explanation", "Answer Explanation", "textarea"],
                ["category", "Category", "text"],
                ["difficulty", "Difficulty", "select", true,
                    ["beginner", "intermediate", "advanced"]],
                ["published", "Publish Question", "checkbox"]
            ]
        },

        announcements: {
            title: "Announcements Management",
            description:
                "Publish important updates on the homepage.",

            columns: ["title", "expires_at", "published"],

            fields: [
                ["title", "Announcement Title", "text", true],
                ["message", "Announcement Message", "textarea", true],
                ["link_url", "Optional Link", "url"],
                ["expires_at", "Expiry Date and Time", "datetime-local"],
                ["published", "Publish Announcement", "checkbox"]
            ]
        },

        enquiries: {
            title: "Enquiries Management",
            description:
                "Review messages and manage enquiry statuses.",

            columns: [
                "full_name",
                "email",
                "enquiry_type",
                "subject",
                "status"
            ],

            readOnlyCreate: true,

            fields: [
                ["full_name", "Full Name", "text", false, null, true],
                ["email", "Email", "email", false, null, true],
                ["phone", "Phone", "text", false, null, true],
                ["organization", "Organization", "text", false, null, true],
                ["subject", "Subject", "text", false, null, true],
                ["message", "Message", "textarea", false, null, true],
                ["status", "Enquiry Status", "select", true,
                    ["unread", "read", "replied", "archived"]]
            ]
        }
    };

    const config = modules[module];

    if (!config) return;

    const form = document.getElementById("managerForm");
    const fields = document.getElementById("managerFields");
    const table = document.getElementById("managerTable");
    const head = document.getElementById("managerHead");
    const search = document.getElementById("managerSearch");
    const save = document.getElementById("managerSave");
    const message = document.getElementById("managerMessage");
    const editor = document.getElementById("editorPanel");

    let records = [];
    let editingId = null;
    let uploading = 0;
    let saving = false;

    document.title = config.title + " | SMN Admin";

    document.getElementById("moduleTitle").textContent =
        config.title;

    document.getElementById("moduleHeading").textContent =
        config.title;

    document.getElementById("moduleDescription").textContent =
        config.description;

    document.querySelectorAll(".sidebar-nav a")
        .forEach(link => {

            if (link.pathname === location.pathname) {
                link.classList.add("active");
            }
        });

    function notify(text, type = "success") {
        message.textContent = text;
        message.className = type;
    }

    // =====================================
    // CREATE FORM FIELDS
    // =====================================

    config.fields.forEach(field => {

        const [name, label, type, required, options, readOnly] =
            field;

        const group = document.createElement("div");

        group.className = "form-group";

        const caption = document.createElement("label");

        caption.textContent = label;
        caption.htmlFor = name;

        let input;

        if (type === "textarea") {

            input = document.createElement("textarea");

        } else if (type === "select") {

            input = document.createElement("select");

            options.forEach(value => {

                const option = document.createElement("option");

                option.value = value;
                option.textContent = value;

                input.appendChild(option);
            });

        } else {

            input = document.createElement("input");

            input.type =
                type === "image" || type === "pdf"
                    ? "url"
                    : type;
        }

        input.id = name;
        input.required = Boolean(required);
        input.readOnly = Boolean(readOnly);

        group.append(caption, input);

        if (type === "image" || type === "pdf") {

            const upload = document.createElement("input");

            upload.type = "file";

            upload.accept = type === "image"
                ? "image/jpeg,image/png,image/webp"
                : "application/pdf";

            upload.className = "upload-input";

            upload.setAttribute("aria-label", label);

            upload.addEventListener("change", async () => {

                const file = upload.files[0];

                if (!file) return;

                await uploadFile(file, type, input);

                upload.value = "";
            });

            group.appendChild(upload);
        }

        fields.appendChild(group);
    });

    // =====================================
    // FILE UPLOAD
    // =====================================

    async function uploadFile(file, type, input) {

        const isImage = type === "image";

        const allowed = isImage
            ? ["image/jpeg", "image/png", "image/webp"]
            : ["application/pdf"];

        const limit = isImage
            ? 5 * 1024 * 1024
            : 10 * 1024 * 1024;

        if (!allowed.includes(file.type)) {
            notify("Unsupported file type.", "error");
            return;
        }

        if (file.size > limit) {
            notify("File is too large.", "error");
            return;
        }

        const bucket = isImage
            ? "website-images"
            : "website-documents";

        const extension = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp",
            "application/pdf": "pdf"
        }[file.type];

        const path =
            crypto.randomUUID() + "." + extension;

        uploading++;
        save.disabled = true;

        notify("Uploading file...");

        try {

            const { error } = await db.storage
                .from(bucket)
                .upload(path, file, {
                    contentType: file.type,
                    upsert: false
                });

            if (error) throw error;

            const { data } = db.storage
                .from(bucket)
                .getPublicUrl(path);

            input.value = data.publicUrl;

            notify("File uploaded. Save the record to continue.");

        } catch (error) {

            notify(error.message, "error");

        } finally {

            uploading--;
            save.disabled = uploading > 0 || saving;
        }
    }

    // =====================================
    // LOAD RECORDS
    // =====================================

    async function loadRecords() {

        const { data, error } = await db
            .from(module)
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            notify("Unable to load records.", "error");
            return;
        }

        records = data || [];

        renderRecords();
    }

    // =====================================
    // DISPLAY RECORDS
    // =====================================

    function renderRecords() {

        head.replaceChildren();
        table.replaceChildren();

        const headerRow = head.insertRow();

        [...config.columns, "actions"].forEach(column => {

            const th = document.createElement("th");

            th.textContent = column.replaceAll("_", " ");

            headerRow.appendChild(th);
        });

        const term = search.value.toLowerCase().trim();

        const filtered = records.filter(record =>
            config.columns.some(column =>
                String(record[column] ?? "")
                    .toLowerCase()
                    .includes(term)
            )
        );

        if (!filtered.length) {

            const row = table.insertRow();
            const cell = row.insertCell();

            cell.colSpan = config.columns.length + 1;
            cell.textContent = "No records found.";

            return;
        }

        filtered.forEach(record => {

            const row = table.insertRow();

            config.columns.forEach(column => {

                const cell = row.insertCell();

                if (column === "published") {

                    const badge = document.createElement("span");

                    badge.className = record.published
                        ? "status-published"
                        : "status-draft";

                    badge.textContent = record.published
                        ? "Published"
                        : "Draft";

                    cell.appendChild(badge);

                } else {

                    cell.textContent = record[column] ?? "—";
                }
            });

            const actions = row.insertCell();

            const edit = document.createElement("button");

            edit.type = "button";
            edit.className = "edit-btn";

            edit.textContent =
                module === "enquiries" ? "View" : "Edit";

            edit.onclick = () => editRecord(record);

            const remove = document.createElement("button");

            remove.type = "button";
            remove.className = "delete-btn";
            remove.textContent = "Delete";

            remove.onclick = () => deleteRecord(record.id);

            actions.append(edit, remove);
        });
    }

    // =====================================
    // SAVE RECORD
    // =====================================

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (saving || uploading > 0) return;

        if (config.readOnlyCreate && !editingId) return;

        const values = {};

        for (const field of config.fields) {

            const [name, label, type, required, options, readOnly] =
                field;

            if (readOnly) continue;

            const input = document.getElementById(name);

            let value = type === "checkbox"
                ? input.checked
                : input.value.trim();

            if (type === "datetime-local" && value) {
                value = new Date(value).toISOString();
            }

            if (required && value === "") {
                notify(label + " is required.", "error");
                return;
            }

            if (["url", "image", "pdf"].includes(type) && value) {

                try {

                    const url = new URL(value);

                    if (url.protocol !== "https:") {
                        throw new Error();
                    }

                } catch {

                    notify(label + " must use HTTPS.", "error");
                    return;
                }
            }

            values[name] = value === "" ? null : value;
        }

        saving = true;
        save.disabled = true;
        save.textContent = "Saving...";

        try {

            const query = editingId
                ? db.from(module).update(values).eq("id", editingId)
                : db.from(module).insert(values);

            const { error } =
                await query.select("id").single();

            if (error) throw error;

            resetForm();

            notify("Record saved successfully.");

            await loadRecords();

        } catch (error) {

            notify(error.message, "error");

        } finally {

            saving = false;
            save.disabled = uploading > 0;
            save.textContent = "Save Record";
        }
    });

    // =====================================
    // EDIT RECORD
    // =====================================

    function editRecord(record) {

        if (saving || uploading > 0) return;

        editingId = record.id;

        editor.hidden = false;

        document.getElementById("editorTitle").textContent =
            "Edit Record";

        config.fields.forEach(field => {

            const [name, label, type] = field;

            const input = document.getElementById(name);

            if (type === "checkbox") {

                input.checked = Boolean(record[name]);

            } else if (type === "datetime-local" && record[name]) {

                const date = new Date(record[name]);

                date.setMinutes(
                    date.getMinutes() - date.getTimezoneOffset()
                );

                input.value = date.toISOString().slice(0, 16);

            } else {

                input.value = record[name] ?? "";
            }
        });

        editor.scrollIntoView({
            behavior: "smooth"
        });
    }

    // =====================================
    // DELETE RECORD
    // =====================================

    async function deleteRecord(id) {

        if (saving || uploading > 0) return;

        if (!confirm("Permanently delete this record?")) return;

        const { error } = await db
            .from(module)
            .delete()
            .eq("id", id)
            .select("id")
            .single();

        if (error) {

            notify("Unable to delete record.", "error");

            return;
        }

        if (editingId === id) resetForm();

        notify("Record deleted successfully.");

        await loadRecords();
    }

    // =====================================
    // RESET FORM
    // =====================================

    function resetForm() {

        form.reset();

        editingId = null;

        editor.hidden = Boolean(config.readOnlyCreate);

        document.getElementById("editorTitle").textContent =
            "Create Record";
    }

    document.getElementById("managerClear")
        .addEventListener("click", () => {

            if (!saving && uploading === 0) {
                resetForm();
            }
        });

    search.addEventListener("input", renderRecords);

    resetForm();

    await loadRecords();
});