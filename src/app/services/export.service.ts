import { Injectable } from '@angular/core';
import * as THREE from 'three';
import { saveAs } from 'file-saver';
import { BoxSchema } from '../models/packaging.model';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';

@Injectable({
    providedIn: 'root'
})
export class ExportService {

    constructor() { }

    exportOBJ(scene: THREE.Object3D, filename: string = 'packaging-model') {
        const exporter = new OBJExporter();
        const result = exporter.parse(scene);
        const blob = new Blob([result], { type: 'text/plain' });
        saveAs(blob, `${filename}.obj`);
    }

    exportSVG(schema: BoxSchema, filename: string = 'packaging-dieline') {
        // Generate SVG string from schema
        // This is a placeholder logic. Real logic needs to draw the dieline path.
        const svgContent = this.generateSVGString(schema);
        const blob = new Blob([svgContent], { type: 'image/svg+xml' });
        saveAs(blob, `${filename}.svg`);
    }

    exportDXF(schema: BoxSchema, filename: string = 'packaging-dieline') {
        // Placeholder for DXF export
        const dxfContent = `0\nSECTION\n2\nHEADER\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n0\nENDSEC\n0\nEOF`;
        const blob = new Blob([dxfContent], { type: 'application/dxf' });
        saveAs(blob, `${filename}.dxf`);
    }

    private generateSVGString(schema: BoxSchema): string {
        if (!schema || !schema.panels) return '<svg></svg>';

        const { panels, dimensions } = schema;

        // Layout Config
        const margin = 20;

        // Total Height: Tuck + Lid + Back + Base + Front
        const totalH = panels.tuck.height + panels.lid.height + panels.back.height + panels.base.height + panels.front.height;
        // Total Width: Base.W + Left.H (Extension) + Right.H (Extension)
        const totalW = panels.base.width + panels.left.height * 2;

        const svgW = totalW + margin * 2;
        const svgH = totalH + margin * 2;

        const cx = svgW / 2;
        let cy = margin;

        let path = '';

        // 1. Tuck Flap (Top) - Recatngle
        const tuckH = panels.tuck.height;
        const tuckW = panels.tuck.width;
        const tuckX = cx - tuckW / 2;
        path += `M ${tuckX},${cy} h ${tuckW} v ${tuckH} h -${tuckW} z `;
        cy += tuckH;

        // 2. Lid
        const lidH = panels.lid.height;
        const lidW = panels.lid.width;
        const lidX = cx - lidW / 2;
        path += `M ${lidX},${cy} h ${lidW} v ${lidH} h -${lidW} z `;
        cy += lidH;

        // 3. Back
        const backH = panels.back.height;
        const backW = panels.back.width;
        const backX = cx - backW / 2;
        path += `M ${backX},${cy} h ${backW} v ${backH} h -${backW} z `;
        cy += backH;

        // 4. Base
        const baseY = cy;
        const baseH = panels.base.height;
        const baseW = panels.base.width;
        const baseX = cx - baseW / 2;
        path += `M ${baseX},${cy} h ${baseW} v ${baseH} h -${baseW} z `;

        // 4b. Left Flap
        const leftExt = panels.left.height;
        const leftX = baseX - leftExt;
        path += `M ${leftX},${baseY} h ${leftExt} v ${baseH} h -${leftExt} z `;

        // 4c. Right Flap
        const rightExt = panels.right.height;
        const rightX = baseX + baseW;
        path += `M ${rightX},${baseY} h ${rightExt} v ${baseH} h -${rightExt} z `;

        cy += baseH;

        // 5. Front
        const frontH = panels.front.height;
        const frontW = panels.front.width;
        const frontX = cx - frontW / 2;
        path += `M ${frontX},${cy} h ${frontW} v ${frontH} h -${frontW} z `;

        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}" width="${svgW}mm" height="${svgH}mm">
          <style>
            path { fill: none; stroke: blue; vector-effect: non-scaling-stroke; stroke-width: 1; }
            text { font-family: monospace; }
          </style>
          <path d="${path}" stroke="red" fill="none" />
          <text x="${margin}" y="${margin}" font-size="10" fill="gray">
            Dimensions: ${dimensions.length}x${dimensions.width}x${dimensions.height} mm (Inside)
          </text>
        </svg>`;
    }
}
