import { ElementRef, EventEmitter, OnChanges, OnDestroy, OnInit, Renderer2, SimpleChanges, ViewContainerRef } from '@angular/core';
import { SVGCacheService } from './svg-cache.service';
import { InlineSVGService } from './inline-svg.service';
import { SVGScriptEvalMode, InlineSVGConfig } from './inline-svg.config';
import * as i0 from "@angular/core";
export declare class InlineSVGDirective implements OnInit, OnChanges, OnDestroy {
    private _el;
    private _viewContainerRef;
    private _svgCache;
    private _renderer;
    private _inlineSVGService;
    private _config;
    private platformId;
    inlineSVG: string;
    resolveSVGUrl: boolean;
    replaceContents: boolean;
    prepend: boolean;
    injectComponent: boolean;
    cacheSVG: boolean;
    setSVGAttributes: {
        [key: string]: any;
    };
    removeSVGAttributes: Array<string>;
    forceEvalStyles: boolean;
    evalScripts: SVGScriptEvalMode;
    fallbackImgUrl: string;
    fallbackSVG: string;
    onSVGLoaded: (svg: SVGElement, parent: Element | null) => SVGElement;
    onSVGInserted: EventEmitter<SVGElement>;
    onSVGFailed: EventEmitter<any>;
    /** @internal */
    _prevSVG: SVGElement;
    private _supportsSVG;
    private _prevUrl;
    private _svgComp;
    private _subscription;
    constructor(_el: ElementRef, _viewContainerRef: ViewContainerRef, _svgCache: SVGCacheService, _renderer: Renderer2, _inlineSVGService: InlineSVGService, _config: InlineSVGConfig, platformId: Object);
    ngOnInit(): void;
    ngOnChanges(changes: SimpleChanges): void;
    ngOnDestroy(): void;
    private _insertSVG;
    /**
     * The actual processing (manipulation, lifecycle, etc.) and displaying of the
     * SVG.
     *
     * @param svg The SVG to display within the directive element.
     */
    private _processSvg;
    /**
     * Handles the insertion of the directive contents, which could be an SVG
     * element or a component.
     *
     * @param el The element to put within the directive.
     */
    private _insertEl;
    private _fail;
    private _isValidPlatform;
    private _isSSRDisabled;
    static ɵfac: i0.ɵɵFactoryDeclaration<InlineSVGDirective, [null, null, null, null, null, { optional: true; }, null]>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<InlineSVGDirective, "[inlineSVG]", never, { "inlineSVG": { "alias": "inlineSVG"; "required": false; }; "resolveSVGUrl": { "alias": "resolveSVGUrl"; "required": false; }; "replaceContents": { "alias": "replaceContents"; "required": false; }; "prepend": { "alias": "prepend"; "required": false; }; "injectComponent": { "alias": "injectComponent"; "required": false; }; "cacheSVG": { "alias": "cacheSVG"; "required": false; }; "setSVGAttributes": { "alias": "setSVGAttributes"; "required": false; }; "removeSVGAttributes": { "alias": "removeSVGAttributes"; "required": false; }; "forceEvalStyles": { "alias": "forceEvalStyles"; "required": false; }; "evalScripts": { "alias": "evalScripts"; "required": false; }; "fallbackImgUrl": { "alias": "fallbackImgUrl"; "required": false; }; "fallbackSVG": { "alias": "fallbackSVG"; "required": false; }; "onSVGLoaded": { "alias": "onSVGLoaded"; "required": false; }; }, { "onSVGInserted": "onSVGInserted"; "onSVGFailed": "onSVGFailed"; }, never, never, false, never>;
}
