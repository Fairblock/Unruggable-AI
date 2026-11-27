import test from 'node:test';
import assert from 'node:assert/strict';
import {aad,channel,suiteX} from './src/wire.js';
test('ACI v2 reference AAD and encrypted request/response bindings',async()=>{
 const ctx={algo:suiteX,model:'demo-model',nonce:'000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f',ts:1750000000};
 const req={...ctx,field:'messages.0.content',purpose:'aci.e2ee.request.v2'};
 assert.equal(new TextDecoder().decode(aad(req)),'{"algo":"x25519-aes-256-gcm-hkdf-sha256","field":"messages.0.content","model":"demo-model","nonce":"000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f","purpose":"aci.e2ee.request.v2","ts":1750000000}');
 const browser=await channel(suiteX),gateway=await channel(suiteX);
 const ciphertext=await browser.seal(gateway.pub,'invoice',req);
 assert.equal(await gateway.open(ciphertext,req),'invoice');await assert.rejects(gateway.open(ciphertext,{...req,field:'messages.1.content'}));
 const res={...ctx,id:'chatcmpl-123',field:'choices.0.message.content',purpose:'aci.e2ee.response.v2'};
 const reply=await gateway.seal(browser.pub,'answer',res);assert.equal(await browser.open(reply,res),'answer');await assert.rejects(browser.open(reply,{...res,id:'wrong'}));
});
