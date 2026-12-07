import { expect } from 'chai';
import sinon from 'sinon';
import crypto from 'node:crypto';
import Security from '../lib/security/index.ts';

describe('#Security signature comparison', function () {
  const secret = 'keyboard_cat';
  const toSign = '/some/image.jpg/:/rs=w:640';
  let security: any;
  let validSignature: string;

  before(function () {
    security = new Security({ enabled: true, secret, algorithm: 'sha256' });
    validSignature = crypto
      .createHash('sha256')
      .update(toSign + secret)
      .digest('base64')
      .replace(/\//g, '_')
      .replace(/\+/g, '-')
      .substring(0, 8);
  });

  afterEach(function () {
    sinon.restore();
  });

  it('accepts a valid signature', function () {
    expect(() =>
      security.checkSignature(toSign, validSignature)
    ).to.not.throw();
  });

  it('rejects a wrong signature of the same length', function () {
    const wrong =
      (validSignature[0] === 'A' ? 'B' : 'A') + validSignature.slice(1);
    expect(() => security.checkSignature(toSign, wrong)).to.throw(
      Security.SecurityError,
      'Signature does not match'
    );
  });

  it('rejects a signature of a different length without a TypeError', function () {
    expect(() => security.checkSignature(toSign, 'abc')).to.throw(
      Security.SecurityError,
      'Signature does not match'
    );
  });

  it('compares signatures with crypto.timingSafeEqual', function () {
    const spy = sinon.spy(crypto, 'timingSafeEqual');
    security.checkSignature(toSign, validSignature);
    expect(spy.calledOnce).to.equal(true);
  });
});
