
 // ========================================
// 1. GENERAL WEBSITE FUNCTIONALITY
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const menuToggle = document.getElementById("menuToggle");
    const navbar = document.getElementById("navbar");
    const backToTop = document.getElementById("backToTop");
    const shareButton = document.getElementById("shareButton");
    const year = document.getElementById("year");

    // ========================================
    // 2. MOBILE NAVIGATION
    // ========================================

    if (menuToggle && navbar) {

        function closeMenu() {

            navbar.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation");

            menuToggle.innerHTML =
                '<i class="fa-solid fa-bars"></i>';

        }

        menuToggle.addEventListener("click", () => {

            const isOpen = navbar.classList.toggle("active");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation" : "Open navigation"
            );

            menuToggle.innerHTML = isOpen
                ? '<i class="fa-solid fa-xmark"></i>'
                : '<i class="fa-solid fa-bars"></i>';

        });

        navbar.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", closeMenu);

        });

        document.addEventListener("click", event => {

            if (
                !navbar.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                closeMenu();
            }

        });

        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                closeMenu();
            }

        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 768) {
                closeMenu();
            }

        });

    }

    // ========================================
    // 3. BACK TO TOP BUTTON
    // ========================================

    if (backToTop) {

        function updateScrollButton() {

            backToTop.classList.toggle(
                "show",
                window.scrollY > 400
            );

        }

        window.addEventListener(
            "scroll",
            updateScrollButton,
            { passive: true }
        );

        updateScrollButton();

        backToTop.addEventListener("click", () => {

            window.scrollTo({
                top: 0,
                behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? "auto" : "smooth"
            });

        });

    }

    // ========================================
    // 4. AUTOMATIC COPYRIGHT YEAR
    // ========================================

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    // ========================================
    // 5. SHARE WEBSITE
    // ========================================

    if (shareButton) {

        shareButton.addEventListener("click", async () => {

            const shareData = {

                title: "Owusu Yaw Nyantakyi",

                text: "Discover the vision for a safer digital future through cybersecurity awareness and education.",

                url: new URL(
                    "index.html",
                    window.location.href
                ).href

            };

            try {

                if (navigator.share) {

                    await navigator.share(shareData);

                } else if (navigator.clipboard) {

                    await navigator.clipboard.writeText(
                        shareData.url
                    );

                    showNotification("Website link copied!");

                } else {

                    window.prompt(
                        "Copy this website link:",
                        shareData.url
                    );

                }

            } catch (error) {

                if (error.name !== "AbortError") {

                    window.prompt(
                        "Copy this website link:",
                        shareData.url
                    );

                }

            }

        });

    }

    // ========================================
    // 6. ACTIVE NAVIGATION LINKS
    // ========================================

    const currentPage =
        window.location.pathname.split("/").pop()
        || "index.html";

    document.querySelectorAll(".navbar a").forEach(link => {

        const linkPage =
            new URL(link.href).pathname.split("/").pop();

        const isActive = linkPage === currentPage;

        link.classList.toggle("active", isActive);

        if (isActive) {

            link.setAttribute("aria-current", "page");

        } else {

            link.removeAttribute("aria-current");

        }

    });

    // ========================================
    // 7. AUTOMATIC ENQUIRY SELECTION
    // ========================================

    const params = new URLSearchParams(
        window.location.search
    );

    const enquiryType = params.get("type");

    const enquirySelect =
        document.getElementById("enquiryType");

    const allowedTypes = [
        "school",
        "partnership",
        "volunteer",
        "sponsorship",
        "general"
    ];

    if (
        enquirySelect &&
        allowedTypes.includes(enquiryType)
    ) {

        enquirySelect.value = enquiryType;

    }

    // ========================================
    // 8. WEBSITE NOTIFICATIONS
    // ========================================

    let notificationTimer;

    function showNotification(message) {

        let notification =
            document.getElementById("notification");

        if (!notification) {

            notification = document.createElement("div");

            notification.id = "notification";
            notification.className = "notification";

            notification.setAttribute("role", "status");

            document.body.appendChild(notification);

        }

        notification.textContent = message;

        notification.classList.add("show");

        clearTimeout(notificationTimer);

        notificationTimer = setTimeout(() => {

            notification.classList.remove("show");

        }, 3000);

    }

    // ========================================
    // 9. REDIRECT MISSING GET INVOLVED PAGE
    // ========================================

    document.querySelectorAll("a[href]").forEach(link => {

        const url = new URL(link.href, window.location.href);

        if (
            url.origin === window.location.origin &&
            url.pathname.split("/").pop() === "get-involved.html"
        ) {

            link.href = "contact.html?type=volunteer";

        }

    });

});


