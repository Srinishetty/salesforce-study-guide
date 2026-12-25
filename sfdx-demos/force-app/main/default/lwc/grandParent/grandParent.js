import { LightningElement } from 'lwc';

export default class GrandParent extends LightningElement {
    receivedCode = 'Waiting...';

    handleGrandparentNotify(event) {
        this.receivedCode = event.detail.code;
    }
}
