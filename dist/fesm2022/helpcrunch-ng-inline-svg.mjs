import * as i0 from '@angular/core';
import { Injectable, Input, ChangeDetectionStrategy, Component, Optional, Inject, EventEmitter, PLATFORM_ID, Output, Directive, NgModule } from '@angular/core';
import * as i1 from '@angular/common';
import { APP_BASE_HREF, isPlatformServer, isPlatformBrowser } from '@angular/common';
import * as i3 from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { tap, catchError, share, map } from 'rxjs/operators';

class InlineSVGService {
    _renderer;
    _ranScripts = {};
    constructor(rendererFactory) {
        this._renderer = rendererFactory.createRenderer(null, null);
    }
    insertEl(dir, parentEl, content, replaceContents, prepend) {
        if (replaceContents && !prepend) {
            const parentNode = dir._prevSVG && dir._prevSVG.parentNode;
            if (parentNode) {
                this._renderer.removeChild(parentNode, dir._prevSVG);
            }
            parentEl.innerHTML = '';
        }
        if (prepend) {
            this._renderer.insertBefore(parentEl, content, parentEl.firstChild);
        }
        else {
            this._renderer.appendChild(parentEl, content);
        }
        if (content.nodeName === 'svg') {
            dir._prevSVG = content;
        }
    }
    /**
     * Executes scripts from within the SVG.
     * Based off of code from https://github.com/iconic/SVGInjector
     *
     * @param svg SVG with scripts to evaluate.
     * @param url URL from which the SVG was loaded from.
     * @param evalMode Evaluation mode. Can be one of "always", "once", or "none".
     */
    evalScripts(svg, url, evalMode) {
        const scripts = svg.querySelectorAll('script');
        const scriptsToEval = [];
        // Fetch scripts from SVG
        for (let i = 0; i < scripts.length; i++) {
            const scriptType = scripts[i].getAttribute('type');
            if (!scriptType || scriptType === 'application/ecmascript' || scriptType === 'application/javascript') {
                const script = scripts[i].innerText || scripts[i].textContent;
                scriptsToEval.push(script);
                this._renderer.removeChild(scripts[i].parentNode, scripts[i]);
            }
        }
        // Run scripts in closure as needed
        if (scriptsToEval.length > 0 && (evalMode === "always" /* SVGScriptEvalMode.ALWAYS */ ||
            (evalMode === "once" /* SVGScriptEvalMode.ONCE */ && !this._ranScripts[url]))) {
            for (let i = 0; i < scriptsToEval.length; i++) {
                new Function(scriptsToEval[i])(window);
            }
            this._ranScripts[url] = true;
        }
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGService, deps: [{ token: i0.RendererFactory2 }], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGService, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGService, decorators: [{
            type: Injectable,
            args: [{
                    providedIn: 'root'
                }]
        }], ctorParameters: () => [{ type: i0.RendererFactory2 }] });

class InlineSVGComponent {
    _inlineSVGService;
    context;
    content;
    replaceContents;
    prepend;
    /** @internal */
    _el;
    constructor(_inlineSVGService, el) {
        this._inlineSVGService = _inlineSVGService;
        this._el = el;
    }
    ngAfterViewInit() {
        this._updateContent();
    }
    ngOnChanges(changes) {
        if (changes['content']) {
            this._updateContent();
        }
    }
    _updateContent() {
        this._inlineSVGService.insertEl(this.context, this._el.nativeElement, this.content, this.replaceContents, this.prepend);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGComponent, deps: [{ token: InlineSVGService }, { token: i0.ElementRef }], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "19.2.25", type: InlineSVGComponent, isStandalone: false, selector: "inline-svg", inputs: { context: "context", content: "content", replaceContents: "replaceContents", prepend: "prepend" }, usesOnChanges: true, ngImport: i0, template: '', isInline: true, changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGComponent, decorators: [{
            type: Component,
            args: [{
                    standalone: false,
                    selector: 'inline-svg',
                    template: '',
                    changeDetection: ChangeDetectionStrategy.OnPush
                }]
        }], ctorParameters: () => [{ type: InlineSVGService }, { type: i0.ElementRef }], propDecorators: { context: [{
                type: Input
            }], content: [{
                type: Input
            }], replaceContents: [{
                type: Input
            }], prepend: [{
                type: Input
            }] } });