// ========================================
// 10. DIGITAL SAFETY CHECKLIST
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const safetyChecks =
        document.querySelectorAll(".safety-check");

    const safetyScore =
        document.getElementById("safetyScore");

    const safetyProgress =
        document.getElementById("safetyProgress");

    const safetyMessage =
        document.getElementById("safetyMessage");

    const resetChecklist =
        document.getElementById("resetChecklist");

    if (
        safetyChecks.length === 0 ||
        !safetyScore ||
        !safetyProgress ||
        !safetyMessage
    ) {
        return;
    }

    function updateSafetyScore() {

        const total = safetyChecks.length;

        const completed = Array.from(safetyChecks)
            .filter(check => check.checked).length;

        const percentage = Math.round(
            (completed / total) * 100
        );

        safetyScore.textContent = percentage + "%";

        safetyProgress.style.width = percentage + "%";

        if (percentage === 0) {

            safetyMessage.textContent =
                "Complete the checklist below.";

        } else if (percentage < 40) {

            safetyMessage.textContent =
                "A good starting point. Explore more digital safety habits.";

        } else if (percentage < 75) {

            safetyMessage.textContent =
                "Good progress! Keep strengthening your digital safety habits.";

        } else if (percentage < 100) {

            safetyMessage.textContent =
                "Great progress! Review the remaining safety habits.";

        } else {

            safetyMessage.textContent =
                "All habits selected! Continue practising digital safety regularly.";

        }

    }

    safetyChecks.forEach(check => {

        check.addEventListener(
            "change",
            updateSafetyScore
        );

    });

    if (resetChecklist) {

        resetChecklist.addEventListener("click", () => {

            safetyChecks.forEach(check => {

                check.checked = false;

            });

            updateSafetyScore();

        });

    }

    updateSafetyScore();

});


// ========================================
// 11. RESOURCE SEARCH AND FILTERING
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const searchInput =
        document.getElementById("resourceSearch");

    const filterButtons =
        document.querySelectorAll(".filter-btn");

    const noResources =
        document.getElementById("noResources");

    if (!searchInput) return;

    let activeCategory = "all";

    function filterResources() {

        const resourceCards =
            document.querySelectorAll(".resource-card");

        const searchTerm =
            searchInput.value.toLowerCase().trim();

        let visibleCount = 0;

        resourceCards.forEach(card => {

            const category = card.dataset.category;

            const content =
                card.textContent.toLowerCase();

            const matchesCategory =
                activeCategory === "all" ||
                category === activeCategory;

            const matchesSearch =
                content.includes(searchTerm);

            const visible =
                matchesCategory && matchesSearch;

            card.hidden = !visible;

            if (visible) {
                visibleCount++;
            }

        });

        if (noResources) {

            noResources.hidden = visibleCount !== 0;

        }

    }

    searchInput.addEventListener(
        "input",
        filterResources
    );

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(btn => {

                btn.classList.remove("active");

                btn.setAttribute("aria-pressed", "false");

            });

            button.classList.add("active");

            button.setAttribute("aria-pressed", "true");

            activeCategory = button.dataset.filter;

            filterResources();

        });

    });

    filterResources();

});


// ========================================
// 12. OPEN LINKED ADVOCACY GUIDES
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    let id;

    try {

        id = decodeURIComponent(
            window.location.hash.slice(1)
        );

    } catch (error) {

        return;

    }

    if (!id) return;

    const target = document.getElementById(id);

    if (target) {

        const details = target.querySelector("details");

        if (details) {

            details.open = true;

        }

        target.scrollIntoView({
            block: "start"
        });

    }

});


