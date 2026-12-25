import { LightningElement, api } from 'lwc';

export default class StatusPill extends LightningElement {
    @api label;

    get badgeClass() {
        if (this.label === 'Approved') return 'slds-badge slds-theme_success';
        if (this.label === 'Pending') return 'slds-badge slds-theme_warning';
        return 'slds-badge slds-lightest';
    }
}
