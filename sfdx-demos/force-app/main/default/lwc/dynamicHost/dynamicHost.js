import { LightningElement } from 'lwc';

export default class DynamicHost extends LightningElement {
    widgetConstructor;
    errorMessage;
    shouldCrash = false;

    async loadWidget() {
        this.errorMessage = undefined;
        this.shouldCrash = false;
        const { default: ctor } = await import('c/accountSummaryCard');
        this.widgetConstructor = ctor;
    }

    async triggerError() {
        this.errorMessage = undefined;
        if (!this.widgetConstructor) {
            const { default: ctor } = await import('c/accountSummaryCard');
            this.widgetConstructor = ctor;
        }
        this.shouldCrash = true;
    }

    errorCallback(error) {
        this.errorMessage = error?.message || 'Something went wrong in child widget.';
    }
}