// ========================================
// 13. CYBERSECURITY QUIZ
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const startButton =
        document.getElementById("startQuiz");

    if (!startButton) return;

    // ORIGINAL QUESTIONS USED AS FALLBACK

    const fallbackQuestions = [

        {
            question: "What should you do when someone asks for your mobile money PIN?",

            answers: [
                "Give it to them",
                "Never share it",
                "Post it online",
                "Send it through WhatsApp"
            ],

            correct: 1,

            explanation: "Your mobile money PIN is confidential. Never share it with anyone."
        },

        {
            question: "Which of these is the strongest password?",

            answers: [
                "123456",
                "password",
                "A long, unique passphrase",
                "Your first name"
            ],

            correct: 2,

            explanation: "Long, unique passwords or passphrases help protect your accounts."
        },

        {
            question: "What is phishing?",

            answers: [
                "An online game",
                "A software update",
                "A computer brand",
                "A deceptive attempt to steal information"
            ],

            correct: 3,

            explanation: "Phishing uses deceptive messages or websites to obtain sensitive information."
        },

        {
            question: "What should you do if you experience cyberbullying?",

            answers: [
                "Block, report and seek support",
                "Threaten the person",
                "Share their private information",
                "Encourage the behaviour"
            ],

            correct: 0,

            explanation: "Save appropriate evidence, block and report the account, and speak to someone you trust."
        },

        {
            question: "What does two-factor authentication provide?",

            answers: [
                "Free internet",
                "An additional layer of account security",
                "Faster downloads",
                "Unlimited storage"
            ],

            correct: 1,

            explanation: "Two-factor authentication requires an additional verification factor."
        },

        {
            question: "What should you do with an unexpected prize message?",

            answers: [
                "Immediately send money",
                "Share your PIN",
                "Verify it through official channels",
                "Send your password"
            ],

            correct: 2,

            explanation: "Unexpected prize messages may be scams. Verify them independently."
        },

        {
            question: "Why are software updates important?",

            answers: [
                "They only change colours",
                "They remove all passwords",
                "They provide free data",
                "They can fix security vulnerabilities"
            ],

            correct: 3,

            explanation: "Software updates often include important security fixes."
        },

        {
            question: "What is a digital footprint?",

            answers: [
                "The record of your online activities",
                "A computer keyboard",
                "A Wi-Fi password",
                "A mobile application"
            ],

            correct: 0,

            explanation: "Your digital footprint includes information left behind through online activities."
        },

        {
            question: "Where should you report suspected mobile money fraud?",

            answers: [
                "An unknown social media account",
                "Your provider's official support channel",
                "A random website",
                "An anonymous stranger"
            ],

            correct: 1,

            explanation: "Use verified support channels and appropriate official authorities."
        },

        {
            question: "What is a good online privacy habit?",

            answers: [
                "Publishing your passwords",
                "Accepting every friend request",
                "Reviewing your privacy settings",
                "Sharing your live location publicly"
            ],

            correct: 2,

            explanation: "Regularly reviewing privacy settings helps control access to your information."
        }

    ];

    let questions = [...fallbackQuestions];

    // ========================================
    // QUIZ HTML ELEMENTS
    // ========================================

    const startScreen =
        document.getElementById("quizStart");

    const gameScreen =
        document.getElementById("quizGame");

    const resultScreen =
        document.getElementById("quizResult");

    const questionText =
        document.getElementById("quizQuestion");

    const answersContainer =
        document.getElementById("quizAnswers");

    const counter =
        document.getElementById("questionCounter");

    const scoreText =
        document.getElementById("quizScore");

    const progress =
        document.getElementById("quizProgress");

    const feedback =
        document.getElementById("quizFeedback");

    const nextButton =
        document.getElementById("nextQuestion");

    const restartButton =
        document.getElementById("restartQuiz");

    const finalScore =
        document.getElementById("finalScore");

    const resultTitle =
        document.getElementById("resultTitle");

    const resultMessage =
        document.getElementById("resultMessage");

    if (
        !startScreen ||
        !gameScreen ||
        !resultScreen ||
        !questionText ||
        !answersContainer ||
        !counter ||
        !scoreText ||
        !progress ||
        !feedback ||
        !nextButton ||
        !restartButton ||
        !finalScore ||
        !resultTitle ||
        !resultMessage
    ) {

        console.error("Some quiz elements are missing.");

        return;

    }

    let currentQuestion = 0;
    let score = 0;
    let answered = false;

    // ========================================
    // LOAD QUESTIONS FROM SUPABASE
    // ========================================

    async function loadQuizQuestions() {

        startButton.disabled = true;

        startButton.textContent = "Loading Questions...";

        questions = [...fallbackQuestions];

        const controller = new AbortController();

        const timeout = setTimeout(() => {

            controller.abort();

        }, 8000);

        try {

            if (window.db) {

                const { data, error } = await window.db
                    .from("quiz_questions")
                    .select(`
                        question,
                        option_a,
                        option_b,
                        option_c,
                        option_d,
                        correct_answer,
                        explanation
                    `)
                    .eq("published", true)
                    .order("created_at", {
                        ascending: true
                    })
                    .abortSignal(controller.signal);

                if (error) {

                    throw error;

                }

                const answerMap = {
                    A: 0,
                    B: 1,
                    C: 2,
                    D: 3
                };

                const databaseQuestions = (data || [])
                    .filter(item => {

                        return [
                            item.question,
                            item.option_a,
                            item.option_b,
                            item.option_c,
                            item.option_d
                        ].every(value =>
                            typeof value === "string" &&
                            value.trim().length > 0
                        ) &&
                        ["A", "B", "C", "D"].includes(
                            item.correct_answer
                        );

                    })
                    .map(item => ({

                        question: item.question,

                        answers: [
                            item.option_a,
                            item.option_b,
                            item.option_c,
                            item.option_d
                        ],

                        correct: answerMap[item.correct_answer],

                        explanation:
                            item.explanation ||
                            "Continue learning about digital safety."

                    }));

                if (databaseQuestions.length > 0) {

                    questions = databaseQuestions;

                    console.log(
                        "Quiz questions loaded from Supabase."
                    );

                } else {

                    console.log(
                        "No published questions. Using original questions."
                    );

                }

            } else {

                console.warn(
                    "Supabase is not connected. Using original questions."
                );

            }

        } catch (error) {

            console.warn(
                "Could not load database questions:",
                error.message
            );

        } finally {

            clearTimeout(timeout);

            updateQuizInformation();

            startButton.disabled = false;

            startButton.innerHTML =
                'Start Quiz <i class="fa-solid fa-arrow-right"></i>';

        }

    }

    // ========================================
    // UPDATE QUIZ INFORMATION
    // ========================================

    function updateQuizInformation() {

        const questionCount =
            startScreen.querySelector(
                ".quiz-info > div:first-child strong"
            );

        const description =
            startScreen.querySelector("p");

        if (questionCount) {

            questionCount.textContent =
                `${questions.length} Questions`;

        }

        if (description) {

            description.textContent =
                `Answer ${questions.length} questions about cybersecurity, online fraud and digital safety.`;

        }

        counter.textContent =
            `Question 1 of ${questions.length}`;

    }

    // ========================================
    // START QUIZ
    // ========================================

    function startQuiz() {

        if (questions.length === 0) return;

        currentQuestion = 0;

        score = 0;

        answered = false;

        startScreen.hidden = true;

        resultScreen.hidden = true;

        gameScreen.hidden = false;

        showQuestion();

    }

    // ========================================
    // DISPLAY QUESTION
    // ========================================

    function showQuestion() {

        answered = false;

        const question = questions[currentQuestion];

        questionText.textContent = question.question;

        counter.textContent =
            `Question ${currentQuestion + 1} of ${questions.length}`;

        scoreText.textContent =
            `Score: ${score}`;

        progress.style.width =
            `${((currentQuestion + 1) / questions.length) * 100}%`;

        answersContainer.replaceChildren();

        feedback.hidden = true;

        feedback.textContent = "";

        nextButton.disabled = true;

        nextButton.textContent =
            currentQuestion === questions.length - 1
                ? "View Results"
                : "Next Question";

        question.answers.forEach((answer, index) => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "answer-btn";

            button.textContent = answer;

            button.addEventListener("click", () => {

                selectAnswer(index);

            });

            answersContainer.appendChild(button);

        });

    }

    // ========================================
    // SELECT ANSWER
    // ========================================

    function selectAnswer(index) {

        if (answered) return;

        answered = true;

        const question = questions[currentQuestion];

        const buttons =
            answersContainer.querySelectorAll(".answer-btn");

        buttons.forEach((button, i) => {

            button.disabled = true;

            if (i === question.correct) {

                button.classList.add("correct");

            }

            if (
                i === index &&
                index !== question.correct
            ) {

                button.classList.add("incorrect");

            }

        });

        if (index === question.correct) {

            score++;

            feedback.textContent =
                "Correct! " + question.explanation;

        } else {

            feedback.textContent =
                "Incorrect. " + question.explanation;

        }

        scoreText.textContent =
            `Score: ${score}`;

        feedback.hidden = false;

        nextButton.disabled = false;

    }

    // ========================================
    // DISPLAY RESULTS
    // ========================================

    function showResults() {

        gameScreen.hidden = true;

        resultScreen.hidden = false;

        const percentage = Math.round(
            (score / questions.length) * 100
        );

        finalScore.textContent =
            percentage + "%";

        resultTitle.textContent =
            percentage >= 80
                ? "Excellent Work!"
                : percentage >= 50
                    ? "Good Progress!"
                    : "Keep Learning!";

        resultMessage.textContent =
            `You answered ${score} out of ${questions.length} questions correctly. Continue learning and practising digital safety.`;

    }

    // ========================================
    // NEXT QUESTION BUTTON
    // ========================================

    nextButton.addEventListener("click", () => {

        if (!answered) return;

        currentQuestion++;

        if (currentQuestion < questions.length) {

            showQuestion();

        } else {

            showResults();

        }

    });

    // ========================================
    // START AND RESTART BUTTONS
    // ========================================

    startButton.addEventListener("click", startQuiz);

    restartButton.addEventListener("click", startQuiz);

    loadQuizQuestions();

});


