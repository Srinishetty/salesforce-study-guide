import { LightningElement } from 'lwc';

export default class StatusBannerDemo extends LightningElement {
    currentStatus = 'Pending';

    setApproved() { this.currentStatus = 'Approved'; }
    setPending() { this.currentStatus = 'Pending'; }
    setRejected() { this.currentStatus = 'Rejected'; }

    get approvedVariant() { return this.currentStatus === 'Approved' ? 'success' : 'neutral'; }
    get pendingVariant() { return this.currentStatus === 'Pending' ? 'brand' : 'neutral'; }
    get rejectedVariant() { return this.currentStatus === 'Rejected' ? 'destructive' : 'neutral'; }
}
