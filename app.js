/**
 * NotebookLM Watermark Remover - Main Application
 */

import { WatermarkEngine } from './core/watermarkEngine.js';

// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const previewArea = document.getElementById('previewArea');
const originalImage = document.getElementById('originalImage');
const processedImage = document.getElementById('processedImage');
const watermarkIndicator = document.getElementById('watermarkIndicator');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const reprocessBtn = document.getElementById('reprocessBtn');
const statusMessage = document.getElementById('statusMessage');
const statusText = document.getElementById('statusText');
const spinner = document.getElementById('spinner');

// Settings inputs
const watermarkWidthInput = document.getElementById('watermarkWidth');
const watermarkHeightInput = document.getElementById('watermarkHeight');
const marginRightInput = document.getElementById('marginRight');
const marginBottomInput = document.getElementById('marginBottom');

// Global state
let currentFile = null;
let currentImage = null;
let processedCanvas = null;
let watermarkEngine = null;

/**
 * Initialize application
 */
async function init() {
    try {
        // Create watermark engine without capture (will use fallback method)
        watermarkEngine = await WatermarkEngine.create();

        setupEventListeners();
        showStatus('準備就緒！請上傳圖片', 'success');
    } catch (error) {
        console.error('初始化失敗:', error);
        showStatus('初始化失敗，請重新整理頁面', 'error');
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Upload area click
    uploadArea.addEventListener('click', () => fileInput.click());

    // File input change
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);

    // Buttons
    downloadBtn.addEventListener('click', handleDownload);
    resetBtn.addEventListener('click', handleReset);
    reprocessBtn.addEventListener('click', handleReprocess);
}

/**
 * Handle file selection
 */
async function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        await processFile(file);
    }
}

/**
 * Handle drag over
 */
function handleDragOver(event) {
    event.preventDefault();
    uploadArea.classList.add('drag-over');
}

/**
 * Handle drag leave
 */
function handleDragLeave(event) {
    event.preventDefault();
    uploadArea.classList.remove('drag-over');
}

/**
 * Handle drop
 */
async function handleDrop(event) {
    event.preventDefault();
    uploadArea.classList.remove('drag-over');

    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        await processFile(file);
    } else {
        showStatus('請拖放圖片檔案', 'error');
    }
}

/**
 * Process uploaded file
 */
async function processFile(file) {
    try {
        showStatus('正在載入圖片...', 'warning', true);
        currentFile = file;

        // Load image
        const image = await loadImage(file);
        currentImage = image;

        // Display original image
        originalImage.src = image.src;

        // Show preview area
        previewArea.classList.add('active');

        // Process image
        await processImage(image);

    } catch (error) {
        console.error('處理檔案時發生錯誤:', error);
        showStatus(`處理失敗: ${error.message}`, 'error');
    }
}

/**
 * Load image from file
 */
function loadImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('圖片載入失敗'));
            img.src = e.target.result;
        };

        reader.onerror = () => reject(new Error('檔案讀取失敗'));
        reader.readAsDataURL(file);
    });
}

/**
 * Process image to remove watermark
 */
async function processImage(image) {
    try {
        showStatus('正在移除浮水印...', 'warning', true);

        // Get custom position from settings
        const customPosition = {
            x: image.width - parseInt(marginRightInput.value) - parseInt(watermarkWidthInput.value),
            y: image.height - parseInt(marginBottomInput.value) - parseInt(watermarkHeightInput.value),
            width: parseInt(watermarkWidthInput.value),
            height: parseInt(watermarkHeightInput.value)
        };

        // Show watermark indicator on original image
        showWatermarkIndicator(customPosition, image.width, image.height);

        // Remove watermark
        const canvas = await watermarkEngine.removeWatermarkFromImage(image, customPosition);
        processedCanvas = canvas;

        // Display processed image
        processedImage.src = canvas.toDataURL();

        showStatus('✨ 浮水印移除完成！', 'success');

    } catch (error) {
        console.error('處理圖片時發生錯誤:', error);
        showStatus(`處理失敗: ${error.message}`, 'error');
    }
}

/**
 * Show watermark indicator
 */
function showWatermarkIndicator(position, imageWidth, imageHeight) {
    const imgElement = originalImage;
    const imgDisplayWidth = imgElement.offsetWidth;
    const imgDisplayHeight = imgElement.offsetHeight;

    // Calculate scale
    const scaleX = imgDisplayWidth / imageWidth;
    const scaleY = imgDisplayHeight / imageHeight;

    // Position indicator
    watermarkIndicator.style.left = (position.x * scaleX) + 'px';
    watermarkIndicator.style.top = (position.y * scaleY) + 'px';
    watermarkIndicator.style.width = (position.width * scaleX) + 'px';
    watermarkIndicator.style.height = (position.height * scaleY) + 'px';
}

/**
 * Handle download
 */
function handleDownload() {
    if (!processedCanvas) {
        showStatus('沒有可下載的圖片', 'error');
        return;
    }

    try {
        processedCanvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `notebooklm_removed_${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            showStatus('圖片已下載！', 'success');
        }, 'image/png');
    } catch (error) {
        console.error('下載失敗:', error);
        showStatus('下載失敗', 'error');
    }
}

/**
 * Handle reset
 */
function handleReset() {
    currentFile = null;
    currentImage = null;
    processedCanvas = null;
    previewArea.classList.remove('active');
    fileInput.value = '';
    originalImage.src = '';
    processedImage.src = '';
    showStatus('已重置，請上傳新圖片', 'success');
}

/**
 * Handle reprocess with new settings
 */
async function handleReprocess() {
    if (!currentImage) {
        showStatus('請先上傳圖片', 'error');
        return;
    }

    await processImage(currentImage);
}

/**
 * Show status message
 */
function showStatus(message, type = 'success', loading = false) {
    statusText.textContent = message;
    statusMessage.className = 'status-message active ' + type;

    if (loading) {
        spinner.style.display = 'block';
    } else {
        spinner.style.display = 'none';
    }

    // Auto hide success messages
    if (type === 'success' && !loading) {
        setTimeout(() => {
            statusMessage.classList.remove('active');
        }, 3000);
    }
}

// Initialize on page load
init();
