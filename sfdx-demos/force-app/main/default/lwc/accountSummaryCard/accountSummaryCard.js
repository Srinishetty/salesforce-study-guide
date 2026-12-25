import { LightningElement, api } from 'lwc';

export default class AccountSummaryCard extends LightningElement {
    @api
    set crash(val) {
        if (val) {
            throw new Error('Child widget crashed during render!');
        }
    }
    get crash() {
        return false;
    }
}
