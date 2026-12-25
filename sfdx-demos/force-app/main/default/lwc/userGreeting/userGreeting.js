import { LightningElement } from 'lwc';

export default class UserGreeting extends LightningElement {
    userName = 'Srini';

    handleChange(event) {
        this.userName = event.target.value;
    }

    get formattedName() {
        return this.userName ? this.userName.trim().toUpperCase() : 'GUEST';
    }
}
