import { LightningElement } from 'lwc';
import { formatINR } from 'c/lwcUtils';

export default class InvoiceCard extends LightningElement {
    rawTotal = 45000;

    handleAmount(event) {
        this.rawTotal = Number(event.target.value) || 0;
    }

    get formattedTotal() {
        return formatINR(this.rawTotal);
    }
}
