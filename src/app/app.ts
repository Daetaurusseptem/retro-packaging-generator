import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlPanel } from './components/control-panel/control-panel';
import { Viewer } from './components/viewer/viewer';
import { GeometryEngineService } from './services/geometry-engine.service';
import { ExportService } from './services/export.service';
import { BoxSchema, BrandingStyle, TextureTransform } from './models/packaging.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ControlPanel, Viewer],
  template: `
    <div class="app-layout">
      <!-- Left Panel -->
      <app-control-panel
        (dimensionsChanged)="onDimensionsChanged($event)"
        (foldChanged)="onFoldChanged($event)"
        (brandingChanged)="onBrandingChanged($event)"
        (exportSVG)="onExportSVG()"
        (exportOBJ)="onExportOBJ()">
      </app-control-panel>

      <!-- Main Viewer -->
      <main class="viewer-area">
        <app-viewer #viewer
          [dimensions]="currentDimensions"
          [foldProgress]="currentFold"
          [brandingStyle]="currentBranding"
          [userImage]="currentUserImage"
          [fitMode]="currentFitMode"
          [textureTransform]="currentTransform">
        </app-viewer>
      </main>
    </div>
  `,
  styles: [`
    .app-layout {
      display: flex;
      height: 100vh;
      width: 100vw;
      background: #000;
    }
    .viewer-area {
      flex: 1;
      position: relative;
    }
  `]
})
export class AppComponent {
  @ViewChild('viewer') viewer!: Viewer;

  currentDimensions: any = { length: 0, width: 0, height: 0, thickness: 0 };
  currentFold: number = 50;
  currentSchema!: BoxSchema;

  // Branding state
  currentBranding: BrandingStyle = 'none';
  currentUserImage: HTMLImageElement | null = null;
  currentFitMode: 'cover' | 'contain' = 'contain';
  currentTransform: TextureTransform = { x: 0, y: 0, scale: 1, rotation: 0 };

  constructor(
    private geometryService: GeometryEngineService,
    private exportService: ExportService
  ) { }

  onDimensionsChanged(dims: { l: number, w: number, h: number, t: number }) {
    // Calculate schema
    const schema = this.geometryService.calculateBoxDimensions(dims.l, dims.w, dims.h, dims.t);

    this.currentDimensions = schema;
    this.currentSchema = schema;
  }

  onFoldChanged(progress: number) {
    this.currentFold = progress;
  }

  onBrandingChanged(data: { style: BrandingStyle, image: HTMLImageElement | null, fit: 'cover' | 'contain', transform?: TextureTransform }) {
    this.currentBranding = data.style;
    this.currentUserImage = data.image;
    this.currentFitMode = data.fit;
    if (data.transform) {
      this.currentTransform = data.transform;
    }
  }

  onExportSVG() {
    this.exportService.exportSVG(this.currentSchema, 'packaging');
  }

  onExportOBJ() {
    if (this.viewer) {
      this.viewer.exportOBJ();
    }
  }
}
