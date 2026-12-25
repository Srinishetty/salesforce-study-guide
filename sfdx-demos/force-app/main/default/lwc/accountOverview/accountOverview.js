import { LightningElement } from 'lwc';

export default class AccountOverview extends LightningElement {
    showNote = false;

    handleDetails() {
        this.showNote = !this.showNote;
    }
}
