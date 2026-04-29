const imageInput = document.getElementById('imageInput');
const imagePreview = document.getElementById('imagePreview');
const predictBtn = document.getElementById('predictBtn');
const resultSection = document.getElementById('resultSection');
const loader = document.getElementById('loader');

// 1. Handle Image Selection
imageInput.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = e => {
            imagePreview.src = e.target.result;
            document.getElementById('previewContainer').classList.remove('hidden');
            predictBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    }
});

// 2. Call Azure Backend
predictBtn.addEventListener('click', async () => {
    const file = imageInput.files[0];
    const formData = new FormData();
    formData.append('file', file);

    // Show loader, hide results
    loader.classList.remove('hidden');
    resultSection.classList.add('hidden');
    predictBtn.disabled = true;

    try {
        const response = await fetch('https://cropsense-app.bluestone-aefcd1cc.centralindia.azurecontainerapps.io/predict', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Network response was not ok');

        const data = await response.json();

        // 3. Update UI with L-Net Results
        document.getElementById('resLabel').innerText = data.label;
        document.getElementById('resConf').innerText = data.confidence.toFixed(2);
        document.getElementById('resRec').innerText = data.recommendation || "No specific recommendation found.";
        document.getElementById('cloudLink').href = data.cloud_url;

        resultSection.classList.remove('hidden');
    } catch (error) {
        alert("Inference Error: Check if Azure Backend is running and CORS is enabled.");
        console.error(error);
    } finally {
        loader.classList.add('hidden');
        predictBtn.disabled = false;
    }
});