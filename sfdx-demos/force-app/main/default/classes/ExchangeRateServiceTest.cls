@IsTest
private class ExchangeRateServiceTest {
    private class SuccessMock implements HttpCalloutMock {
        public HttpResponse respond(HttpRequest req) {
            Assert.areEqual('GET', req.getMethod());
            HttpResponse res = new HttpResponse();
            res.setStatusCode(200);
            res.setHeader('Content-Type', 'application/json');
            res.setBody('{"base":"USD","rates":{"INR":84.50}}');
            return res;
        }
    }

    @IsTest
    static void testGetUsdToInr() {
        Test.setMock(HttpCalloutMock.class, new SuccessMock());
        Test.startTest();
        Decimal rate = ExchangeRateService.getUsdToInr();
        Test.stopTest();
        Assert.areEqual(84.50, rate, 'Should parse INR rate from mock JSON');
    }
}
