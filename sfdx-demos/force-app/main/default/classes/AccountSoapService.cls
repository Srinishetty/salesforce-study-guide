global with sharing class AccountSoapService {
    webService static Id createPartnerAccount(String accName) {
        Account a = new Account(Name = accName, Type = 'Partner');
        insert as user a;
        return a.Id;
    }
}
