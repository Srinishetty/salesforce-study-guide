import { LightningElement, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class AccountQuickEdit extends LightningElement {
    @api recordId = '001g500000L2vniAAB';

    handleSuccess(event) {
        this.dispatchEvent(new ShowToastEvent({
            title: 'Saved',
            message: 'Updated Account Id: ' + event.detail.id,
            variant: 'success'
        }));
    }
}
