import { LightningElement } from 'lwc';

export default class InfoCard extends LightningElement {
    handleSlotChange(event) {
        const nodes = event.target.assignedElements();
        console.log('Parent injected', nodes.length, 'element(s) into body slot');
    }
}
