import { LightningElement, api } from 'lwc';

export default class StatusBanner extends LightningElement {
    @api status = 'Pending';

    get isApproved() {
        return this.status === 'Approved';
    }

    get isPending() {
        return this.status === 'Pending';
    }
}
