import { LightningElement } from 'lwc';

export default class MyButton extends LightningElement {
    altTheme = false;

    get hookClass() {
        return this.altTheme ? 'violet-btn' : 'branded-btn';
    }

    handleClick() {}

    toggleTheme() {
        this.altTheme = !this.altTheme;
    }
}
