import { Injectable } from '@angular/core';
import { ConsolePreset } from '../models/packaging.model';

@Injectable({
    providedIn: 'root'
})
export class ConsolePresetService {

    private presets: ConsolePreset[] = [
        {
            id: 'ps5-original',
            name: 'PlayStation 5 (Original)',
            dimensions: { length: 390, width: 260, height: 104 },
            branding: 'playstation'
        },
        {
            id: 'ps5-slim',
            name: 'PlayStation 5 (Slim)',
            dimensions: { length: 358, width: 216, height: 96 },
            branding: 'playstation'
        },
        {
            id: 'xbox-series-x',
            name: 'Xbox Series X',
            dimensions: { length: 151, width: 151, height: 301 },
            branding: 'xbox'
        },
        {
            id: 'xbox-series-s',
            name: 'Xbox Series S',
            dimensions: { length: 65, width: 151, height: 275 },
            branding: 'xbox'
        },
        {
            id: 'switch-v1-v2',
            name: 'Nintendo Switch (V1/V2)',
            dimensions: { length: 239, width: 102, height: 13.9 },
            branding: 'nintendo'
        },
        {
            id: 'switch-oled',
            name: 'Nintendo Switch (OLED)',
            dimensions: { length: 242, width: 102, height: 13.9 },
            branding: 'nintendo'
        },
        // Retro Consoles
        {
            id: 'nes',
            name: 'Nintendo Entertainment System (NES)',
            dimensions: { length: 256, width: 203, height: 89 },
            branding: 'retro-pixel'
        },
        {
            id: 'snes',
            name: 'Super Nintendo (SNES)',
            dimensions: { length: 200, width: 242, height: 72 },
            branding: 'nintendo'
        },
        {
            id: 'n64',
            name: 'Nintendo 64',
            dimensions: { length: 260, width: 190, height: 73 },
            branding: 'nintendo'
        },
        {
            id: 'gamecube',
            name: 'Nintendo GameCube',
            dimensions: { length: 150, width: 160, height: 110 },
            branding: 'nintendo'
        },
        {
            id: 'ps1',
            name: 'PlayStation 1 (Original)',
            dimensions: { length: 270, width: 190, height: 60 },
            branding: 'playstation'
        },
        {
            id: 'sega-genesis',
            name: 'Sega Genesis (Model 1)',
            dimensions: { length: 280, width: 212, height: 70 },
            branding: 'sega'
        },
        {
            id: 'dreamcast',
            name: 'Sega Dreamcast',
            dimensions: { length: 190, width: 195, height: 75 },
            branding: 'sega'
        }
    ];

    constructor() { }

    getPresets(): ConsolePreset[] {
        return this.presets;
    }

    getPresetById(id: string): ConsolePreset | undefined {
        return this.presets.find(p => p.id === id);
    }
}
