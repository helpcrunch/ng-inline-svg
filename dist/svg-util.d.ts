import { Renderer2 } from '@angular/core';
/**
 * Checks whether a given URL is for an SVG symbol.
 *
 * @param url URL of SVG to load.
 */
export declare function isUrlSymbol(url: string): boolean;
/**
 * Checks whether SVGs are supported.
 */
export declare function isSvgSupported(): boolean;
/**
 * Extracts the symbol from the given SVG into its own SVG element, using
 * a `<use>` tag.
 *
 * @param svg The SVG to get the symbol from.
 * @param symbolId The ID of the symbol.
 */
export declare function createSymbolSvg(renderer: Renderer2, svg: SVGElement, symbolId: string): SVGElement;
/**
 * Removes attributes from an element.
 *
 * @param element Element with attributes.
 * @param attrs Names of attributes to remove.
 */
export declare function removeAttributes(element: Element, attrs: Array<string>): void;
/**
 * Sets attributes on an element.
 *
 * @param element Element to set attributes on.
 * @param attrs Attribute key/values.
 */
export declare function setAttributes(element: Element, attrs: {
    [key: string]: any;
}): void;
