import { LightningElement, track } from 'lwc';

export default class HelloName extends LightningElement {
    @track name = '';
    handleChange(event) {
        this.name = event.target.value;
    }
}