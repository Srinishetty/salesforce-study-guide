import { api } from 'lwc';
import LightningModal from 'lightning/modal';

export default class ConfirmModal extends LightningModal {
    @api headerTitle;
    @api message;

    handleCancel() {
        this.close('cancelled');
    }

    handleConfirm() {
        this.close('confirmed');
    }
}
