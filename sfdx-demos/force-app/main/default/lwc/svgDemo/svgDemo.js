import { LightningElement } from 'lwc';
import BRAND_LOGO from '@salesforce/resourceUrl/companyLogoSvg';

export default class SvgDemo extends LightningElement {
    brandLogoUrl = BRAND_LOGO;
    isAlt = false;

    get dotColor() {
        return this.isAlt ? '#0f766e' : '#0176d3';
    }

    toggleColor() {
        this.isAlt = !this.isAlt;
    }
}
