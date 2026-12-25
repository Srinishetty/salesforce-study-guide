import { LightningElement } from 'lwc';

export default class SearchContainer extends LightningElement {
    handleReset() {
        this.template.querySelector('c-search-box').clearSearch();
    }
}
