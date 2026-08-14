import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { BrandingStyle, TextureTransform } from '../models/packaging.model';

@Injectable({
    providedIn: 'root'
})
export class TextureGeneratorService {

    constructor() { }

    /**
     * Generates a branding texture.
     */
    generateTexture(style: BrandingStyle, userImage: HTMLImageElement | null, fitMode: 'cover' | 'contain', transform: TextureTransform | null = null, w: number = 512, h: number = 512): THREE.CanvasTexture {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');

        if (!ctx) throw new Error('Could not get 2D context');

        // 1. Background Fill based on Brand
        this.drawBackground(ctx, style, w, h);

        // 2. Draw User Image
        if (userImage) {
            this.drawUserImage(ctx, userImage, fitMode, transform, w, h);
        }

        // 3. Draw Branding Overlay
        this.drawOverlay(ctx, style, w, h);

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
    }

    private drawBackground(ctx: CanvasRenderingContext2D, style: BrandingStyle, w: number, h: number) {
        let color = '#000000'; // Default black

        switch (style) {
            case 'nintendo': color = '#e60012'; break; // Red
            case 'playstation': color = '#003791'; break; // Blue
            case 'xbox': color = '#107c10'; break; // Green
            case 'sega': color = '#0000cc'; break; // Sega Blue
            case 'retro-pixel': color = '#202020'; break; // Dark Grey 
            case 'none': color = '#ffffff'; break;
        }

        ctx.fillStyle = color;
        ctx.fillRect(0, 0, w, h);
    }

    private drawUserImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, fitMode: 'cover' | 'contain', transform: TextureTransform | null, w: number, h: number) {
        // Standard aspect ratio fit logic
        const imgRatio = img.width / img.height;
        const canvasRatio = w / h;

        let dw = w;
        let dh = h;
        let dx = 0;
        let dy = 0;

        if (fitMode === 'cover') {
            if (imgRatio > canvasRatio) {
                // Image is wider than canvas
                dh = h;
                dw = h * imgRatio;
                dx = (w - dw) / 2;
            } else {
                // Image is taller
                dw = w;
                dh = w / imgRatio;
                dy = (h - dh) / 2;
            }
        } else {
            // Contain (Default)
            if (imgRatio > canvasRatio) {
                // Fit to width
                dw = w;
                dh = w / imgRatio;
                dy = (h - dh) / 2;
            } else {
                // Fit to height
                dh = h;
                dw = h * imgRatio;
                dx = (w - dw) / 2;
            }
        }

        // Apply Transform if present
        if (transform) {
            // Scale from center
            const cx = dx + dw / 2;
            const cy = dy + dh / 2;

            dw *= transform.scale;
            dh *= transform.scale;

            dx = cx - dw / 2 + transform.x; // Add offset
            dy = cy - dh / 2 + transform.y;
        }

        ctx.drawImage(img, dx, dy, dw, dh);
    }

    private drawOverlay(ctx: CanvasRenderingContext2D, style: BrandingStyle, w: number, h: number) {
        ctx.save();

        // Common settings
        const fontSize = h * 0.1;
        ctx.font = `bold ${fontSize}px monospace`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';

        switch (style) {
            case 'nintendo':
                // Red pill / Stripe
                ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
                ctx.fillRect(0, h * 0.8, w, h * 0.2);

                // Text
                ctx.fillStyle = '#ffffff';
                ctx.fillText('NINTENDO', w / 2, h * 0.9);
                break;

            case 'playstation':
                // Blue branding bar at top
                ctx.fillStyle = 'rgba(0,0,0,0.5)';
                ctx.fillRect(0, 0, w, h * 0.15);

                ctx.fillStyle = '#ffffff';
                ctx.textAlign = 'right';
                ctx.fillText('PS', w - 20, h * 0.075);
                break;

            case 'xbox':
                // Green glow stroke
                ctx.strokeStyle = '#33ff00'; // Neon
                ctx.lineWidth = 10;
                ctx.strokeRect(10, 10, w - 20, h - 20);

                ctx.fillStyle = '#107c10';
                ctx.fillText('XBOX', w / 2, h * 0.1);
                break;

            case 'sega':
                // Grid pattern
                this.drawGrid(ctx, w, h, '#ffffff', 0.1);
                ctx.fillStyle = '#ffffff';
                ctx.fillText('SEGA', w / 2, h / 2);
                break;

            case 'retro-pixel':
                // Scanlines
                this.drawScanlines(ctx, w, h);
                ctx.fillStyle = '#33ff00';
                ctx.fillText('8-BIT', w / 2, h * 0.9);
                break;
        }

        ctx.restore();
    }

    private drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, color: string, alpha: number) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2;
        const step = 40;

        ctx.beginPath();
        for (let x = 0; x < w; x += step) {
            ctx.moveTo(x, 0); ctx.lineTo(x, h);
        }
        for (let y = 0; y < h; y += step) {
            ctx.moveTo(0, y); ctx.lineTo(w, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
    }

    private drawScanlines(ctx: CanvasRenderingContext2D, w: number, h: number) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        for (let y = 0; y < h; y += 4) {
            ctx.fillRect(0, y, w, 2);
        }
    }
}