// ========================================
// 14. CONTACT FORM FUNCTIONALITY
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const form =
        document.getElementById("contactForm");

    if (!form) return;

    const submitButton =
        document.getElementById("submitContact");

    const formStatus =
        document.getElementById("formStatus");

    const message =
        document.getElementById("message");

    const messageCount =
        document.getElementById("messageCount");

    const enquirySelect =
        document.getElementById("enquiryType");

    if (
        !submitButton ||
        !formStatus ||
        !message ||
        !messageCount ||
        !enquirySelect
    ) {

        console.error("Some contact form elements are missing.");

        return;

    }

    // ========================================
    // MESSAGE CHARACTER COUNTER
    // ========================================

    function updateMessageCount() {

        messageCount.textContent =
            `${message.value.length} / 3000`;

    }

    message.addEventListener(
        "input",
        updateMessageCount
    );

    updateMessageCount();

    // ========================================
    // AUTOMATIC ENQUIRY TYPE
    // ========================================

    const params =
        new URLSearchParams(window.location.search);

    const enquiryType =
        params.get("type");

    const allowedTypes = [
        "general",
        "school",
        "partnership",
        "volunteer",
        "sponsorship"
    ];

    if (allowedTypes.includes(enquiryType)) {

        enquirySelect.value = enquiryType;

    }

    // ========================================
    // DISPLAY FORM STATUS
    // ========================================

    function showFormStatus(text, type) {

        formStatus.textContent = text;

        formStatus.className =
            `form-status ${type}`;

        formStatus.hidden = false;

    }

    // ========================================
    // SEND MESSAGE THROUGH FORMSPREE
    // ========================================

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (submitButton.disabled) return;

        if (!form.reportValidity()) return;

        if (form.action.includes("YOUR_FORM_ID")) {

            showFormStatus(
                "The contact service has not been configured yet.",
                "error"
            );

            return;

        }

        submitButton.disabled = true;

        submitButton.textContent =
            "Sending Message...";

        formStatus.hidden = true;

        try {

            const response = await fetch(form.action, {

                method: "POST",

                body: new FormData(form),

                headers: {

                    "Accept": "application/json"

                }

            });

            if (response.ok) {

                showFormStatus(
                    "Thank you! Your message has been submitted successfully.",
                    "success"
                );

                form.reset();

                updateMessageCount();

                if (allowedTypes.includes(enquiryType)) {

                    enquirySelect.value = enquiryType;

                }

            } else {

                showFormStatus(
                    "Your message could not be sent. Please try again later.",
                    "error"
                );

            }

        } catch (error) {

            showFormStatus(
                "A connection error occurred. Please check your internet connection and try again.",
                "error"
            );

        } finally {

            submitButton.disabled = false;

            submitButton.innerHTML =
                '<i class="fa-solid fa-paper-plane"></i> Send Message';

        }

    });

});
