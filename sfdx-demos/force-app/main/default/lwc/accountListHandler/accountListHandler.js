import { LightningElement } from 'lwc';

export default class AccountListHandler extends LightningElement {
    accounts = [
        { id: '001A', name: 'Acme Corp' },
        { id: '001B', name: 'Global Tech' }
    ];
    selectedText = 'None';

    handleRowClick(event) {
        const { id, name } = event.currentTarget.dataset;
        this.selectedText = `${name} (${id})`;
    }
}
