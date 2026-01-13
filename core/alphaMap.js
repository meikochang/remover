/**
 * Alpha Map calculator for NotebookLM watermarks
 * Calculate alpha map from captured watermark on light background
 */

/**
 * Calculate alpha map from background captured image
 * For dark watermarks on light background (NotebookLM style)
 * @param {ImageData} bgCaptureImageData - ImageData object for background capture
 * @returns {Float32Array} Alpha map (value range 0.0-1.0)
 */
export function calculateAlphaMap(bgCaptureImageData) {
    const { width, height, data } = bgCaptureImageData;
    const alphaMap = new Float32Array(width * height);

    // For dark watermarks on light background, we need to invert the logic
    // The darker the pixel, the higher the alpha value
    for (let i = 0; i < alphaMap.length; i++) {
        const idx = i * 4; // RGBA format, 4 bytes per pixel
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        // Convert to grayscale (average of RGB)
        const grayscale = (r + g + b) / 3;

        // For dark watermarks: alpha = 1 - (grayscale / 255)
        // Darker pixels (lower grayscale) -> higher alpha
        alphaMap[i] = 1.0 - (grayscale / 255.0);
    }

    return alphaMap;
}

/**
 * Calculate alpha map with automatic watermark color detection
 * @param {ImageData} bgCaptureImageData - ImageData object for background capture
 * @param {boolean} isDarkWatermark - Whether the watermark is dark (true) or light (false)
 * @returns {Float32Array} Alpha map (value range 0.0-1.0)
 */
export function calculateAlphaMapAuto(bgCaptureImageData, isDarkWatermark = true) {
    const { width, height, data } = bgCaptureImageData;
    const alphaMap = new Float32Array(width * height);

    for (let i = 0; i < alphaMap.length; i++) {
        const idx = i * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        // Use minimum channel for better detection
        const minChannel = Math.min(r, g, b);
        
        if (isDarkWatermark) {
            // For dark watermarks: darker = higher alpha
            alphaMap[i] = 1.0 - (minChannel / 255.0);
        } else {
            // For light watermarks: brighter = higher alpha
            alphaMap[i] = minChannel / 255.0;
        }
    }

    return alphaMap;
}
