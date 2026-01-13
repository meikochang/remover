/**
 * Reverse alpha blending module for NotebookLM watermarks
 * Core algorithm for removing dark watermarks
 */

// Constants definition
const ALPHA_THRESHOLD = 0.005;  // Ignore very small alpha values (noise)
const MAX_ALPHA = 0.98;          // Avoid division by near-zero values
const DARK_WATERMARK_VALUE = 0;  // Color value for dark watermark (black = 0)

/**
 * Remove dark watermark using reverse alpha blending
 *
 * Principle:
 * NotebookLM adds watermark: watermarked = α × watermark + (1 - α) × original
 * For dark watermark: watermarked = α × 0 + (1 - α) × original = (1 - α) × original
 * Reverse solve: original = watermarked / (1 - α)
 *
 * @param {ImageData} imageData - Image data to process (will be modified in place)
 * @param {Float32Array} alphaMap - Alpha channel data
 * @param {Object} position - Watermark position {x, y, width, height}
 * @param {number} watermarkColor - Base color of watermark (0 for black, 255 for white)
 */
export function removeWatermark(imageData, alphaMap, position, watermarkColor = DARK_WATERMARK_VALUE) {
    const { x, y, width, height } = position;

    // Process each pixel in the watermark area
    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            // Calculate index in original image (RGBA format, 4 bytes per pixel)
            const imgIdx = ((y + row) * imageData.width + (x + col)) * 4;

            // Calculate index in alpha map
            const alphaIdx = row * width + col;

            // Get alpha value
            let alpha = alphaMap[alphaIdx];

            // Skip very small alpha values (noise)
            if (alpha < ALPHA_THRESHOLD) {
                continue;
            }

            // Limit alpha value to avoid division by near-zero
            alpha = Math.min(alpha, MAX_ALPHA);
            const oneMinusAlpha = 1.0 - alpha;

            // Apply reverse alpha blending to each RGB channel
            for (let c = 0; c < 3; c++) {
                const watermarked = imageData.data[imgIdx + c];

                // Reverse alpha blending formula for dark watermark
                // original = (watermarked - α × watermarkColor) / (1 - α)
                const original = (watermarked - alpha * watermarkColor) / oneMinusAlpha;

                // Clip to [0, 255] range
                imageData.data[imgIdx + c] = Math.max(0, Math.min(255, Math.round(original)));
            }

            // Alpha channel remains unchanged
            // imageData.data[imgIdx + 3] does not need modification
        }
    }
}

/**
 * Remove watermark with adaptive color detection
 * Automatically estimates the watermark base color
 *
 * @param {ImageData} imageData - Image data to process
 * @param {Float32Array} alphaMap - Alpha channel data
 * @param {Object} position - Watermark position
 */
export function removeWatermarkAdaptive(imageData, alphaMap, position) {
    const { x, y, width, height } = position;

    // Sample a few pixels to estimate watermark color
    let avgR = 0, avgG = 0, avgB = 0;
    let sampleCount = 0;

    for (let row = 0; row < height; row += 5) {
        for (let col = 0; col < width; col += 5) {
            const imgIdx = ((y + row) * imageData.width + (x + col)) * 4;
            const alphaIdx = row * width + col;

            if (alphaMap[alphaIdx] > 0.5) { // Only sample high-alpha pixels
                avgR += imageData.data[imgIdx];
                avgG += imageData.data[imgIdx + 1];
                avgB += imageData.data[imgIdx + 2];
                sampleCount++;
            }
        }
    }

    if (sampleCount > 0) {
        avgR = Math.round(avgR / sampleCount);
        avgG = Math.round(avgG / sampleCount);
        avgB = Math.round(avgB / sampleCount);
    }

    // Use the estimated color (grayscale average)
    const estimatedColor = (avgR + avgG + avgB) / 3;

    // Apply removal with estimated color
    removeWatermark(imageData, alphaMap, position, estimatedColor);
}
