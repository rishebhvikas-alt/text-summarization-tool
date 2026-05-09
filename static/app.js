document.addEventListener('DOMContentLoaded', () => {
    const sourceText = document.getElementById('source-text');
    const lengthSlider = document.getElementById('length-slider');
    const lengthValue = document.getElementById('length-value');
    const summarizeBtn = document.getElementById('summarize-btn');
    const loadingIndicator = document.getElementById('loading-indicator');
    const resultContainer = document.getElementById('result-container');
    const summaryResult = document.getElementById('summary-result');
    const errorContainer = document.getElementById('error-container');
    const errorMessage = document.getElementById('error-message');
    const copyBtn = document.getElementById('copy-btn');

    // Update slider value display
    lengthSlider.addEventListener('input', () => {
        lengthValue.textContent = lengthSlider.value;
    });

    // Handle summarization
    summarizeBtn.addEventListener('click', async () => {
        const text = sourceText.value.trim();
        
        if (!text) {
            showError('Please paste some text to summarize.');
            return;
        }

        // Hide previous results and errors
        resultContainer.style.display = 'none';
        errorContainer.style.display = 'none';
        
        // Show loading state
        loadingIndicator.style.display = 'flex';
        summarizeBtn.disabled = true;
        summarizeBtn.textContent = 'Processing...';

        try {
            const response = await fetch('/summarize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    sentences_count: lengthSlider.value
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to summarize text');
            }

            // Display success result
            summaryResult.innerHTML = data.summary;
            resultContainer.style.display = 'block';

        } catch (error) {
            showError(error.message);
        } finally {
            // Restore button state
            loadingIndicator.style.display = 'none';
            summarizeBtn.disabled = false;
            summarizeBtn.textContent = 'Summarize Text';
            
            // Scroll to bottom if needed
            window.scrollTo({
                top: document.body.scrollHeight,
                behavior: 'smooth'
            });
        }
    });

    // Handle copy to clipboard
    copyBtn.addEventListener('click', () => {
        const textToCopy = summaryResult.textContent;
        navigator.clipboard.writeText(textToCopy).then(() => {
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            copyBtn.style.color = 'var(--success)';
            copyBtn.style.borderColor = 'var(--success)';
            
            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.style.color = '';
                copyBtn.style.borderColor = '';
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            showError('Failed to copy to clipboard.');
        });
    });

    function showError(message) {
        errorMessage.textContent = message;
        errorContainer.style.display = 'block';
    }
});
