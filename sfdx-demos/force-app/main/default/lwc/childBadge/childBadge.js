import { LightningElement, api } from 'lwc';

export default class ChildBadge extends LightningElement {
    _status = 'NEW';
    badgeClass = 'slds-badge';

    @api
    get status() {
        return this._status;
    }

    set status(value) {
        this._status = value ? value.trim().toUpperCase() : 'NEW';
        this.badgeClass = this._status === 'CLOSED'
            ? 'slds-badge slds-theme_success'
            : 'slds-badge slds-theme_warning';
    }
}
