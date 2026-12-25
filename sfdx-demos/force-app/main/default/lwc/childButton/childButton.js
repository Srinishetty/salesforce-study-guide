import { LightningElement, api } from 'lwc';

export default class ChildButton extends LightningElement {
    @api accountName = 'Acme Corp';

    get label() {
        return `Select ${this.accountName}`;
    }

    handleSelect() {
        this.dispatchEvent(new CustomEvent('accountselect', { detail: this.accountName }));
    }
}
