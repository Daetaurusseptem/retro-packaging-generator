import { Injectable, ElementRef, OnDestroy, NgZone } from '@angular/core';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { TextureGeneratorService } from './texture-generator.service';
import { BrandingStyle, TextureTransform } from '../models/packaging.model';
import { saveAs } from 'file-saver';

@Injectable({
    providedIn: 'root'
})
export class SceneService implements OnDestroy {
    private canvas!: HTMLCanvasElement;
    private renderer!: THREE.WebGLRenderer;
    private camera!: THREE.PerspectiveCamera;
    private scene!: THREE.Scene;
    private controls!: OrbitControls;
    private frameId: number = 0;

    constructor(
        private ngZone: NgZone,
        private textureGen: TextureGeneratorService
    ) { }

    initialize(canvas: HTMLCanvasElement): void {
        this.canvas = canvas;

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);

        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);

        // Camera
        this.camera = new THREE.PerspectiveCamera(
            45, this.canvas.clientWidth / this.canvas.clientHeight, 0.1, 1000
        );
        this.camera.position.set(0, 400, 600); // Zoomed out view
        this.camera.lookAt(0, 0, 0);

        // Controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(200, 500, 300);
        this.scene.add(directionalLight);

        // Grid Helper
        const gridHelper = new THREE.GridHelper(1000, 50, 0x004400, 0x002200);
        gridHelper.name = 'GridHelper';
        this.scene.add(gridHelper);

        // Axes Helper
        const axesHelper = new THREE.AxesHelper(50);
        axesHelper.name = 'AxesHelper';
        this.scene.add(axesHelper);

        // Animation Loop
        this.animate();
    }

    private animate(): void {
        this.ngZone.runOutsideAngular(() => {
            const renderLoop = () => {
                this.frameId = requestAnimationFrame(renderLoop);
                this.controls.update();
                this.renderer.render(this.scene, this.camera);
            };
            renderLoop();
        });
    }

    resize(width: number, height: number): void {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    addToScene(object: THREE.Object3D): void {
        this.scene.add(object);
    }

    removeFromScene(object: THREE.Object3D): void {
        this.scene.remove(object);
    }

    clearScene(): void {
        const objectsToRemove: THREE.Object3D[] = [];
        this.scene.traverse((child) => {
            // Remove Meshes, Lines, and Groups that are part of the box
            // We can identify them by explicit names or just remove everything that isn't a permanent helper/light
            const keepList = ['GridHelper', 'AxesHelper', 'AmbientLight', 'DirectionalLight'];
            // Lights often don't have names unless set.
            // Better strategy: Remove specific named groups or types.

            // Should we rely on names?
            const isHelper = child.name === 'GridHelper' || child.name === 'AxesHelper';
            const isLight = (child as any).isLight;
            const isCamera = (child as any).isCamera;

            // If it's not a helper, light, or camera, and it's a direct child of scene (or deep child?)
            // If we remove the root "Base" group, all children go with it.

            // Let's target the known root group "Base" if we can, or just everything else.
            // Our createPanel logic adds "Base" to scene.

            if (!isHelper && !isLight && !isCamera && child.parent === this.scene) {
                objectsToRemove.push(child);
            }
        });

        objectsToRemove.forEach(obj => this.scene.remove(obj));
    }

    updateBox(schema: any, foldProgress: number, branding: BrandingStyle = 'none', userImage: HTMLImageElement | null = null, fitMode: 'cover' | 'contain' = 'contain', transform: TextureTransform | null = null): void {
        // Clear only meshes
        this.clearScene();

        // Ensure helpers are present
        if (!this.scene.getObjectByName('GridHelper')) {
            const gridHelper = new THREE.GridHelper(1000, 50, 0x004400, 0x002200);
            gridHelper.name = 'GridHelper';
            this.scene.add(gridHelper);
        }
        if (!this.scene.getObjectByName('AxesHelper')) {
            const axesHelper = new THREE.AxesHelper(50);
            axesHelper.name = 'AxesHelper';
            this.scene.add(axesHelper);
        }

        if (!schema || !schema.dimensions) return;

        // Materials
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x33ff00 });
        const { panels } = schema;

        // Helper
        const createPanel = (w: number, h: number, name: string) => {
            const group = new THREE.Group();
            group.name = name;

            // Texture for this panel
            // Scale up for resolution (e.g. 10px per mm)
            const texW = Math.ceil(w * 4);
            const texH = Math.ceil(h * 4);
            const texture = this.textureGen.generateTexture(branding, userImage, fitMode, transform, texW, texH);

            const meshMaterial = new THREE.MeshStandardMaterial({
                map: texture,
                roughness: 0.7,
                metalness: 0.1,
                polygonOffset: true,
                polygonOffsetFactor: 1,
                polygonOffsetUnits: 1,
                side: THREE.DoubleSide
            });

            const geom = new THREE.PlaneGeometry(w, h);
            const mesh = new THREE.Mesh(geom, meshMaterial);
            const edges = new THREE.EdgesGeometry(geom);
            const line = new THREE.LineSegments(edges, lineMaterial);

            group.add(mesh);
            group.add(line);
            return { group, mesh, line };
        };

        const foldRad = (deg: number) => THREE.MathUtils.degToRad(deg * (foldProgress / 100));

        // --- Build Hierarchy ---

        // 1. Base (W x L)
        const base = createPanel(panels.base.width, panels.base.height, 'Base');
        base.group.rotation.x = -Math.PI / 2;
        this.scene.add(base.group);

        // 2. Front (W x H)
        const front = createPanel(panels.front.width, panels.front.height, 'Front');
        front.group.position.set(0, -panels.base.height / 2, 0);
        front.group.rotation.x = foldRad(90);
        front.mesh.position.y = panels.front.height / 2;
        front.line.position.y = panels.front.height / 2;
        base.group.add(front.group);

        // 3. Back (W x H)
        const back = createPanel(panels.back.width, panels.back.height, 'Back');
        back.group.position.set(0, panels.base.height / 2, 0);
        back.group.rotation.x = foldRad(90); // Inverted to wrap UP/IN
        back.mesh.position.y = panels.back.height / 2;
        back.line.position.y = panels.back.height / 2;
        base.group.add(back.group);

        // 4. Lid (W x L)
        const lid = createPanel(panels.lid.width, panels.lid.height, 'Lid');
        lid.group.position.set(0, panels.back.height, 0);
        lid.group.rotation.x = foldRad(90); // Inverted to wrap Forward
        lid.mesh.position.y = panels.lid.height / 2;
        lid.line.position.y = panels.lid.height / 2;
        back.group.add(lid.group);

        // 5. Tuck (W x TuckH)
        const tuck = createPanel(panels.tuck.width, panels.tuck.height, 'Tuck');
        tuck.group.position.set(0, panels.lid.height, 0);
        tuck.group.rotation.x = foldRad(90); // Inverted to tuck IN
        tuck.mesh.position.y = panels.tuck.height / 2;
        tuck.line.position.y = panels.tuck.height / 2;
        lid.group.add(tuck.group);

        // 6. Left (H_box x L_box)
        const left = createPanel(panels.left.height, panels.base.height, 'Left');
        left.group.position.set(-panels.base.width / 2, 0, 0);
        left.group.rotation.y = foldRad(90);
        left.mesh.position.x = -panels.left.height / 2;
        left.line.position.x = -panels.left.height / 2;
        base.group.add(left.group);

        // 7. Right (H_box x L_box)
        const right = createPanel(panels.right.height, panels.base.height, 'Right');
        right.group.position.set(panels.base.width / 2, 0, 0);
        right.group.rotation.y = foldRad(-90);
        right.mesh.position.x = panels.right.height / 2;
        right.line.position.x = panels.right.height / 2;
        base.group.add(right.group);
    }

    exportOBJ(): void {
        const exporter = new OBJExporter();
        // Export only meshes, not helpers
        const groupToExport = new THREE.Group();
        this.scene.traverse((child) => {
            if ((child as THREE.Mesh).isMesh && child.name !== 'GridHelper' && child.name !== 'AxesHelper') {
                groupToExport.add(child.clone());
            }
        });

        const result = exporter.parse(groupToExport);
        const blob = new Blob([result], { type: 'text/plain' });
        saveAs(blob, `packaging-model.obj`);
    }

    ngOnDestroy(): void {
        if (this.frameId) {
            cancelAnimationFrame(this.frameId);
        }
        if (this.renderer) {
            this.renderer.dispose();
        }
    }
}
