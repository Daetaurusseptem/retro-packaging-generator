import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ConsolePresetService } from '../../services/console-preset.service';
import { ConsolePreset, Dimensions, BrandingStyle, TextureTransform } from '../../models/packaging.model';

@Component({
  selector: 'app-control-panel',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <div class="panel-container">
      <h2>Configuration</h2>

      <!-- Preset Selector -->
      <div class="form-group">
        <label>Console Preset</label>
        <select [(ngModel)]="selectedPresetId" (change)="onPresetChange()">
          <option [ngValue]="null">Custom</option>
          <option *ngFor="let preset of presets" [value]="preset.id">{{ preset.name }}</option>
        </select>
      </div>

      <!-- Dimensions -->
      <h3>Dimensions (mm)</h3>
      <div class="grid-2">
        <div class="form-group">
          <label>Length</label>
          <input type="number" [(ngModel)]="dimensions.length" (change)="onDimensionChange()">
        </div>
        <div class="form-group">
          <label>Width</label>
          <input type="number" [(ngModel)]="dimensions.width" (change)="onDimensionChange()">
        </div>
        <div class="form-group">
          <label>Height</label>
          <input type="number" [(ngModel)]="dimensions.height" (change)="onDimensionChange()">
        </div>
        <div class="form-group">
          <label>Thickness</label>
          <input type="number" [(ngModel)]="thickness" (change)="onDimensionChange()">
        </div>
      </div>

      <!-- Branding & Texture -->
      <h3>Design & Branding</h3>
      <div class="form-group">
        <label>Branding Style</label>
        <select [(ngModel)]="brandingStyle" (change)="onBrandingChange()">
          <option value="none">None (Black)</option>
          <option value="nintendo">Nintendo Style</option>
          <option value="playstation">PlayStation Style</option>
          <option value="xbox">Xbox Style</option>
          <option value="sega">Sega Style</option>
          <option value="retro-pixel">Retro Pixel</option>
        </select>
      </div>

      <div class="form-group">
        <label>Upload Artwork</label>
        <input type="file" (change)="onFileSelected($event)" accept="image/*" />
      </div>

      <div class="form-group" *ngIf="userImage">
        <label>Fit Mode</label>
        <div class="toggle-group">
          <button [class.active]="fitMode === 'contain'" (click)="setFitMode('contain')">Contain</button>
          <button [class.active]="fitMode === 'cover'" (click)="setFitMode('cover')">Cover</button>
        </div>
        
        <h4 style="margin: 10px 0 5px; font-size: 0.9em; border-bottom: 1px solid #444;">Texture Editor</h4>
        <!-- Texture Transforms -->
        <div class="form-group">
          <label>Scale: {{ textureTransform.scale.toFixed(1) }}x</label>
          <input type="range" min="0.1" max="3" step="0.1" [(ngModel)]="textureTransform.scale" (input)="onBrandingChange()">
        </div>
        <div class="grid-2">
           <div class="form-group">
             <label>Offset X</label>
             <input type="number" [(ngModel)]="textureTransform.x" (input)="onBrandingChange()">
           </div>
           <div class="form-group">
             <label>Offset Y</label>
             <input type="number" [(ngModel)]="textureTransform.y" (input)="onBrandingChange()">
           </div>
        </div>
      </div>

      <!-- Folding Control -->
      <h3>Folding Simulation</h3>
      <div class="form-group">
        <label>Fold Progress: {{ foldProgress }}%</label>
        <input type="range" min="0" max="100" [(ngModel)]="foldProgress" (input)="onFoldChange()">
      </div>

      <!-- Exports -->
      <h3>Export</h3>
      <div class="button-group">
        <button (click)="onExportSVG()">Export SVG (2D)</button>
        <button (click)="onExportOBJ()">Export OBJ (3D)</button>
      </div>

      <div class="status">
        <small>Clearance: +3mm (Auto)</small>
      </div>
    </div>
  `,
  styles: [`
    .panel-container {
      background: rgba(0, 0, 0, 0.8);
      border-right: 2px solid var(--color-primary);
      height: 100vh;
      padding: 20px;
      width: 330px;
      overflow-y: auto;
      box-sizing: border-box;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .form-group {
      margin-bottom: 15px;
    }
    .button-group {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .toggle-group {
      display: flex;
      gap: 5px;
    }
    .toggle-group button {
      flex: 1;
      font-size: 0.8em;
      padding: 5px;
    }
    .toggle-group button.active {
      background: var(--color-primary);
      color: #000;
    }
    h2, h3 { margin-top: 0; }
  `]
})
export class ControlPanel implements OnInit {
  @Output() dimensionsChanged = new EventEmitter<{ l: number, w: number, h: number, t: number }>();
  @Output() foldChanged = new EventEmitter<number>();
  @Output() exportSVG = new EventEmitter<void>();
  @Output() exportOBJ = new EventEmitter<void>();
  @Output() brandingChanged = new EventEmitter<{
    style: BrandingStyle,
    image: HTMLImageElement | null,
    fit: 'cover' | 'contain',
    transform: TextureTransform
  }>();

  presets: ConsolePreset[] = [];
  selectedPresetId: string | null = 'ps5-original';

  dimensions: Dimensions = { length: 390, width: 260, height: 104 };
  thickness: number = 2;
  foldProgress: number = 50;

  brandingStyle: BrandingStyle = 'playstation'; // Default match preset
  userImage: HTMLImageElement | null = null;
  fitMode: 'cover' | 'contain' = 'contain';

  textureTransform: TextureTransform = { x: 0, y: 0, scale: 1, rotation: 0 };

  constructor(private presetService: ConsolePresetService) { }

  ngOnInit() {
    this.presets = this.presetService.getPresets();
    this.onDimensionChange();
    this.onFoldChange();
    // Fire initial branding
    this.emitBranding();
  }

  onPresetChange() {
    if (this.selectedPresetId) {
      const preset = this.presetService.getPresetById(this.selectedPresetId);
      if (preset) {
        this.dimensions = { ...preset.dimensions };
        if (preset.branding) {
          this.brandingStyle = preset.branding;
        }
        this.onDimensionChange();
        this.emitBranding();
      }
    }
  }

  onDimensionChange() {
    this.dimensionsChanged.emit({
      l: this.dimensions.length,
      w: this.dimensions.width,
      h: this.dimensions.height,
      t: this.thickness
    });
  }

  onFoldChange() {
    this.foldChanged.emit(this.foldProgress);
  }

  onBrandingChange() {
    this.emitBranding();
  }

  setFitMode(mode: 'cover' | 'contain') {
    this.fitMode = mode;
    this.emitBranding();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const img = new Image();
        img.onload = () => {
          this.userImage = img;
          this.textureTransform = { x: 0, y: 0, scale: 1, rotation: 0 };
          this.emitBranding();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  emitBranding() {
    this.brandingChanged.emit({
      style: this.brandingStyle,
      image: this.userImage,
      fit: this.fitMode,
      transform: { ...this.textureTransform }
    });
  }

  onExportSVG() {
    this.exportSVG.emit();
  }

  onExportOBJ() {
    this.exportOBJ.emit();
  }
}
