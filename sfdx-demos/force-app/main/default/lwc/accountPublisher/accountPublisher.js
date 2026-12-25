import { LightningElement, wire } from 'lwc';
import { publish, MessageContext } from 'lightning/messageService';
import ACCOUNT_CHANNEL from '@salesforce/messageChannel/AccountSelected__c';

export default class AccountPublisher extends LightningElement {
    @wire(MessageContext) messageContext;

    handleSelect() {
        publish(this.messageContext, ACCOUNT_CHANNEL, { accountId: '0015g00000AcmeAAA' });
    }

    handleSelectGlobal() {
        publish(this.messageContext, ACCOUNT_CHANNEL, { accountId: '0015g00000GlobBBB' });
    }
}
