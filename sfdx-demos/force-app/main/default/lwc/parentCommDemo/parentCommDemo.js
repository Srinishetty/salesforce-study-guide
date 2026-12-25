import { LightningElement } from 'lwc';

export default class ParentCommDemo extends LightningElement {
    dealTitle = 'Q4 Renewal';
    selectedAccount = 'None yet';

    handleAccountSelect(event) {
        this.selectedAccount = event.detail;
        this.dealTitle = `${event.detail} Renewal`;
    }
}