class InlineSVGConfig {
    baseUrl;
    clientOnly;
    bypassHttpClientInterceptorChain;
}

class SVGCacheService {
    _appBase;
    _location;
    _config;
    static _cache;
    static _inProgressReqs;
    _baseUrl;
    _http;
    _renderer;
    constructor(_appBase, _location, _config, httpClient, httpBackend, rendererFactory) {
        this._appBase = _appBase;
        this._location = _location;
        this._config = _config;
        this._http = _config && !_config.bypassHttpClientInterceptorChain
            ? httpClient
            : new HttpClient(httpBackend);
        this._renderer = rendererFactory.createRenderer(null, null);
        this.setBaseUrl();
        if (!SVGCacheService._cache) {
            SVGCacheService._cache = new Map();
        }
        if (!SVGCacheService._inProgressReqs) {
            SVGCacheService._inProgressReqs = new Map();
        }
    }
    getSVG(url, resolveSVGUrl, cache = true) {
        const svgUrl = (resolveSVGUrl
            ? this.getAbsoluteUrl(url)
            : url).replace(/#.+$/, '');
        // Return cached copy if it exists
        if (cache && SVGCacheService._cache.has(svgUrl)) {
            return of(this._cloneSVG(SVGCacheService._cache.get(svgUrl)));
        }
        // Return existing fetch observable
        if (SVGCacheService._inProgressReqs.has(svgUrl)) {
            return SVGCacheService._inProgressReqs.get(svgUrl);
        }
        // Otherwise, make the HTTP call to fetch
        const req = this._http.get(svgUrl, { responseType: 'text' })
            .pipe(tap(() => {
            SVGCacheService._inProgressReqs.delete(svgUrl);
        }), catchError((error) => {
            SVGCacheService._inProgressReqs.delete(svgUrl);
            return throwError(error.message);
        }), share(), map((svgText) => {
            const svgEl = this._svgElementFromString(svgText);
            SVGCacheService._cache.set(svgUrl, svgEl);
            return this._cloneSVG(svgEl);
        }));
        SVGCacheService._inProgressReqs.set(svgUrl, req);
        return req;
    }
    setBaseUrl() {
        if (this._config) {
            this._baseUrl = this._config.baseUrl;
        }
        else if (this._appBase !== null) {
            this._baseUrl = this._appBase;
        }
        else if (this._location !== null) {
            this._baseUrl = this._location.getBaseHrefFromDOM();
        }
    }
    getAbsoluteUrl(url) {
        // Prepend user-configured base if present and URL doesn't seem to have its own
        if (this._baseUrl && !/^https?:\/\//i.test(url)) {
            url = this._baseUrl + url;
            // Convert leading "//" to "/" to prevent a malformed URL
            // See https://github.com/arkon/ng-inline-svg/issues/50
            if (url.indexOf('//') === 0) {
                url = url.substring(1);
            }
        }
        const base = this._renderer.createElement('BASE');
        base.href = url;
        return base.href;
    }
    _svgElementFromString(str) {
        const div = this._renderer.createElement('DIV');
        div.innerHTML = str;
        const svg = div.querySelector('svg');
        if (!svg) {
            throw new Error('No SVG found in loaded contents');
        }
        return svg;
    }
    _cloneSVG(svg) {
        return svg.cloneNode(true);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: SVGCacheService, deps: [{ token: APP_BASE_HREF, optional: true }, { token: i1.PlatformLocation, optional: true }, { token: InlineSVGConfig, optional: true }, { token: i3.HttpClient }, { token: i3.HttpBackend }, { token: i0.RendererFactory2 }], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: SVGCacheService, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: SVGCacheService, decorators: [{
            type: Injectable,
            args: [{
                    providedIn: 'root'
                }]
        }], ctorParameters: () => [{ type: undefined, decorators: [{
                    type: Optional
                }, {
                    type: Inject,
                    args: [APP_BASE_HREF]
                }] }, { type: i1.PlatformLocation, decorators: [{
                    type: Optional
                }] }, { type: InlineSVGConfig, decorators: [{
                    type: Optional
                }] }, { type: i3.HttpClient }, { type: i3.HttpBackend }, { type: i0.RendererFactory2 }] });

/**
 * Checks whether a given URL is for an SVG symbol.
 *
 * @param url URL of SVG to load.
 */
function isUrlSymbol(url) {
    return url.charAt(0) === '#' || url.indexOf('.svg#') > -1;
}
/**
 * Checks whether SVGs are supported.
 */
function isSvgSupported() {
    return typeof SVGRect !== 'undefined';
}
/**
 * Extracts the symbol from the given SVG into its own SVG element, using
 * a `<use>` tag.
 *
 * @param svg The SVG to get the symbol from.
 * @param symbolId The ID of the symbol.
 */
function createSymbolSvg(renderer, svg, symbolId) {
    const symbol = svg.querySelector(`[id="${symbolId}"]`);
    if (!symbol) {
        throw new Error(`Symbol "${symbolId}" not found`);
    }
    const elSvg = renderer.createElement('svg', 'svg');
    renderer.appendChild(elSvg, symbol);
    const elSvgUse = renderer.createElement('use', 'svg');
    renderer.setAttribute(elSvgUse, 'href', `#${symbolId}`, 'xlink');
    renderer.appendChild(elSvg, elSvgUse);
    return elSvg;
}
/**
 * Removes attributes from an element.
 *
 * @param element Element with attributes.
 * @param attrs Names of attributes to remove.
 */
function removeAttributes(element, attrs) {
    for (let i = 0; i < attrs.length; i++) {
        const elAttr = element.getAttribute(attrs[i]);
        if (elAttr) {
            element.removeAttribute(attrs[i]);
        }
    }
    // Child nodes
    const innerEls = element.getElementsByTagName('*');
    for (let i = 0; i < innerEls.length; i++) {
        removeAttributes(innerEls[i], attrs);
    }
}
/**
 * Sets attributes on an element.
 *
 * @param element Element to set attributes on.
 * @param attrs Attribute key/values.
 */
function setAttributes(element, attrs) {
    for (const attr in attrs) {
        element.setAttribute(attr, attrs[attr]);
    }
}

class InlineSVGDirective {
    _el;
    _viewContainerRef;
    _svgCache;
    _renderer;
    _inlineSVGService;
    _config;
    platformId;
    inlineSVG;
    resolveSVGUrl = true;
    replaceContents = true;
    prepend = false;
    injectComponent = false;
    cacheSVG = true;
    setSVGAttributes;
    removeSVGAttributes;
    forceEvalStyles = false;
    evalScripts = "always" /* SVGScriptEvalMode.ALWAYS */;
    fallbackImgUrl;
    fallbackSVG;
    onSVGLoaded;
    onSVGInserted = new EventEmitter();
    onSVGFailed = new EventEmitter();
    /** @internal */
    _prevSVG;
    _supportsSVG;
    _prevUrl;
    _svgComp;
    _subscription;
    constructor(_el, _viewContainerRef, _svgCache, _renderer, _inlineSVGService, _config, platformId) {
        this._el = _el;
        this._viewContainerRef = _viewContainerRef;
        this._svgCache = _svgCache;
        this._renderer = _renderer;
        this._inlineSVGService = _inlineSVGService;
        this._config = _config;
        this.platformId = platformId;
        this._supportsSVG = isSvgSupported();
        // Check if the browser supports embed SVGs
        if (!isPlatformServer(this.platformId) && !this._supportsSVG) {
            this._fail('Embed SVG are not supported by this browser');
        }
    }
    ngOnInit() {
        if (!this._isValidPlatform() || this._isSSRDisabled()) {
            return;
        }
        this._insertSVG();
    }
    ngOnChanges(changes) {
        if (!this._isValidPlatform() || this._isSSRDisabled()) {
            return;
        }
        const setSVGAttributesChanged = Boolean(changes['setSVGAttributes']);
        if (changes['inlineSVG'] || setSVGAttributesChanged) {
            this._insertSVG(setSVGAttributesChanged);
        }
    }
    ngOnDestroy() {
        if (this._subscription) {
            this._subscription.unsubscribe();
        }
    }
    _insertSVG(force = false) {
        if (!isPlatformServer(this.platformId) && !this._supportsSVG) {
            return;
        }
        // Check if a URL was actually passed into the directive
        if (!this.inlineSVG) {
            this._fail('No URL passed to [inlineSVG]');
            return;
        }
        // Short circuit if SVG URL hasn't changed
        if (!force && this.inlineSVG === this._prevUrl) {
            return;
        }
        this._prevUrl = this.inlineSVG;
        this._subscription = this._svgCache.getSVG(this.inlineSVG, this.resolveSVGUrl, this.cacheSVG)
            .subscribe((svg) => {
            if (isUrlSymbol(this.inlineSVG)) {
                const symbolId = this.inlineSVG.split('#')[1];
                svg = createSymbolSvg(this._renderer, svg, symbolId);
            }
            this._processSvg(svg);
        }, (err) => {
            this._fail(err);
        });
    }
    /**
     * The actual processing (manipulation, lifecycle, etc.) and displaying of the
     * SVG.
     *
     * @param svg The SVG to display within the directive element.
     */
    _processSvg(svg) {
        if (!svg) {
            return;
        }
        if (this.removeSVGAttributes && isPlatformBrowser(this.platformId)) {
            removeAttributes(svg, this.removeSVGAttributes);
        }
        if (this.setSVGAttributes) {
            setAttributes(svg, this.setSVGAttributes);
        }
        if (this.onSVGLoaded) {
            svg = this.onSVGLoaded(svg, this._el.nativeElement);
        }
        this._insertEl(svg);
        if (isPlatformBrowser(this.platformId)) {
            this._inlineSVGService.evalScripts(svg, this.inlineSVG, this.evalScripts);
        }
        // Force evaluation of <style> tags since IE doesn't do it.
        // See https://github.com/arkon/ng-inline-svg/issues/17
        if (this.forceEvalStyles) {
            const styleTags = svg.querySelectorAll('style');
            Array.from(styleTags).forEach(tag => tag.textContent += '');
        }
        this.onSVGInserted.emit(svg);
    }
    /**
     * Handles the insertion of the directive contents, which could be an SVG
     * element or a component.
     *
     * @param el The element to put within the directive.
     */
    _insertEl(el) {
        if (this.injectComponent) {
            if (!this._svgComp) {
                this._svgComp = this._viewContainerRef.createComponent(InlineSVGComponent);
            }
            this._svgComp.instance.context = this;
            this._svgComp.instance.replaceContents = this.replaceContents;
            this._svgComp.instance.prepend = this.prepend;
            this._svgComp.instance.content = el;
            // Force element to be inside the directive element inside of adjacent
            this._renderer.appendChild(this._el.nativeElement, this._svgComp.injector.get(InlineSVGComponent)._el.nativeElement);
        }
        else {
            this._inlineSVGService.insertEl(this, this._el.nativeElement, el, this.replaceContents, this.prepend);
        }
    }
    _fail(msg) {
        this.onSVGFailed.emit(msg);
        // Insert fallback image, if specified
        if (this.fallbackImgUrl) {
            const elImg = this._renderer.createElement('IMG');
            this._renderer.setAttribute(elImg, 'src', this.fallbackImgUrl);
            this._insertEl(elImg);
        }
        else if (this.fallbackSVG && this.fallbackSVG !== this.inlineSVG) {
            this.inlineSVG = this.fallbackSVG;
            this._insertSVG();
        }
    }
    _isValidPlatform() {
        return isPlatformServer(this.platformId) || isPlatformBrowser(this.platformId);
    }
    _isSSRDisabled() {
        return isPlatformServer(this.platformId) && this._config && this._config.clientOnly;
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGDirective, deps: [{ token: i0.ElementRef }, { token: i0.ViewContainerRef }, { token: SVGCacheService }, { token: i0.Renderer2 }, { token: InlineSVGService }, { token: InlineSVGConfig, optional: true }, { token: PLATFORM_ID }], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "19.2.25", type: InlineSVGDirective, isStandalone: false, selector: "[inlineSVG]", inputs: { inlineSVG: "inlineSVG", resolveSVGUrl: "resolveSVGUrl", replaceContents: "replaceContents", prepend: "prepend", injectComponent: "injectComponent", cacheSVG: "cacheSVG", setSVGAttributes: "setSVGAttributes", removeSVGAttributes: "removeSVGAttributes", forceEvalStyles: "forceEvalStyles", evalScripts: "evalScripts", fallbackImgUrl: "fallbackImgUrl", fallbackSVG: "fallbackSVG", onSVGLoaded: "onSVGLoaded" }, outputs: { onSVGInserted: "onSVGInserted", onSVGFailed: "onSVGFailed" }, providers: [SVGCacheService], usesOnChanges: true, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGDirective, decorators: [{
            type: Directive,
            args: [{
                    standalone: false,
                    selector: '[inlineSVG]',
                    providers: [SVGCacheService]
                }]
        }], ctorParameters: () => [{ type: i0.ElementRef }, { type: i0.ViewContainerRef }, { type: SVGCacheService }, { type: i0.Renderer2 }, { type: InlineSVGService }, { type: InlineSVGConfig, decorators: [{
                    type: Optional
                }] }, { type: Object, decorators: [{
                    type: Inject,
                    args: [PLATFORM_ID]
                }] }], propDecorators: { inlineSVG: [{
                type: Input
            }], resolveSVGUrl: [{
                type: Input
            }], replaceContents: [{
                type: Input
            }], prepend: [{
                type: Input
            }], injectComponent: [{
                type: Input
            }], cacheSVG: [{
                type: Input
            }], setSVGAttributes: [{
                type: Input
            }], removeSVGAttributes: [{
                type: Input
            }], forceEvalStyles: [{
                type: Input
            }], evalScripts: [{
                type: Input
            }], fallbackImgUrl: [{
                type: Input
            }], fallbackSVG: [{
                type: Input
            }], onSVGLoaded: [{
                type: Input
            }], onSVGInserted: [{
                type: Output
            }], onSVGFailed: [{
                type: Output
            }] } });

class InlineSVGModule {
    static forRoot(config) {
        return {
            ngModule: InlineSVGModule,
            providers: [
                { provide: InlineSVGConfig, useValue: config }
            ]
        };
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGModule, deps: [], target: i0.ɵɵFactoryTarget.NgModule });
    static ɵmod = i0.ɵɵngDeclareNgModule({ minVersion: "14.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGModule, declarations: [InlineSVGDirective, InlineSVGComponent], exports: [InlineSVGDirective] });
    static ɵinj = i0.ɵɵngDeclareInjector({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGModule });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "19.2.25", ngImport: i0, type: InlineSVGModule, decorators: [{
            type: NgModule,
            args: [{
                    declarations: [InlineSVGDirective, InlineSVGComponent],
                    exports: [InlineSVGDirective]
                }]
        }] });

/**
 * Generated bundle index. Do not edit.
 */

export { InlineSVGComponent, InlineSVGConfig, InlineSVGDirective, InlineSVGModule, SVGCacheService };
//# sourceMappingURL=helpcrunch-ng-inline-svg.mjs.map
