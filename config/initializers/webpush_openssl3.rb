# ppk 01/29/2026 Fix for openssl 3.x error "pkeys are immutable on OpenSSL 3.0 (OpenSSL::PKey::PKeyError)"
# Webpush uses generate_key! to create an ephemeral EC key for each push. 
# On OpenSSL 3, generate_key! raises because it mutates the key object. OpenSSL::PKey::EC.generate 
# returns a new key instead — same result, no mutation.
# config/initializers/webpush_openssl3.rb

# config/initializers/webpush_openssl3.rb
# config/initializers/webpush_openssl3.rb
require "webpush/encryption"
require "webpush/vapid_key"

module Webpush
  module Encryption
    def self.encrypt(message, p256dh, auth)
      assert_arguments(message, p256dh, auth)

      group_name = 'prime256v1'
      salt = Random.new.bytes(16)

      # OpenSSL 3‑safe: generate a fresh EC key (no mutation)
      server = OpenSSL::PKey::EC.generate(group_name)
      server_public_key_bn = server.public_key.to_bn

      group = OpenSSL::PKey::EC::Group.new(group_name)
      client_public_key_bn = OpenSSL::BN.new(Webpush.decode64(p256dh), 2)
      client_public_key = OpenSSL::PKey::EC::Point.new(group, client_public_key_bn)

      shared_secret = server.dh_compute_key(client_public_key)
      client_auth_token = Webpush.decode64(auth)

      info = "WebPush: info\0" + client_public_key_bn.to_s(2) + server_public_key_bn.to_s(2)
      content_encryption_key_info = "Content-Encoding: aes128gcm\0"
      nonce_info = "Content-Encoding: nonce\0"

      prk = HKDF.new(shared_secret, salt: client_auth_token, algorithm: 'SHA256', info: info).next_bytes(32)
      content_encryption_key = HKDF.new(prk, salt: salt, info: content_encryption_key_info).next_bytes(16)
      nonce = HKDF.new(prk, salt: salt, info: nonce_info).next_bytes(12)

      ciphertext = encrypt_payload(message, content_encryption_key, nonce)

      serverkey16bn = convert16bit(server_public_key_bn)
      rs = ciphertext.bytesize
      raise ArgumentError, "encrypted payload is too big" if rs > 4096

      aes128gcmheader = "#{salt}" + [rs].pack('N*') + [serverkey16bn.bytesize].pack('C*') + serverkey16bn
      aes128gcmheader + ciphertext
    end
  end

  class VapidKey
    def initialize
      # OpenSSL 3‑safe
      @curve = OpenSSL::PKey::EC.generate("prime256v1")
    end

    def self.from_keys(public_key, private_key)
      key = allocate
      key.send(:initialize_from_keys, public_key, private_key)
      key
    end

    private

    def initialize_from_keys(public_key, private_key)
      group = OpenSSL::PKey::EC::Group.new("prime256v1")
      public_bn  = OpenSSL::BN.new(Webpush.decode64(public_key), 2)
      private_bn = OpenSSL::BN.new(Webpush.decode64(private_key), 2)

      public_point = OpenSSL::PKey::EC::Point.new(group, public_bn)

      seq = OpenSSL::ASN1::Sequence([
        OpenSSL::ASN1::Integer(1),
        OpenSSL::ASN1::OctetString(private_bn.to_s(2)),
        OpenSSL::ASN1::ObjectId(group.curve_name, 0, :EXPLICIT, :CONTEXT_SPECIFIC),
        OpenSSL::ASN1::BitString(public_point.to_bn.to_s(2), 1, :EXPLICIT, :CONTEXT_SPECIFIC)
      ])

      @curve = OpenSSL::PKey::EC.new(seq.to_der)
    end
  end
end
