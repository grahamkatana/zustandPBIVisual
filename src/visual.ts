import "core-js/stable";
import "./../style/visual.less";
import * as React from "react";
import * as ReactDOM from "react-dom/client";
import powerbi from "powerbi-visuals-api";

import IVisual = powerbi.extensibility.visual.IVisual;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;

import { App } from "./App";

export class Visual implements IVisual {
    private target: HTMLElement;
    private reactRoot: HTMLElement;
    private root: ReactDOM.Root | null = null;
    private viewMode: powerbi.ViewMode = powerbi.ViewMode.View;

    constructor(options?: VisualConstructorOptions) {
        console.log('🚀 [Visual] Constructor - Zustand Power BI Visual initialized');
        if (!options || !options.element) {
            console.error('❌ [Visual] Invalid constructor options');
            throw new Error('Visual constructor requires valid options with element');
        }
        this.target = options.element;

        // Create React root element
        this.reactRoot = document.createElement('div');
        this.reactRoot.id = 'zustand-pbi-root';
        this.reactRoot.style.width = '100%';
        this.reactRoot.style.height = '100%';
        this.target.appendChild(this.reactRoot);

        // Create React 18 root
        this.root = ReactDOM.createRoot(this.reactRoot);

        console.log('✅ [Visual] React root created and mounted');
    }

    public update(options: VisualUpdateOptions): void {
        console.log('🔄 [Visual] Update called with options:', {
            type: options.type,
            dataViews: options.dataViews?.length || 0,
            viewport: options.viewport,
            // this.viewMode: options.viewMode
        });
        console.log('🔍 [Visual] Current view mode:', options.viewMode);

        const dataView = options.dataViews && options.dataViews[0] ? options.dataViews[0] : null;

        // Create React app with data and viewport
        const appElement = React.createElement(App, {
            data: dataView,
            viewport: options.viewport
        });

        console.log('🎨 [Visual] Rendering React app');

        // Use React 18 render method
        if (this.root) {
            this.root.render(appElement);
        }
    }

    public destroy(): void {
        console.log('🧹 [Visual] Destroy called - cleaning up');
        if (this.root) {
            this.root.unmount();
            this.root = null;
        }
    }
}