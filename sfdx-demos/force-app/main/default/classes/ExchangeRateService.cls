public with sharing class ExchangeRateService {
    public static Decimal getUsdToInr() {
        HttpRequest req = new HttpRequest();
        req.setEndpoint('callout:Currency_API/v1/latest?base=USD&symbols=INR');
        req.setMethod('GET');
        req.setTimeout(15000);

        HttpResponse res = new Http().send(req);
        if (res.getStatusCode() == 200) {
            Map<String, Object> body = (Map<String, Object>) JSON.deserializeUntyped(res.getBody());
            Map<String, Object> rates = (Map<String, Object>) body.get('rates');
            return (Decimal) rates.get('INR');
        }
        throw new CalloutException('Currency API failed (' + res.getStatusCode() + '): ' + res.getBody());
    }
}
