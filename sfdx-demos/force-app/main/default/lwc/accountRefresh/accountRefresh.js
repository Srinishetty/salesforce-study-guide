import { LightningElement, api, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import { notifyRecordUpdateAvailable } from 'lightning/uiRecordApi';
import getAccount from '@salesforce/apex/AccountDemoController.getAccount';
import updateRating from '@salesforce/apex/AccountDemoController.updateRating';

export default class AccountRefresh extends LightningElement {
    @api recordId = '001g500000L2vniAAB';
    wiredAccountResult;
    accountName = 'Loading...';
    rating = '';

    @wire(getAccount, { accId: '$recordId' })
    wiredAccount(result) {
        this.wiredAccountResult = result;
        if (result.data) {
            this.accountName = result.data.Name;
            this.rating = result.data.Rating || 'None';
        }
    }

    get badgeClass() {
        return this.rating === 'Hot' ? 'slds-badge slds-theme_success' : 'slds-badge slds-theme_warning';
    }

    async handlePromote() {
        await updateRating({ accId: this.recordId, rating: 'Hot' });
        await refreshApex(this.wiredAccountResult);
        await notifyRecordUpdateAvailable([{ recordId: this.recordId }]);
    }

    async handleReset() {
        await updateRating({ accId: this.recordId, rating: 'Warm' });
        await refreshApex(this.wiredAccountResult);
        await notifyRecordUpdateAvailable([{ recordId: this.recordId }]);
    }
}
