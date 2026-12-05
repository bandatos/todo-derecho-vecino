function toggleInfoBox(button) {
    const infoBox = document.getElementById(button.dataset.infoBox);
    const isOpen = button.getAttribute("aria-expanded") === "true";

    if (!isOpen) {
        infoBox.classList.remove("hidden");
        button.setAttribute("aria-expanded", "true");

        // Allow the browser to register the display change before fading in
        requestAnimationFrame(() => {
            if (button.getAttribute("aria-expanded") === "true") {
                infoBox.classList.add("show");
            }
        });
    } else {
        button.setAttribute("aria-expanded", "false");

        if (!infoBox.classList.contains("show")) {
            infoBox.classList.add("hidden");
            return;
        }

        infoBox.classList.remove("show");

        infoBox.addEventListener("transitionend", () => {
            if (!infoBox.classList.contains("show")) {
                infoBox.classList.add("hidden");
            }
        }, { once: true });
    }
}

document.querySelectorAll(".info-toggle").forEach((button) => {
    button.addEventListener("click", () => toggleInfoBox(button));
});

const CLOUD_RUN_SERVICE_URL = 'https://tdv-rag-app-693380294336.us-central1.run.app/';
// const CLOUD_RUN_SERVICE_URL = 'http://localhost:8080'; // For local testing

// Get references to HTML elements
const userInput = document.getElementById('userInput');
const submitButton = document.getElementById('submitButton');
const outputDisplay = document.getElementById('outputDisplay');
const statusMessage = document.getElementById('statusMessage');
const errorMessage = document.getElementById('errorMessage');

// Cache the loading controls; their visibility follows the entire request lifecycle.
const requestProgress = document.getElementById('requestProgress');
const requestTimer = document.getElementById('requestTimer');

// Function to update the output display area
function updateOutputDisplay(data) {
    // Clear previous error messages
    errorMessage.textContent = '';
    statusMessage.textContent = '';

    if (!data || !data.processed_output) {
        outputDisplay.textContent = 'No processed output received.';
        return;
    }

    // The Cloud Run response is already formatted as HTML.
    outputDisplay.innerHTML = `<div style="line-height: 1.6; font-family: Arial, sans-serif; padding: 10px; background-color: #f9f9f9; border-radius: 5px; white-space: initial;">${data.processed_output}</div>`;
}

// Function to show a temporary status message (e.g., loading)
function showStatus(message, type = 'info') {
    statusMessage.textContent = message;
    statusMessage.className = `message ${type}`; // Add styling class
}

// Function to show an error message
function showErrorMessage(message) {
    errorMessage.textContent = `Error: ${message}`;
    statusMessage.textContent = ''; // Clear other status messages
}

// Function to send text to Cloud Run
async function sendTextToCloudRun(inputText) {
    // Prevent duplicate submissions and restart the elapsed-time display for each request.
    if (submitButton.disabled) return;
    submitButton.disabled = true;
    requestProgress.hidden = false;
    errorMessage.textContent = '';
    const startedAt = performance.now();
    const updateRequestTimer = () => {
        // Measure actual elapsed time so delayed browser timer callbacks do not cause drift.
        // Sixty seconds is an estimate, not a timeout: keep counting for slower requests.
        const seconds = Math.floor((performance.now() - startedAt) / 1000);
        requestTimer.textContent = seconds <= 60
            ? `Procesando... ${seconds}/60 s`
            : `Procesando... ${seconds} s (más de lo estimado)`;
    };
    updateRequestTimer();
    const progressInterval = setInterval(updateRequestTimer, 1000);
    showStatus('Procesando tu consulta. Tiempo estimado: hasta 60 segundos.', 'info');
    outputDisplay.textContent = ''; // Clear previous output

    try {
        const response = await fetch(CLOUD_RUN_SERVICE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: inputText }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(`HTTP status ${response.status}: ${errorData.message || 'Server error'}`);
        }

        const result = await response.json(); // Parse the JSON response from Cloud Run
        updateOutputDisplay(result); // Update the HTML with the result
        showStatus('Consulta completada con éxito', 'success');
        return result;

    } catch (error) {
        console.error('Error sending text to Cloud Run:', error);
        showErrorMessage(error.message); // Display error on the page
    } finally {
        // Always stop the timer and restore the button after success or any request failure.
        clearInterval(progressInterval);
        requestProgress.hidden = true;
        submitButton.disabled = false;
    }
}

// Event Listener for the submit button
submitButton.addEventListener('click', async () => {
    const textToSend = userInput.value.trim(); // .trim() removes leading/trailing whitespace

    if (textToSend) {
        await sendTextToCloudRun(textToSend);
    } else {
        showErrorMessage('Please enter some text before processing.');
    }
});
