import { Injectable } from '@angular/core';
import { BoxDimensions, BoxSchema } from '../models/packaging.model';

@Injectable({
    providedIn: 'root'
})
export class GeometryEngineService {

    constructor() { }

    /**
     * Calculates the final dimensions of the box with clearance.
     * Clearance is automatically between 2mm and 5mm.
     * @param length Console length (mm)
     * @param width Console width (mm)
     * @param height Console height (mm)
     * @param thickness Material thickness (mm)
     */
    calculateBoxDimensions(length: number, width: number, height: number, thickness: number): BoxSchema {
        // Clearance logic: Add 3mm default
        const clearance = 3;

        // Internal dimensions with clearance
        const L = length + clearance * 2;
        const W = width + clearance * 2;
        const H = height + clearance * 2;

        const dimensions: BoxDimensions = { length: L, width: W, height: H, thickness, clearance };

        // Standard Tuck Box Topology
        // We act as if:
        // Width input = Box Width (X)
        // Length input = Box Depth (Z)
        // Height input = Box Height (Y)

        return {
            dimensions,
            panels: {
                base: { width: W, height: L },    // The floor
                front: { width: W, height: H },   // Front wall
                back: { width: W, height: H },    // Back wall
                left: { width: L, height: H },    // Left wall
                right: { width: L, height: H },   // Right wall
                lid: { width: W, height: L },     // Top cover
                tuck: { width: W, height: H * 0.4 } // Tuck flap
            }
        };
    }

    // Future methods for vertex calculation will go here
}
