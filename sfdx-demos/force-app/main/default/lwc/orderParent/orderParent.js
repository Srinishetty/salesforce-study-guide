import { LightningElement } from 'lwc';

export default class OrderParent extends LightningElement {
    orderStatus = '  in progress  ';

    handleClose() {
        this.orderStatus = '  closed  ';
    }

    handleReset() {
        this.orderStatus = '  in progress  ';
    }
}
