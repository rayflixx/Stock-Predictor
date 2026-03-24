const dropZone = document.getElementById('drop-zone');
const imageInput = document.getElementById('image-input');
const imagePreview = document.getElementById('image-preview');
const analyzeBtn = document.getElementById('analyze-btn');
const resultImage = document.getElementById('result-image');
const timerDisplay = document.getElementById('timer-display');
const statusBadge = document.getElementById('status-badge');
const activeLaneInfo = document.getElementById('active-lane-info');

const lightRed = document.getElementById('light-red');
const lightYellow = document.getElementById('light-yellow');
const lightGreen = document.getElementById('light-green');

let currentFile = null;

// File Upload Handling
dropZone.addEventListener('click', () => imageInput.click());

imageInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

function handleFile(file) {
    currentFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        imagePreview.style.display = 'block';
        analyzeBtn.disabled = false;
        dropZone.style.display = 'none';
    };
    reader.readAsDataURL(file);
}

// Analysis and Simulation
analyzeBtn.addEventListener('click', async () => {
    if (!currentFile) return;

    analyzeBtn.disabled = true;
    analyzeBtn.innerText = 'Analyzing...';

    const formData = new FormData();
    formData.append('image', currentFile);

    try {
        const response = await fetch('/process', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();

        updateUI(data);
        startSimulation(data);
    } catch (error) {
        console.error('Error:', error);
        alert('Analysis failed. Make sure the backend is running.');
    } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.innerText = 'Analyze Traffic';
    }
});

function updateUI(data) {
    // Update Counts
    for (const [lane, count] of Object.entries(data.lanes)) {
        document.getElementById(`count-${lane}`).innerText = count;
    }

    // Update Result Image
    resultImage.src = `data:image/jpeg;base64,${data.image}`;
    resultImage.style.display = 'block';
    
    // Update active lane text
    activeLaneInfo.innerText = `ACTIVE LANE: ${data.active_lane.toUpperCase()}`;
}

async function startSimulation(data) {
    // Transition to Green
    statusBadge.innerText = 'Active';
    statusBadge.className = 'status-badge status-active';
    
    setLights('green');
    await runCountdown(data.timer);

    // Transition to Yellow
    setLights('yellow');
    statusBadge.innerText = 'Transition';
    await runCountdown(3);

    // Reset to Red
    setLights('red');
    statusBadge.innerText = 'Ready';
    statusBadge.className = 'status-badge status-idle';
    timerDisplay.innerText = '00';
    activeLaneInfo.innerText = '-';
}

function runCountdown(seconds) {
    return new Promise((resolve) => {
        let timeLeft = seconds;
        const interval = setInterval(() => {
            timerDisplay.innerText = timeLeft.toString().padStart(2, '0');
            timeLeft--;
            if (timeLeft < 0) {
                clearInterval(interval);
                resolve();
            }
        }, 1000);
    });
}

function setLights(color) {
    lightRed.classList.remove('active');
    lightYellow.classList.remove('active');
    lightGreen.classList.remove('active');

    if (color === 'red') lightRed.classList.add('active');
    if (color === 'yellow') lightYellow.classList.add('active');
    if (color === 'green') lightGreen.classList.add('active');
}
