import { LightningElement } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class ToastDemo extends LightningElement {
    handleSave() {
        this.dispatchEvent(new ShowToastEvent({
            title: 'Account Created',
            message: 'Record {0} is ready! See {1}.',
            messageData: [
                'Acme Corp',
                { url: '/001g500000L2vniAAB', label: 'Open Account' }
            ],
            variant: 'success',
            mode: 'dismissable'
        }));
    }

    handleError() {
        this.dispatchEvent(new ShowToastEvent({
            title: 'Save Failed',
            message: 'Revenue must be greater than zero.',
            variant: 'error',
            mode: 'sticky'
        }));
    }
}
