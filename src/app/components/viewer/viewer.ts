import { Component, ElementRef, ViewChild, AfterViewInit, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SceneService } from '../../services/scene.service';
import { BrandingStyle, TextureTransform } from '../../models/packaging.model';

@Component({
  selector: 'app-viewer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="viewer-container">
      <canvas #rendererCanvas id="renderCanvas"></canvas>
      <div class="controls-overlay">
         <button (click)="toggleTechnicalMode()">Technical View (Wireframe)</button>
      </div>
    </div>
  `,
  styles: [`
    .viewer-container {
      width: 100%;
      height: 100%;
      position: relative;
    }
    canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .controls-overlay {
      position: absolute;
      bottom: 20px;
      right: 20px;
    }
  `]
})
export class Viewer implements AfterViewInit, OnChanges {
  @ViewChild('rendererCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @Input() dimensions: any;
  @Input() foldProgress: number = 0;

  // Branding Inputs
  @Input() brandingStyle: BrandingStyle = 'none';
  @Input() userImage: HTMLImageElement | null = null;
  @Input() fitMode: 'cover' | 'contain' = 'contain';
  @Input() textureTransform: TextureTransform | null = null;

  constructor(private sceneService: SceneService) { }

  ngAfterViewInit() {
    if (this.canvasRef) {
      this.sceneService.initialize(this.canvasRef.nativeElement);
      this.updateScene();
    }
  }

  ngOnChanges() {
    this.updateScene();
  }

  toggleTechnicalMode() {
    // TODO: Implement toggle in scene service
    console.log('Technical mode toggled');
  }

  exportOBJ() {
    this.sceneService.exportOBJ();
  }

  private updateScene() {
    if (this.dimensions) {
      this.sceneService.updateBox(
        this.dimensions,
        this.foldProgress,
        this.brandingStyle,
        this.userImage,
        this.fitMode,
        this.textureTransform
      );
    }
  }
}
