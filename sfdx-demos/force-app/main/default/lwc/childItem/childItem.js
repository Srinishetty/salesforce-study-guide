import { LightningElement } from 'lwc';

export default class ChildItem extends LightningElement {
    handleNotify() {
        this.dispatchEvent(new CustomEvent('itemnotify', {
            detail: { code: 'SKU-42' },
            bubbles: true,
            composed: true
        }));
    }
}
