
document.addEventListener("DOMContentLoaded", () => {

    const faqItems = document.querySelectorAll(".faq-item");

    faqItems.forEach(item => {

        const question = item.querySelector(".faq-question");
        const icon = question.querySelector("span");

        question.addEventListener("click", () => {

            const isOpen = item.classList.contains("open");

            // Close other questions
            faqItems.forEach(other => {
                other.classList.remove("open");

                const otherIcon =
                    other.querySelector(".faq-question span");

                otherIcon.textContent = "+";
            });

            // Toggle selected question
            if (!isOpen) {
                item.classList.add("open");
                icon.textContent = "−";
            }
        });
    });

});
