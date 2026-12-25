trigger AccountTrigger on Account (before insert, after update) {
    AccountTriggerHandler.run(Trigger.operationType, Trigger.new, Trigger.oldMap);
}
