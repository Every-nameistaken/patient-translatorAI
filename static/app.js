document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('translate-form');
    const medicalTextInput = document.getElementById('medical-text');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.querySelector('.btn-text');
    const loader = document.querySelector('.loader');
    const resultContainer = document.getElementById('result-container');
    const translationOutput = document.getElementById('translation-output');
    const errorContainer = document.getElementById('error-container');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const text = medicalTextInput.value.trim();
        if (!text) return;

        // UI Loading State
        submitBtn.disabled = true;
        btnText.classList.add('hidden');
        loader.classList.remove('hidden');
        resultContainer.classList.add('hidden');
        errorContainer.classList.add('hidden');

        try {
            const response = await fetch('/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to translate.');
            }

            // Display Result
            translationOutput.textContent = data.translated_text;
            resultContainer.classList.remove('hidden');

            // Scroll to result smoothly
            resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        } catch (error) {
            errorContainer.textContent = error.message;
            errorContainer.classList.remove('hidden');
        } finally {
            // Restore UI State
            submitBtn.disabled = false;
            btnText.classList.remove('hidden');
            loader.classList.add('hidden');
        }
    });
});
