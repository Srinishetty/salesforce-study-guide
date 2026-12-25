@RestResource(urlMapping='/v1/partners/*')
global with sharing class PartnerWebhookApi {
    @HttpPost
    global static PartnerAck createPartner() {
        RestRequest req = RestContext.request;
        RestResponse res = RestContext.response;
        try {
            PartnerPayload input = (PartnerPayload) JSON.deserialize(
                req.requestBody.toString(), PartnerPayload.class
            );
            Account acc = new Account(Name = input.name, Type = 'Partner');
            insert as user acc;
            res.statusCode = 201;
            return new PartnerAck(true, acc.Id, 'Synced');
        } catch (Exception e) {
            res.statusCode = 400;
            return new PartnerAck(false, null, e.getMessage());
        }
    }

    global class PartnerPayload {
        public String name;
    }

    global class PartnerAck {
        public Boolean success;
        public Id sfId;
        public String message;
        public PartnerAck(Boolean s, Id i, String m) {
            this.success = s;
            this.sfId = i;
            this.message = m;
        }
    }
}
