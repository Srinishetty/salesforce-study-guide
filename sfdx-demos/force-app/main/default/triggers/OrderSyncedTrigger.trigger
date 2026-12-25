trigger OrderSyncedTrigger on Order_Synced__e (after insert) {
    for (Order_Synced__e e : Trigger.new) {
        System.debug('OrderSyncedTrigger received: ' + e.Order_Number__c + ' | Amount=' + e.Total_Amount__c);
        EventBus.TriggerContext.currentContext().setResumeCheckpoint(e.ReplayId);
    }
}
