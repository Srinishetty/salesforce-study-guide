import { LightningElement, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import getAccounts from '@salesforce/apex/AccountDemoController.getAccounts';
import updateRating from '@salesforce/apex/AccountDemoController.updateRating';

export default class AccountViewer extends LightningElement {
    searchKey = '';
    wiredResult;
    rows = [];
    errorMsg;

    @wire(getAccounts, { keyword: '$searchKey' })
    wiredAccounts(result) {
        this.wiredResult = result;
        if (result.data) {
            this.rows = result.data.slice(0, 3).map((acc) => {
                const r = acc.Rating || 'None';
                return {
                    ...acc,
                    displayRating: r,
                    badgeClass: r === 'Hot' ? 'slds-badge slds-theme_success' : 'slds-badge',
                    btnLabel: r === 'Hot' ? 'Set Warm' : 'Promote Hot'
                };
            });
            this.errorMsg = undefined;
        } else if (result.error) {
            this.errorMsg = result.error?.body?.message || 'Error loading accounts';
            this.rows = [];
        }
    }

    get hasRows() {
        return this.rows && this.rows.length > 0;
    }

    handleSearch(event) {
        this.searchKey = event.target.value;
    }

    async handleToggleRating(event) {
        const accId = event.currentTarget.dataset.id;
        const current = event.currentTarget.dataset.rating;
        const nextRating = current === 'Hot' ? 'Warm' : 'Hot';
        try {
            await updateRating({ accId, rating: nextRating });
            await refreshApex(this.wiredResult);
        } catch (error) {
            this.errorMsg = error?.body?.message || 'Update failed';
        }
    }
}
