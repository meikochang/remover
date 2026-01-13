/**
 * NotebookLM Watermark Engine
 * Coordinate watermark detection, alpha map calculation, and removal operations
 */

import { calculateAlphaMapAuto } from './alphaMap.js';
import { removeWatermarkAdaptive } from './blendModes.js';

/**
 * Detect NotebookLM watermark configuration based on image size
 * @param {number} imageWidth - Image width
 * @param {number} imageHeight - Image height
 * @returns {Object} Watermark configuration {width, height, marginRight, marginBottom}
 */
export function detectWatermarkConfig(imageWidth, imageHeight) {
    // NotebookLM watermark is typically a text + logo in the bottom-right
    // We'll use a flexible detection based on image size

    // Estimate watermark dimensions (adjust based on actual observation)
    const estimatedWidth = Math.min(150, Math.floor(imageWidth * 0.15));
    const estimatedHeight = Math.min(30, Math.floor(imageHeight * 0.05));

    return {
        width: estimatedWidth,
        height: estimatedHeight,
        marginRight: 10,
        marginBottom: 10
    };
}

/**
 * Calculate watermark position in image
 * @param {number} imageWidth - Image width
 * @param {number} imageHeight - Image height
 * @param {Object} config - Watermark configuration
 * @returns {Object} Watermark position {x, y, width, height}
 */
export function calculateWatermarkPosition(imageWidth, imageHeight, config) {
    const { width, height, marginRight, marginBottom } = config;

    return {
        x: imageWidth - marginRight - width,
        y: imageHeight - marginBottom - height,
        width: width,
        height: height
    };
}

/**
 * Watermark Engine Class
 */
export class WatermarkEngine {
    constructor(watermarkCapture = null) {
        this.watermarkCapture = watermarkCapture;
        this.alphaMap = null;
    }

    /**
     * Create engine with watermark capture image
     * @param {string} captureImageUrl - URL to captured watermark image
     * @returns {Promise<WatermarkEngine>}
     */
    static async create(captureImageUrl = null) {
        const engine = new WatermarkEngine();

        if (captureImageUrl) {
            await engine.loadWatermarkCapture(captureImageUrl);
        }

        return engine;
    }

    /**
     * Load watermark capture image
     * @param {string} imageUrl - URL to watermark capture
     */
    async loadWatermarkCapture(imageUrl) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.watermarkCapture = img;
                this.alphaMap = null; // Reset alpha map
                resolve();
            };
            img.onerror = reject;
            img.src = imageUrl;
        });
    }

    /**
     * Calculate alpha map from loaded capture
     * @param {number} width - Target width
     * @param {number} height - Target height
     * @returns {Promise<Float32Array>}
     */
    async getAlphaMap(width, height) {
        if (!this.watermarkCapture) {
            throw new Error('Watermark capture not loaded. Please load a capture image first.');
        }

        // Create canvas to extract ImageData
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Draw and resize capture to target dimensions
        ctx.drawImage(this.watermarkCapture, 0, 0, width, height);

        const imageData = ctx.getImageData(0, 0, width, height);

        // Calculate alpha map for dark watermark
        this.alphaMap = calculateAlphaMapAuto(imageData, true);

        return this.alphaMap;
    }

    /**
     * Remove watermark from image
     * @param {HTMLImageElement|HTMLCanvasElement} image - Input image
     * @param {Object} customPosition - Optional custom watermark position
     * @returns {Promise<HTMLCanvasElement>}
     */
    async removeWatermarkFromImage(image, customPosition = null) {
        // Create canvas to process image
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d');

        // Draw original image onto canvas
        ctx.drawImage(image, 0, 0);

        // Get image data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        // Detect watermark position
        let position;
        if (customPosition) {
            position = customPosition;
        } else {
            const config = detectWatermarkConfig(canvas.width, canvas.height);
            position = calculateWatermarkPosition(canvas.width, canvas.height, config);
        }

        // Get alpha map
        let alphaMap;
        if (this.watermarkCapture) {
            alphaMap = await this.getAlphaMap(position.width, position.height);
        } else {
            // Fallback: create a simple alpha map based on pixel darkness
            alphaMap = this.createFallbackAlphaMap(imageData, position);
        }

        // Remove watermark
        removeWatermarkAdaptive(imageData, alphaMap, position);

        // Write processed image data back to canvas
        ctx.putImageData(imageData, 0, 0);

        return canvas;
    }

    /**
     * Create fallback alpha map when no capture is available
     * Detect watermark area by analyzing pixel darkness
     * @param {ImageData} imageData - Image data
     * @param {Object} position - Watermark position
     * @returns {Float32Array}
     */
    createFallbackAlphaMap(imageData, position) {
        const { x, y, width, height } = position;
        const alphaMap = new Float32Array(width * height);

        for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
                const imgIdx = ((y + row) * imageData.width + (x + col)) * 4;
                const alphaIdx = row * width + col;

                const r = imageData.data[imgIdx];
                const g = imageData.data[imgIdx + 1];
                const b = imageData.data[imgIdx + 2];

                // Calculate brightness
                const brightness = (r + g + b) / 3;

                // Estimate alpha: darker = higher alpha (assuming dark watermark)
                alphaMap[alphaIdx] = Math.max(0, 1.0 - (brightness / 255.0)) * 0.5; // Scale down for safety
            }
        }

        return alphaMap;
    }

    /**
     * Get watermark information for debugging
     * @param {number} imageWidth - Image width
     * @param {number} imageHeight - Image height
     * @returns {Object}
     */
    getWatermarkInfo(imageWidth, imageHeight) {
        const config = detectWatermarkConfig(imageWidth, imageHeight);
        const position = calculateWatermarkPosition(imageWidth, imageHeight, config);

        return {
            config,
            position,
            hasCaptureLoaded: !!this.watermarkCapture
        };
    }
}
