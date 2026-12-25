import { LightningElement, api } from 'lwc';

export default class SearchBox extends LightningElement {
    query = 'Apex';

    handleChange(event) {
        this.query = event.target.value;
    }

    @api
    clearSearch() {
        this.query = '';
    }
}
