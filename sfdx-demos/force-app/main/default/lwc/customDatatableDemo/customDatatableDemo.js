import { LightningElement } from 'lwc';

const INITIAL_ROWS = [
    { id: '1', name: 'Acme Corp', amount: '$45,000', status: 'Approved' },
    { id: '2', name: 'Global Tech', amount: '$28,500', status: 'Pending' },
    { id: '3', name: 'Cloud Co', amount: '$19,200', status: 'Review' }
];

export default class CustomDatatableDemo extends LightningElement {
    columns = [
        { label: 'Account', fieldName: 'name' },
        { label: 'Amount', fieldName: 'amount' },
        { label: 'Status', fieldName: 'status', type: 'statusBadge' }
    ];
    rows = INITIAL_ROWS.map((r) => ({ ...r }));

    approvePending() {
        this.rows = this.rows.map((r) => (r.status === 'Pending' ? { ...r, status: 'Approved' } : { ...r }));
    }

    resetRows() {
        this.rows = INITIAL_ROWS.map((r) => ({ ...r }));
    }
}
