export interface Dimensions {
    length: number;
    width: number;
    height: number;
}

export type BrandingStyle = 'none' | 'nintendo' | 'playstation' | 'xbox' | 'sega' | 'retro-pixel';

export interface TextureTransform {
    x: number; // Offset X
    y: number; // Offset Y
    scale: number; // Scale factor (1 = 100%)
    rotation: number; // Degrees
}

export interface ConsolePreset {
    id: string;
    name: string;
    dimensions: Dimensions; // mm
    branding: BrandingStyle;
}

export interface BoxDimensions extends Dimensions {
    thickness: number; // Material thickness
    clearance: number; // Added padding
}

export interface PanelDimensions {
    width: number;
    height: number;
    depth?: number; // Thickness
}

export interface BoxSchema {
    dimensions: BoxDimensions;
    // Panels (W x H corresponds to logical local 2D coord)
    panels: {
        base: PanelDimensions;
        front: PanelDimensions;
        back: PanelDimensions;
        left: PanelDimensions;
        right: PanelDimensions;
        lid: PanelDimensions;
        tuck: PanelDimensions;
    };
}
