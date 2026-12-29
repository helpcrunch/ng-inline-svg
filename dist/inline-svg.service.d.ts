import { RendererFactory2 } from '@angular/core';
import { InlineSVGDirective } from './inline-svg.directive';
import * as i0 from "@angular/core";
export declare class InlineSVGService {
    private _renderer;
    private _ranScripts;
    constructor(rendererFactory: RendererFactory2);
    insertEl(dir: InlineSVGDirective, parentEl: HTMLElement, content: HTMLElement | SVGElement, replaceContents: boolean, prepend: boolean): void;
    /**
     * Executes scripts from within the SVG.
     * Based off of code from https://github.com/iconic/SVGInjector
     *
     * @param svg SVG with scripts to evaluate.
     * @param url URL from which the SVG was loaded from.
     * @param evalMode Evaluation mode. Can be one of "always", "once", or "none".
     */
    evalScripts(svg: SVGElement, url: string, evalMode: string): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<InlineSVGService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<InlineSVGService>;
}
