import { AfterViewInit, ElementRef, OnChanges, SimpleChanges } from '@angular/core';
import { InlineSVGDirective } from './inline-svg.directive';
import { InlineSVGService } from './inline-svg.service';
import * as i0 from "@angular/core";
export declare class InlineSVGComponent implements AfterViewInit, OnChanges {
    private _inlineSVGService;
    context: InlineSVGDirective;
    content: HTMLElement | SVGElement;
    replaceContents: boolean;
    prepend: boolean;
    /** @internal */
    _el: ElementRef;
    constructor(_inlineSVGService: InlineSVGService, el: ElementRef);
    ngAfterViewInit(): void;
    ngOnChanges(changes: SimpleChanges): void;
    private _updateContent;
    static ɵfac: i0.ɵɵFactoryDeclaration<InlineSVGComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<InlineSVGComponent, "inline-svg", never, { "context": { "alias": "context"; "required": false; }; "content": { "alias": "content"; "required": false; }; "replaceContents": { "alias": "replaceContents"; "required": false; }; "prepend": { "alias": "prepend"; "required": false; }; }, {}, never, never, false, never>;
}
