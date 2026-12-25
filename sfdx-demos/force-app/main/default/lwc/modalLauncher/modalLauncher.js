import { LightningElement } from 'lwc';
import ConfirmModal from 'c/confirmModal';

export default class ModalLauncher extends LightningElement {
    resultText = 'Not opened yet';

    async openConfirm() {
        const result = await ConfirmModal.open({
            size: 'small',
            headerTitle: 'Confirm Approval',
            message: 'Are you sure you want to approve this order?'
        });
        this.resultText = result || 'dismissed';
    }
}
