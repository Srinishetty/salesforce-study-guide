import { LightningElement } from 'lwc';

export default class AccountOverview extends LightningElement {
    showNote = false;

    handleViewDetails() {
        this.showNote = !this.showNote;
        console.log('View Details clicked directly in Parent DOM');
    }
}
